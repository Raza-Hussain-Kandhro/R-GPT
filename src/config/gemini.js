


// node --version # Should be >= 18
// npm install @google/generative-ai
// node --version # Should be >= 18
// npm install @google/generative-ai
import { GoogleGenAI } from "@google/genai";

const MODEL_NAME = "gemini-flash-latest"; // auto-updating alias, avoids hardcoding a version that gets retired
const API_KEY =import.meta.env.VITE_GEMINI_API_KEY;

const ai = new GoogleGenAI({ apiKey: API_KEY });

async function runChat(prompt, history = []) {
  try {
    const chat = ai.chats.create({
      model: MODEL_NAME,
      history,
    });

    const result = await chat.sendMessage({ message: prompt });
    return result.text;
  } catch (error) {
    if (error.status === 429) {
      throw new Error("RATE_LIMIT");
    }
    if (error.status === 404) {
      throw new Error("MODEL_NOT_FOUND");
    }
    throw error;
  }
}

export default runChat;