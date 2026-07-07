"use client";

import React, { useState, useRef, useEffect } from "react";
import { Brain } from "../Icons";

interface ChatMessage {
  id: string;
  sender: "user" | "mentor";
  text: string;
  timestamp: string;
}

const HACKATHON_ANSWERS: Record<string, string> = {
  database: "For real-time sync and simple document structures, Firestore is extremely fast to set up. If you are handling high-frequency sensor readings, a time-series database (like InfluxDB) is better. For AI semantic matching, look into Pgvector or Pinecone.",
  model: "For language processing and planning, Gemini 1.5 Flash is highly recommended due to its low latency and massive 1M context window. For vision or edge detection, consider running a quantized YOLO model on device.",
  mvp: "Keep your scope tight! For a hackathon, build only 3 things: 1. A clean database CRUD flow, 2. A single reliable AI api endpoint, and 3. A responsive, beautiful dashboard. Mock everything else.",
  monetize: "SaaS licensing models work best for tools. For developer APIs, charge per 1k requests. For student or consumer apps, use a freemium model with premium analytics unlockable via microtransactions."
};

export default function AIMentorCard() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "m-init",
      sender: "mentor",
      text: "Hello! I am your AI Innovation Mentor. Brainstorming a hackathon stack or scoping database endpoints? Ask me anything below!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}`,
      sender: "user",
      text: inputVal.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal("");
    setIsTyping(true);

    // AI typing simulator
    setTimeout(() => {
      const query = userMsg.text.toLowerCase();
      let answerText = "That's a very interesting innovation angle! Remember to outline your core beneficiary target group first, construct clear data indices in Firestore, and call serverless functions to avoid client-side key exposure.";

      // Search keywords in query
      if (query.includes("database") || query.includes("firestore") || query.includes("postgres") || query.includes("sql")) {
        answerText = HACKATHON_ANSWERS.database;
      } else if (query.includes("model") || query.includes("gemini") || query.includes("llm") || query.includes("yolo")) {
        answerText = HACKATHON_ANSWERS.model;
      } else if (query.includes("mvp") || query.includes("scope") || query.includes("start") || query.includes("hackathon")) {
        answerText = HACKATHON_ANSWERS.mvp;
      } else if (query.includes("monetize") || query.includes("business") || query.includes("pricing") || query.includes("money")) {
        answerText = HACKATHON_ANSWERS.monetize;
      }

      const mentorMsg: ChatMessage = {
        id: `msg-mentor-${Date.now()}`,
        sender: "mentor",
        text: answerText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, mentorMsg]);
      setIsTyping(false);
    }, 1800);
  };

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 p-5 shadow-sm space-y-4 flex flex-col h-[400px]">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 font-mono flex items-center gap-1.5">
          <Brain size={14} className="text-violet-500 animate-pulse" />
          AI Innovation Mentor
        </h3>
        <span className="text-[9px] font-bold font-mono px-2 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-400">
          Online
        </span>
      </div>

      {/* Chat scroll feed */}
      <div className="flex-grow overflow-y-auto pr-1 space-y-3.5 text-xs">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col max-w-[85%] ${
              msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
            }`}
          >
            <div
              className={`p-3 rounded-xl leading-relaxed font-medium ${
                msg.sender === "user"
                  ? "bg-violet-600 text-white rounded-br-none"
                  : "bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-300 rounded-bl-none border border-zinc-200/50 dark:border-zinc-700/50"
              }`}
            >
              {msg.text}
            </div>
            <span className="text-[9px] text-zinc-400 font-semibold font-mono mt-1 px-1">
              {msg.timestamp}
            </span>
          </div>
        ))}

        {isTyping && (
          <div className="flex flex-col items-start mr-auto max-w-[85%]">
            <div className="bg-zinc-105 dark:bg-zinc-800 p-3 rounded-xl rounded-bl-none border border-zinc-200/50 dark:border-zinc-700/50 flex gap-1 items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: "0ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: "150ms" }} />
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSendMessage} className="flex gap-2">
        <input
          type="text"
          placeholder="Ask database layout, Gemini API, pricing..."
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          disabled={isTyping}
          className="flex-grow px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs focus:ring-2 focus:ring-violet-500 outline-none disabled:opacity-50 text-zinc-800 dark:text-zinc-200"
        />
        <button
          type="submit"
          disabled={isTyping || !inputVal.trim()}
          className="px-3 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs disabled:opacity-50 cursor-pointer shadow-sm shadow-violet-500/10 flex items-center justify-center"
        >
          Send
        </button>
      </form>

    </div>
  );
}
