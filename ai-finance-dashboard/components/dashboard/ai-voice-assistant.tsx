'use client';

import { format } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { Mic, MicOff, Send, Volume2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useFinanceStore } from "@/lib/store";
import { VoiceLog } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

type SpeechRecognitionInstance = {
  start: () => void;
  stop: () => void;
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((event: unknown) => void) | null;
  onend: (() => void) | null;
};

declare global {
  interface Window {
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    SpeechRecognition?: new () => SpeechRecognitionInstance;
  }
}

function generateResponse(query: string): string {
  const normalized = query.toLowerCase();
  if (normalized.includes("top spending") || normalized.includes("highest spend")) {
    return "Food has been your highest spend with ₹18.6K this month. Consider switching to Mint partners for extra cashback.";
  }
  if (normalized.includes("spent") || normalized.includes("log")) {
    const amount = normalized.match(/₹?(\d{2,6})/);
    const value = amount ? amount[1] : "500";
    return `Logged ₹${value} to Food using Aurora Auto-Tag. Updated budgets and nudged Splitwise balances.`;
  }
  if (normalized.includes("budget")) {
    return "You are 76% through your monthly smart budget. AI suggests pausing two subscriptions to stay within guardrails.";
  }
  return "Aurora AI synced your request and refreshed insights. Ask about budgets, cards, or say `log ₹500 for groceries`.";
}

function speak(text: string, language = "en-IN") {
  if (typeof window === "undefined") return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language;
  utterance.pitch = 1.05;
  utterance.rate = 0.97;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export function AIVoiceAssistant() {
  const { voiceLogs, addVoiceLog } = useFinanceStore((state) => ({
    voiceLogs: state.voiceLogs.slice(0, 6),
    addVoiceLog: state.addVoiceLog,
  }));
  const [listening, setListening] = useState(false);
  const [available] = useState(() => {
    if (typeof window === "undefined") return false;
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  });
  const [input, setInput] = useState("");
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !available) return;
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition || null;
    if (!SpeechRecognition) {
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognitionRef.current = recognition;
    return () => {
      recognition.stop();
      recognitionRef.current = null;
    };
  }, [available]);

  const handleQuery = useCallback(
    (query: string) => {
      const response = generateResponse(query);
      const log: VoiceLog = {
        id: `voice-${Date.now()}`,
        query,
        answer: response,
        createdAt: new Date().toISOString(),
      };
      addVoiceLog(log);
      speak(response);
    },
    [addVoiceLog],
  );

  useEffect(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript)
        .join(" ");
      handleQuery(transcript);
      setListening(false);
    };
    recognition.onerror = () => {
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
    };
  }, [handleQuery]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
      setListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setListening(true);
      } catch {
        setListening(false);
      }
    }
  };

  return (
    <section className="rounded-3xl border border-white/10 bg-white/10 p-6 text-white shadow-xl shadow-cyan-900/10 backdrop-blur">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/80">
            AI Voice Assistant
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Talk to Aurora
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleListening}
            className={`flex items-center gap-2 rounded-3xl px-4 py-2 text-sm font-semibold transition ${
              listening
                ? "bg-red-400 text-slate-900 shadow-lg shadow-red-400/40"
                : "glass-card border border-white/10 bg-white/5 text-white"
            }`}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            {listening ? "Listening..." : "Record Voice"}
          </button>
          <button
            onClick={() => handleQuery(input || "What is my top spending category?")}
            className="glass-card inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white"
          >
            <Volume2 className="h-4 w-4" />
            Play Insight
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center justify-between">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder='Ask e.g. "Project travel spend next month"'
                className="w-full rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-300/60 focus:outline-none focus:ring-2 focus:ring-emerald-300/60"
              />
              <button
                onClick={() => {
                  if (input.trim()) {
                    handleQuery(input);
                    setInput("");
                  }
                }}
                className="ml-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/90 text-slate-900 shadow-lg shadow-cyan-400/25"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            {!available && (
              <p className="mt-3 text-xs text-emerald-100/80">
                Voice recognition not supported in this browser. Use the text prompt instead.
              </p>
            )}
          </div>

          <div className="space-y-3">
            <AnimatePresence>
              {voiceLogs.map((log, index) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ delay: index * 0.05 }}
                  className="glass-card rounded-3xl border border-white/10 bg-white/5 p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/80">
                      {format(new Date(log.createdAt), "dd MMM · HH:mm")}
                    </p>
                    <span className="text-xs font-semibold text-emerald-100/80">
                      Voice Memory
                    </span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-white">{log.query}</p>
                  <p className="mt-2 text-sm text-emerald-100/80">{log.answer}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 text-sm text-emerald-100/80">
          <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/70">
            Voice Shortcuts
          </p>
          <ul className="mt-3 space-y-3">
            <li>
              &quot;Log ₹450 for dinner at O Pedro&quot; - adds a transaction, tags Food, updates
              Splitwise.
            </li>
            <li>
              &quot;What rewards can I unlock?&quot; - recommends offers worth {formatCurrency(4500)}.
            </li>
            <li>
              &quot;Generate monthly summary&quot; - triggers AI PDF with charts, KPIs, and receipts.
            </li>
          </ul>
          <p className="mt-4 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-xs text-emerald-100/70">
            Tip: Switch to हिन्दी or Español from the navbar to talk to Aurora in multiple languages.
          </p>
        </div>
      </div>
    </section>
  );
}
