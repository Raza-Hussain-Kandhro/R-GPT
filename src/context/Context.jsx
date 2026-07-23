import { createContext, useState } from "react";
import runChat from "../config/gemini";

export const Context = createContext();

const ContextProvider = (props) => {
  const [input, setInput] = useState("");
  const [recentPrompt, setRecentPrompt] = useState("");
  const [prevPrompts, setPrevPrompts] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resultData, setResultData] = useState("");

  // holds every prompt/response pair so far
  const [chatHistory, setChatHistory] = useState([]); // [{ prompt, response, loading }]

  // ---- Formatting helpers ----
  const superscriptMap = {
    "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
    "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹",
    "+": "⁺", "-": "⁻", "n": "ⁿ",
  };

  const toSuperscript = (str) =>
    str
      .split("")
      .map((ch) => superscriptMap[ch] || ch)
      .join("");

  const formatLatex = (expr) => {
    return expr
      .replace(/\\times/g, "×")
      .replace(/\\div/g, "÷")
      .replace(/\^\{([^}]+)\}/g, (_, exp) => toSuperscript(exp))
      .replace(/\^(\w)/g, (_, exp) => toSuperscript(exp))
      .replace(/\\/g, "")
      .trim();
  };

  const formatResponse = (raw) => {
    let formatted = raw;

    formatted = formatted.replace(
      /\$\$(.*?)\$\$/g,
      (_, expr) => `</br><b>${formatLatex(expr)}</b></br>`
    );

    formatted = formatted.replace(/\$(.*?)\$/g, (_, expr) => formatLatex(expr));

    formatted = formatted.replace(/###\s?(.*?)(\n|$)/g, "</br><b>$1</b></br>");

    formatted = formatted.replace(/\*\*(.*?)\*\*/g, "<b>$1</b>");

    formatted = formatted.split("*").join("</br>");

    return formatted;
  };
  // ---- End formatting helpers ----

  // updates the response text of one specific chat entry, word by word
  const delayPara = (chatIndex, wordIndex, nextWord) => {
    setTimeout(() => {
      setChatHistory((prev) => {
        const updated = [...prev];
        if (!updated[chatIndex]) return prev;
        updated[chatIndex] = {
          ...updated[chatIndex],
          response: updated[chatIndex].response + nextWord,
        };
        return updated;
      });
    }, 75 * wordIndex);
  };

  const newChat = () => {
    setLoading(false);
    setShowResult(false);
  };

  const onSent = async (prompt) => {
    if (loading) return; // FIX: block sending a new message while one is already in flight

    const promptText = prompt !== undefined ? prompt : input;

    setLoading(true);
    setShowResult(true);
    setRecentPrompt(promptText);

    if (prompt === undefined) {
      setPrevPrompts((prev) => [...prev, input]);
    }

    const geminiHistory = chatHistory.flatMap((entry) => [
      { role: "user", parts: [{ text: entry.prompt }] },
      { role: "model", parts: [{ text: entry.response }] },
    ]);

    const chatIndex = chatHistory.length;

    setChatHistory((prev) => [
      ...prev,
      { prompt: promptText, response: "", loading: true },
    ]);

    setInput("");

    try {
      const response = await runChat(promptText, geminiHistory);

      const newResponse2 = formatResponse(response);
      const newResponseArray = newResponse2.split(" ");

      for (let i = 0; i < newResponseArray.length; i++) {
        const nextWord = newResponseArray[i];
        delayPara(chatIndex, i, nextWord + " ");
      }

      setTimeout(() => {
        setChatHistory((prev) => {
          const updated = [...prev];
          if (!updated[chatIndex]) return prev;
          updated[chatIndex] = { ...updated[chatIndex], loading: false };
          return updated;
        });
      }, 75 * newResponseArray.length);
    }  catch (error) {
      console.error("runChat failed:", error);
      const isRateLimit = error.message === "RATE_LIMIT";
      const isModelError = error.message === "MODEL_NOT_FOUND";
      setChatHistory((prev) => {
        const updated = [...prev];
        if (!updated[chatIndex]) return prev;
        updated[chatIndex] = {
          ...updated[chatIndex],
          response: isRateLimit
            ? "You're sending messages too quickly. Please wait about a minute and try again."
            : isModelError
            ? "This AI model is currently unavailable. Please try again later."
            : "Something went wrong. Please try again.",
          loading: false,
        };
        return updated;
      });
    }

    setLoading(false);
  };

  const contextValue = {
    prevPrompts,
    setPrevPrompts,
    onSent,
    recentPrompt,
    setRecentPrompt,
    showResult,
    loading,
    resultData,
    input,
    setInput,
    newChat,
    chatHistory,
  };

  return (
    <Context.Provider value={contextValue}>{props.children}</Context.Provider>
  );
};

export default ContextProvider;