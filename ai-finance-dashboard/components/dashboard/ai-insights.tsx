'use client';

import { format } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, FileText, Flame, Radar, Sparkle, WandSparkles } from "lucide-react";
import { useFinanceStore } from "@/lib/store";
import { AIInsight, BudgetAlert } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const alertAccent: Record<BudgetAlert["status"], string> = {
  info: "from-cyan-400/20 to-transparent",
  warning: "from-amber-400/25 to-transparent",
  critical: "from-red-500/30 to-transparent",
};

const insightAccent: Record<AIInsight["tone"], string> = {
  alert: "from-red-500/25 to-transparent",
  tip: "from-emerald-400/25 to-transparent",
  trend: "from-blue-500/25 to-transparent",
};

export function AIInsights() {
  const { insights, budgetAlerts } = useFinanceStore((state) => ({
    insights: state.insights,
    budgetAlerts: state.budgetAlerts,
  }));

  return (
    <section
      id="ai"
      className="rounded-3xl border border-white/10 bg-white/10 p-6 text-white shadow-xl shadow-cyan-900/10 backdrop-blur"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/80">
            Advanced AI Signals
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Oversight & Automations
          </h2>
        </div>
        <div className="flex gap-2">
          <button className="glass-card flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-wide text-white transition hover:-translate-y-[1px]">
            <WandSparkles className="h-4 w-4" />
            Generate Monthly PDF
          </button>
          <button className="glass-card flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-wide text-white transition hover:-translate-y-[1px]">
            <Radar className="h-4 w-4" />
            Auto Detect Categories
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <AnimatePresence>
            {insights.map((insight, index) => (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ delay: index * 0.08, duration: 0.4 }}
                className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/8 p-6"
              >
                <div
                  aria-hidden
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${insightAccent[insight.tone]} opacity-70`}
                />
                <div className="relative flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-white shadow-inner shadow-cyan-400/25">
                    <Bot className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-emerald-100/80">
                      {insight.tone === "alert"
                        ? "Alert"
                        : insight.tone === "tip"
                        ? "Pro Tip"
                        : "Trend Pulse"}
                    </p>
                    <p className="mt-2 font-semibold text-white">{insight.response}</p>
                    <p className="mt-3 text-xs text-emerald-100/70">
                      {format(new Date(insight.createdAt), "dd MMM · HH:mm")}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/80">
                  Overspending Alerts
                </p>
                <p className="mt-2 text-lg font-semibold">Smart Budget Guard</p>
              </div>
              <Flame className="h-10 w-10 text-emerald-200" />
            </div>
            <div className="mt-4 space-y-3">
              {budgetAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-2xl border border-white/10 bg-white/10 p-4 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-white">{alert.category}</p>
                    <span className="text-xs uppercase tracking-wide text-emerald-100/70">
                      Forecast {formatCurrency(alert.forecast)}
                    </span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-white/15">
                    <div
                      className={`h-2 rounded-full ${
                        alert.status === "critical"
                          ? "bg-gradient-to-r from-red-400 via-amber-400 to-emerald-300"
                          : alert.status === "warning"
                          ? "bg-gradient-to-r from-amber-300 to-emerald-300"
                          : "bg-gradient-to-r from-cyan-300 to-emerald-200"
                      }`}
                      style={{ width: `${Math.min(120, (alert.currentSpend / alert.budget) * 100)}%` }}
                    />
                  </div>
                  <p className="mt-3 text-xs text-emerald-100/70">
                    Spent {formatCurrency(alert.currentSpend)} of {formatCurrency(alert.budget)} budget.
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-start gap-3">
              <FileText className="h-9 w-9 text-emerald-200" />
              <div>
                <p className="text-sm font-semibold text-white">Monthly PDF is ready</p>
                <p className="mt-1 text-xs text-emerald-100/70">
                  Includes category breakdown, anomaly map, and voice assistant highlights.
                </p>
                <div className="mt-3 flex gap-2">
                  <button className="rounded-2xl bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-900 shadow-lg shadow-cyan-400/30">
                    Download
                  </button>
                  <button className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide">
                    Share to Mail
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-start gap-3">
              <Sparkle className="h-9 w-9 text-emerald-200" />
              <div>
                <p className="text-sm font-semibold text-white">Smart Category Auto-detection</p>
                <p className="mt-1 text-xs text-emerald-100/70">
                  Aurora Vision has reclassified 3 receipts from Shopping to Business Tools.
                </p>
                <button className="mt-3 rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white">
                  Review Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
