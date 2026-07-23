import "./Main.css";
import { assets } from "../../assets/assets";
import { useContext } from "react";
import { Context } from "../../context/Context";

const Main = () => {
  const {
    input,
    setInput,
    onSent,
    showResult,
    chatHistory, // NEW
  } = useContext(Context);

  return (
    <>
      <div className="main">
        <div className="nav">
          <p>R-GPT</p>
          <img src={assets.user_icon} alt="UserIcon" />
        </div>
        <div className="main-container">
          {!showResult ? (
            <>
              <div className="greet">
                <p>
                  <span>Hello!</span>
                </p>
                <p>How can I help you today?</p>
              </div>
              <div className="cards">
                <div className="card">
                  <p>Suggest beautiful places to see in Pakistan</p>
                  <img src={assets.compass_icon} alt="CompassIcon" />
                </div>
                <div className="card">
                  <p>Plan a low-carb meal with what's available in my fridge</p>
                  <img src={assets.bulb_icon} alt="CompassIcon" />
                </div>
                <div className="card">
                  <p>List power words for my resume that show teamwork</p>
                  <img src={assets.message_icon} alt="CompassIcon" />
                </div>
                <div className="card">
                  <p>Create a list of power phrases for my resume</p>
                  <img src={assets.code_icon} alt="CompassIcon" />
                </div>
              </div>
            </>
          ) : (
            <div className="result">
              {chatHistory.map((entry, index) => (
                <div className="result-block" key={index}>
                  <div className="result-title">
                    <img src={assets.user_icon} alt="UserIcon" />
                    <p>{entry.prompt}</p>
                  </div>
                  <div className="result-data">
                    <img src={assets.gemini_icon} alt="GeminiIcon" />
                    {entry.loading && entry.response === "" ? (
                      <div className="loader">
                        <hr />
                        <hr />
                        <hr />
                      </div>
                    ) : (
                      <p
                        dangerouslySetInnerHTML={{ __html: entry.response }}
                      ></p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="main-bottom">
            <div className="search-box">
              <input
                onChange={(event) => setInput(event.target.value)}
                value={input}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && input.trim()) {
                    onSent();
                  }
                }}
                type="text"
                placeholder="Enter a prompt here"
              />
              <div className="search-box-icon">
                <img src={assets.gallery_icon} alt="GalleryIcon" />
                <img src={assets.mic_icon} alt="MicIcon" />
                {input ? (
                  <img
                    onClick={() => onSent()}
                    src={assets.send_icon}
                    alt="SendIcon"
                  />
                ) : null}
              </div>
            </div>
            <p className="bottom-info">
              It's just a clone of Gemini created by Raza. Gemini may display
              inaccurate info, including about people, so double-check its
              responses.{" "}
              <a href="https://support.google.com/gemini/answer/13594961?visit_id=638488069169109558-2959892032&p=privacy_notice&rd=1#privacy_notice">
                Your privacy & Gemini Apps
              </a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Main;
