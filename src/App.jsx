import { useState } from "react";
import "./App.css";

const concept = {
  array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
  target: 31,
};

function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Welcome! I'm your Binary Search learning companion. Let's understand the problem step by step. What do you think we should check first?",
    },
  ]);

  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState(0);
  const [hints, setHints] = useState(0);
function resetRun() {
  setMessages([
    {
      role: "assistant",
      content: "Welcome! I'm your Binary Search learning companion. Let's understand the problem step by step. What do you think we should check first?"
    }
  ]);
  setAnswer("");
  setTurns(0);
  setHints(0);
  setLoading(false);
}
  async function sendMessage() {
    if (!answer.trim() || loading || turns >= 3) return;

    const userMessage = answer.trim();
    const updatedMessages = [
      ...messages,
      { role: "user", content: userMessage },
    ];

    setMessages(updatedMessages);
    setAnswer("");
    setTurns((previous) => previous + 1);
    setLoading(true);

    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          turns: turns + 1,
          hints,
          concept,
        }),
      });

      const data = await response.json();

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply || "Let's try that step again.",
        },
      ]);

      if (data.hintUsed) setHints((previous) => previous + 1);
    } catch {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "The tutor server is not connected yet. We'll connect it in the next step.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app">
      <header className="header">
        <div className="logo">LearnMate AI</div>
        <span className="status">● Learning Mode</span>
      </header>

      <section className="hero">
        <p className="eyebrow">YOUR PERSONAL AI TUTOR</p>
        <h1>Understand concepts.<br />Don't just memorize.</h1>
        <p>Learn Binary Search through guided thinking.</p>
      </section>

      <section className="workspace">
        <div className="problem">
          <h2>Today's Challenge</h2>
          <p>Find the target <strong>31</strong> using Binary Search.</p>

          <div className="array">
            {concept.array.map((number, index) => (
              <div className="array-item" key={index}>
                <strong>{number}</strong>
                <small>{index}</small>
              </div>
            ))}
          </div>

          <div className="target">Target: 31</div>
          <p className="instruction">
            Think carefully. Your tutor will guide you, not simply give you
            the answer.
          </p>
        </div>

        <div className="chat">
          <div className="chat-heading">
            <div>
              <h2>AI Learning Companion</h2>
              <p>Ask, think and learn</p>
            </div>
            <span className="turns">Turns: {turns}/3</span>
          </div>

          <div className="messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`message ${message.role}`}
              >
                <span>{message.role === "assistant" ? "AI Tutor" : "You"}</span>
                <p>{message.content}</p>
              </div>
            ))}
            {loading && <p className="loading">Tutor is thinking...</p>}
          </div>

          <div className="composer">
            <input
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              onKeyDown={(event) =>
                event.key === "Enter" && sendMessage()
              }
              placeholder="Write what you are thinking..."
              disabled={loading || turns >= 3}
            />
            <button onClick={sendMessage} disabled={loading || turns >= 3}>
              Send
            </button>
          </div>

          <div className="footer-note">
            Hints used: {hints}/2
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;