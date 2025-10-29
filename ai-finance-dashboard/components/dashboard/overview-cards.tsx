'use client';

import { motion, type Variants } from "framer-motion";
import {
  ArrowUpRight,
  Activity,
  Bot,
  LineChart,
  PiggyBank,
  PlusCircle,
  Wallet,
} from "lucide-react";
import { useFinanceStore } from "@/lib/store";
import { formatCurrency, formatCompact } from "@/lib/utils";

const container: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: index * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  }),
};

export function OverviewCards() {
  const { totalBalance, monthlySpending, predictedSpending, walletBalance } =
    useFinanceStore((state) => ({
      totalBalance: state.totalBalance,
      monthlySpending: state.monthlySpending,
      predictedSpending: state.predictedSpending,
      walletBalance: state.walletBalance,
    }));

  const cards = [
    {
      id: "total-balance",
      title: "Total Balance",
      value: formatCurrency(totalBalance),
      change: "+14.6% MoM",
      icon: PiggyBank,
      accent: "from-cyan-300/35 to-transparent",
    },
    {
      id: "monthly-spend",
      title: "Monthly Spending",
      value: formatCurrency(monthlySpending),
      change: "AI saved ₹8.2K",
      icon: LineChart,
      accent: "from-blue-400/40 to-transparent",
    },
    {
      id: "prediction",
      title: "AI-Predicted Next Month",
      value: formatCurrency(predictedSpending),
      change: "Confidence 94%",
      icon: Bot,
      accent: "from-emerald-300/40 to-transparent",
    },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[repeat(3,minmax(0,1fr))]">
      {cards.map((card, index) => (
        <motion.div
          key={card.id}
          variants={container}
          initial="hidden"
          animate="visible"
          custom={index}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/10 p-6 text-white shadow-lg shadow-cyan-800/10 backdrop-blur"
        >
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${card.accent}`}
          />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/70">
                {card.title}
              </p>
              <p className="mt-4 text-3xl font-semibold tracking-tight">
                {card.value}
              </p>
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-medium text-emerald-100">
                <ArrowUpRight className="h-3.5 w-3.5" />
                {card.change}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 text-emerald-100 shadow-inner shadow-cyan-400/20">
              <card.icon className="h-6 w-6" />
            </div>
          </div>
        </motion.div>
      ))}

      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        custom={cards.length}
        className="relative overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-cyan-400/30 via-blue-600/35 to-emerald-300/40 p-6 text-white shadow-lg backdrop-blur"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-emerald-50/80">
              Wallet & Add Money
            </p>
            <p className="mt-4 text-3xl font-semibold">{formatCurrency(walletBalance)}</p>
            <p className="mt-3 text-sm text-slate-100/80">
              2.4x higher cashback on Aurora Pay partners
            </p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/25 text-cyan-800">
            <Wallet className="h-7 w-7" />
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <button className="flex items-center justify-center gap-2 rounded-2xl bg-white/90 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-emerald-400/40 transition hover:-translate-y-[2px]">
            <PlusCircle className="h-4 w-4" />
            Add Money
          </button>
          <button className="flex items-center justify-center gap-2 rounded-2xl border border-white/40 bg-white/10 py-3 text-sm font-semibold text-white transition hover:-translate-y-[2px]">
            <Activity className="h-4 w-4" />
            Smart Auto Save
          </button>
        </div>

        <div className="mt-6 rounded-2xl bg-white/10 p-4 text-xs text-slate-100/80">
          AI recommends reserving {formatCompact(walletBalance * 0.35)} for upcoming travel plans.
        </div>
      </motion.div>
    </div>
  );
}
