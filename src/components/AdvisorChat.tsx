import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { MessageSquare, Send, Bot, User, RefreshCw, Cpu } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ChatMessage } from "../types";

interface AdvisorChatProps {
  cropIdentified: string;
  diseaseName: string | null;
  status: "Healthy" | "Diseased";
  isEnabled: boolean;
}

const EXPERT_WELCOME_MSGS = {
  Healthy: "Your crop is looking robust and well-maintained! How would you like to build on this success? I can share suggestions for organic fertilizing schedules, irrigation volume calculators, or soil biology enhancement protocols.",
  Diseased: "I have reviewed your crop diagnostics assessment and isolated the disease parameters. Let's discuss a precise management plan. What specific concerns can I help you tackle? You can ask me about safe pesticide applications, composting strategies, or protecting nearby planting beds."
};

export default function AdvisorChat({
  cropIdentified,
  diseaseName,
  status,
  isEnabled,
}: AdvisorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize welcomed messages when a diagnosis finishes
  useEffect(() => {
    if (isEnabled && cropIdentified) {
      const welcomeText = status === "Healthy" 
        ? EXPERT_WELCOME_MSGS.Healthy 
        : `Detected issue: ${diseaseName || "a health concern"} on your ${cropIdentified}. ` + EXPERT_WELCOME_MSGS.Diseased;

      setMessages([
        {
          id: "welcome-bot",
          role: "model",
          text: welcomeText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } else {
      setMessages([]);
    }
    setErrorMsg(null);
  }, [isEnabled, cropIdentified, diseaseName, status]);

  // Handle scroll down on message streams
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    const text = inputValue.trim();
    if (!text || !isEnabled) return;

    setInputValue("");
    setErrorMsg(null);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat-diagnostics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cropIdentified,
          diseaseName,
          status,
          messages: updatedMessages.map(m => ({
            role: m.role,
            text: m.text
          }))
        })
      });

      if (!res.ok) {
        throw new Error("Chat api request failed. Please check Gemini server logs.");
      }

      const data = await res.json();
      
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: "model",
        text: data.text || "I was unable to formulate a response. Let me consult my references.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Failed to communicate with Agronomist Advisor. Please retry.");
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm flex flex-col h-[520px]" id="advisor-chat-wrapper">
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-0.5">
          Interactive Agronomist Consultant
        </h2>
        <p className="text-xs text-slate-500 font-sans">
          Ask precise follow-ups on treating pathogen strains, soil biology, or preventive measures.
        </p>
      </div>

      {/* Messages Window */}
      <div className="flex-grow my-4 bg-slate-50 border border-slate-100 rounded-lg overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {!isEnabled ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-6">
            <Cpu className="w-10 h-10 stroke-1 mb-2 animate-bounce text-slate-300" />
            <p className="font-bold text-xs text-slate-800 uppercase tracking-widest">Advisor Module Offline</p>
            <p className="text-[11px] text-slate-500 max-w-xs mt-1 leading-relaxed">
              Complete a crop diagnostic assessment in the workspace above to unlock direct consultation.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 max-w-[85%] ${m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                >
                  {/* Persona Avatar */}
                  <div className={`p-1.5 rounded-sm flex-shrink-0 flex items-center justify-center h-8 w-8 ${
                    m.role === "user" ? "bg-slate-800 text-white" : "bg-emerald-55 text-emerald-800 border border-emerald-100"
                  }`}>
                    {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  {/* Bubble content */}
                  <div>
                    <div className={`p-3 rounded-lg text-xs leading-relaxed font-sans ${
                      m.role === "user"
                        ? "bg-slate-800 text-white rounded-tr-xs"
                        : "bg-white border border-slate-200 text-slate-800 rounded-tl-xs shadow-3xs"
                    }`}>
                      {/* Render line breaks beautifully */}
                      {m.text.split("\n").map((line, idx) => (
                        <p key={idx} className={idx > 0 ? "mt-1.5" : ""}>
                          {line}
                        </p>
                      ))}
                    </div>
                    {/* Timestamp signature */}
                    <p className={`text-[9px] font-mono mt-1 text-slate-450 ${m.role === "user" ? "text-right" : "text-left"}`}>
                      {m.timestamp}
                    </p>
                  </div>
                </motion.div>
              ))}

              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-3 max-w-[80%]"
                >
                  <div className="p-1.5 rounded-sm bg-emerald-50 text-emerald-800 border border-emerald-100 flex items-center justify-center h-8 w-8">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="p-3.5 bg-white border border-slate-200 rounded-lg rounded-tl-xs flex items-center space-x-1">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="text-[11px] text-red-650 bg-red-50 p-2.5 rounded-lg border border-red-100 flex justify-between items-center mb-3">
          <span>{errorMsg}</span>
          <button onClick={handleSend} className="text-red-700 font-bold hover:underline flex items-center gap-1 cursor-pointer">
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>
      )}

      {/* Input panel */}
      <div className="flex gap-2">
        <input
          id="advisor-chat-input"
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!isEnabled}
          placeholder={isEnabled ? "Ask advisor about watering frequency, fungicide dosages..." : "Run a crop diagnosis first to start chat"}
          className="flex-grow border border-slate-300 rounded-md px-4 py-2.5 text-xs font-sans focus:outline-none focus:border-emerald-600 disabled:opacity-50 disabled:bg-slate-100 bg-white text-slate-900"
        />
        <button
          id="advisor-send-btn"
          onClick={handleSend}
          disabled={!isEnabled || !inputValue.trim()}
          className="bg-emerald-900 hover:bg-emerald-950 active:scale-95 text-white py-2 px-4 rounded-md border border-emerald-800/10 shadow-xs flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:pointer-events-none uppercase text-xs font-bold tracking-widest"
        >
          Send
        </button>
      </div>
    </div>
  );
}
