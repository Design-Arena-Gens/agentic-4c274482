'use client';

import { useMemo, useState } from "react";
import { Chart as ChartJS, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend, Filler } from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, TrendingUp } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { useFinanceStore } from "@/lib/store";
import { Transaction } from "@/lib/types";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend, Filler);

type RangeKey = "week" | "month" | "quarter";

const ranges: Record<RangeKey, string> = {
  week: "Last 7 days",
  month: "Last 30 days",
  quarter: "Last quarter",
};

function aggregateByCategory(transactions: Transaction[]) {
  const map = new Map<string, number>();
  transactions.forEach((txn) => {
    if (txn.type === "debit") {
      map.set(txn.category, (map.get(txn.category) ?? 0) + txn.amount);
    }
  });
  return Array.from(map.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export function AnalyticsCharts() {
  const transactions = useFinanceStore((state) => state.transactions);
  const [range, setRange] = useState<RangeKey>("month");

  const spendingByCategory = useMemo(() => aggregateByCategory(transactions), [transactions]);
  const topCategories = spendingByCategory.slice(0, 5);

  const barData = useMemo(() => {
    const labels = ["Week 1", "Week 2", "Week 3", "Week 4"];
    const dataset = labels.map((_, index) => {
      const base = spendingByCategory.reduce((acc, current) => acc + current.amount, 0);
      const noise = 1 - index * 0.08;
      return Math.max(12000, base * 0.25 * noise);
    });
    return {
      labels,
      datasets: [
        {
          label: "Spending Volume",
          data: dataset,
          borderRadius: 18,
          backgroundColor: [
            "rgba(46, 196, 255, 0.55)",
            "rgba(25, 118, 210, 0.55)",
            "rgba(38, 230, 195, 0.55)",
            "rgba(162, 210, 255, 0.55)",
          ],
          hoverBackgroundColor: [
            "rgba(46, 196, 255, 0.85)",
            "rgba(25, 118, 210, 0.85)",
            "rgba(38, 230, 195, 0.85)",
            "rgba(162, 210, 255, 0.85)",
          ],
        },
      ],
    };
  }, [spendingByCategory]);

  const donutData = useMemo(() => {
    const labels = topCategories.map((entry) => entry.category);
    const data = topCategories.map((entry) => entry.amount);
    const backgroundColor = [
      "rgba(67, 206, 162, 0.85)",
      "rgba(24, 90, 219, 0.85)",
      "rgba(85, 213, 255, 0.85)",
      "rgba(0, 132, 255, 0.85)",
      "rgba(127, 255, 212, 0.8)",
    ];
    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor,
          borderWidth: 0,
          hoverOffset: 16,
        },
      ],
    };
  }, [topCategories]);

  const total = topCategories.reduce((sum, category) => sum + category.amount, 0);

  return (
    <section id="analytics" className="rounded-3xl border border-white/10 bg-white/10 p-6 text-white shadow-xl shadow-cyan-900/10 backdrop-blur">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/80">
            Aurora Insights
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Spending Intelligence
          </h2>
        </div>
        <div className="flex gap-2 rounded-2xl bg-white/10 p-1">
          {(Object.keys(ranges) as RangeKey[]).map((option) => (
            <button
              key={option}
              onClick={() => setRange(option)}
              className={`rounded-2xl px-4 py-2 text-xs font-medium uppercase tracking-wide transition ${
                range === option
                  ? "mint-gradient text-slate-900 shadow-lg shadow-emerald-400/30"
                  : "text-slate-100/70"
              }`}
            >
              {ranges[option]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
          <Bar
            data={barData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                x: {
                  ticks: { color: "rgba(226, 244, 255, 0.7)", padding: 12 },
                  grid: { display: false },
                },
                y: {
                  ticks: {
                    color: "rgba(226, 244, 255, 0.65)",
                    callback: (value) =>
                      typeof value === "number" ? `₹${Math.round(value / 1000)}K` : value,
                  },
                  grid: { color: "rgba(94, 206, 255, 0.16)", drawTicks: false },
                },
              },
              plugins: {
                legend: { display: false },
                tooltip: {
                  backgroundColor: "rgba(3, 15, 34, 0.85)",
                  borderColor: "rgba(127, 255, 212, 0.4)",
                  borderWidth: 1,
                  titleColor: "#A7F7FF",
                  bodyColor: "#F8FEFF",
                  padding: 12,
                  displayColors: false,
                  callbacks: {
                    label: (context) => formatCurrency(Number(context.parsed.y)),
                  },
                },
              },
            }}
            height={280}
          />
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
            <div className="relative mx-auto h-48 w-48">
              <Doughnut
                data={donutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: "75%",
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      backgroundColor: "rgba(3, 15, 34, 0.85)",
                      borderColor: "rgba(127, 255, 212, 0.4)",
                      borderWidth: 1,
                      titleColor: "#A7F7FF",
                      bodyColor: "#F8FEFF",
                      padding: 12,
                      callbacks: {
                        label: (context) =>
                          `${context.label}: ${formatCurrency(Number(context.parsed))}`,
                      },
                    },
                  },
                }}
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-100/70">
                  Top Categories
                </p>
                <p className="text-lg font-semibold">{formatCurrency(total)}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {topCategories.map((entry, index) => (
              <motion.div
                key={entry.category}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="glass-card flex items-center justify-between rounded-2xl border border-white/5 bg-white/5 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{entry.category}</p>
                  <p className="text-xs text-slate-100/70">
                    {formatCurrency(entry.amount)} this period
                  </p>
                </div>
                <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-semibold text-emerald-100">
                  {index === 0 ? "Priority Watch" : "Stable"}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={range}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4 }}
          className="mt-6 grid gap-4 md:grid-cols-2"
        >
          <div className="glass-card flex items-start gap-3 rounded-3xl border border-white/5 bg-white/5 p-4">
            <Sparkles className="h-6 w-6 text-emerald-200" />
            <div>
              <p className="text-sm font-medium text-white">
                Predictive signal: Travel spend will dip 6% next {range}.
              </p>
              <p className="mt-1 text-xs text-slate-100/70">
                Flight prices to BLR are trending lower. Blocking tickets before Sunday saves
                ₹1,850 on average.
              </p>
            </div>
          </div>
          <div className="glass-card flex items-start gap-3 rounded-3xl border border-white/5 bg-white/5 p-4">
            <TrendingUp className="h-6 w-6 text-emerald-200" />
            <div>
              <p className="text-sm font-medium text-white">
                Smart rebalancing: Shift ₹15K from Food to Health.
              </p>
              <p className="mt-1 text-xs text-slate-100/70">
                AI budgeting suggests reallocating to maintain wellness perks and avoid benefit
                downgrades.
              </p>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
