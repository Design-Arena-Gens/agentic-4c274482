'use client';

import { motion } from "framer-motion";
import {
  Bell,
  Languages,
  MoonStar,
  Search,
  Settings2,
  Sun,
  UserCircle2,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useFinanceStore } from "@/lib/store";
import { useThemeMode } from "../providers/theme-provider";
import { cn } from "@/lib/utils";

const languages = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "es", label: "Español" },
  { code: "de", label: "Deutsch" },
  { code: "ja", label: "日本語" },
] as const;

export function Navbar() {
  const { mode, toggle } = useThemeMode();
  const { language, setLanguage } = useFinanceStore((state) => ({
    language: state.language,
    setLanguage: state.setLanguage,
  }));
  const [query, setQuery] = useState("");
  const notifications = useMemo(
    () => [
      {
        id: "notif-1",
        title: "AI Alert",
        body: "Mint Guard: Food spend spiked 24% this week.",
      },
      {
        id: "notif-2",
        title: "Wallet Boost",
        body: "₹2,000 cashback added from Sapphire Reserve.",
      },
    ],
    [],
  );

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="nav-blur glass-card sticky top-0 z-40 flex h-20 items-center justify-between rounded-3xl px-8 py-4 text-white"
    >
      <div className="flex items-center gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 text-xl font-semibold tracking-tight"
        >
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 shadow-lg shadow-cyan-500/20 backdrop-blur">
            <span className="text-2xl text-emerald-200">λ</span>
          </span>
          Aurora Finance
        </Link>
        <div className="relative hidden lg:flex">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-100/70" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder='Ask anything... e.g. "Show travel insights"'
            className="w-[320px] rounded-2xl border border-white/10 bg-white/10 py-3 pl-11 pr-4 text-sm text-slate-100 placeholder:text-slate-300/60 focus:outline-none focus:ring-2 focus:ring-emerald-300/60"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <span className="absolute -top-2 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400 text-xs font-semibold text-slate-900 shadow-lg">
            {notifications.length}
          </span>
          <button className="glass-card flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 text-slate-100 transition hover:-translate-y-0.5 hover:text-white">
            <Bell className="h-4 w-4" />
          </button>
        </div>

        <div className="relative hidden md:flex items-center gap-2">
          <Languages className="h-4 w-4 text-cyan-100/80" />
          <select
            value={language}
            onChange={(event) =>
              setLanguage(event.target.value as (typeof languages)[number]["code"])
            }
            className="glass-card rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-xs uppercase tracking-wide text-slate-100 focus:outline-none"
          >
            {languages.map((option) => (
              <option key={option.code} value={option.code} className="text-slate-900">
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={toggle}
          className="glass-card flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 text-slate-100 transition hover:-translate-y-0.5 hover:text-white"
        >
          {mode === "dark" ? <Sun className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
        </button>

        <button className="glass-card hidden h-11 w-11 items-center justify-center rounded-2xl border border-white/10 text-slate-100 transition hover:-translate-y-0.5 hover:text-white md:flex">
          <Settings2 className="h-4 w-4" />
        </button>

        <div
          className={cn(
            "glass-card flex items-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-3 py-2",
          )}
        >
          <UserCircle2 className="h-9 w-9 text-emerald-200" />
          <div className="hidden text-left text-sm leading-tight md:block">
            <p className="font-semibold text-white">Aarav Sharma</p>
            <p className="text-xs text-emerald-100/80">AI+ Finance Architect</p>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
