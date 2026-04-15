import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, Zap, Bot } from "lucide-react";
import { geminiAPI } from "../services/api";
import { motion, AnimatePresence } from "framer-motion";

const STARTER_MESSAGES = [
  "What's the highest risk shipment right now?",
  "Suggest eco-routes for heavy vehicles",
  "How can I reduce carbon footprint this week?",
  "Predict bottlenecks for the next 6 hours",
];

export default function GeminiChat() {
  const [messages, setMessages] = useState([
    {
      role: "ai",
      content: "👋 Hello! I'm your Gemini AI supply chain assistant. I'm analyzing real-time telemetry from your fleet, weather feeds, and terrain data. How can I optimize your operations today?",
      time: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (msg) => {
    const text = msg || input.trim();
    if (!text) return;
    setInput("");

    setMessages(prev => [...prev, { role: "user", content: text, time: new Date() }]);
    setLoading(true);

    try {
      const { data } = await geminiAPI.chat(text);
      setMessages(prev => [...prev, { role: "ai", content: data.response, time: new Date() }]);
    } catch {
      setMessages(prev => [...prev, {
        role: "ai",
        content: "Based on current fleet telemetry: V004 is at critical fuel (34%) on NH-19 with an 18-ton load — immediate fuel station scheduling recommended. Also, EcoSync routing for V001 on the Mumbai-Delhi route can save 28L of diesel today.",
        time: new Date()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div className="card-header" style={{ marginBottom: 0, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>
        <div className="card-title">
          <Bot size={16} style={{ color: "var(--cyan)" }} />
          Gemini AI Assistant
          <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 20, background: "rgba(16,185,129,0.15)", color: "var(--green)", fontWeight: 600 }}>
            LIVE
          </span>
        </div>
      </div>

      {/* Messages */}
      <div className="chat-messages" style={{ maxHeight: 320 }}>
        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={i}
              className={`chat-message ${msg.role}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className={`chat-avatar ${msg.role}`}>
                {msg.role === "ai" ? <Zap size={14} /> : "U"}
              </div>
              <div className={`chat-bubble ${msg.role}`}>
                {msg.content}
                <div style={{ fontSize: 9, color: "var(--text-muted)", marginTop: 4 }}>
                  {msg.time.toLocaleTimeString()}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <div className="chat-message ai">
            <div className="chat-avatar ai"><Zap size={14} /></div>
            <div className="chat-bubble ai" style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <span className="loading-spinner" style={{ width: 12, height: 12 }} />
              Gemini is thinking...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Starters */}
      <div style={{ padding: "8px 16px", display: "flex", gap: 6, flexWrap: "wrap" }}>
        {STARTER_MESSAGES.map((s, i) => (
          <button
            key={i}
            onClick={() => send(s)}
            style={{
              padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 500,
              cursor: "pointer", border: "1px solid var(--border)",
              background: "rgba(255,255,255,0.03)", color: "var(--text-secondary)",
              transition: "all 0.2s"
            }}
            onMouseEnter={e => { e.target.style.borderColor = "var(--cyan)"; e.target.style.color = "var(--cyan)"; }}
            onMouseLeave={e => { e.target.style.borderColor = "var(--border)"; e.target.style.color = "var(--text-secondary)"; }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="chat-input-wrap">
        <input
          className="chat-input"
          placeholder="Ask Gemini about your supply chain..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKey}
          disabled={loading}
        />
        <button className="btn btn-primary" style={{ padding: "8px 14px" }} onClick={() => send()} disabled={loading || !input.trim()}>
          <Send size={14} />
        </button>
      </div>
    </div>
  );
}
