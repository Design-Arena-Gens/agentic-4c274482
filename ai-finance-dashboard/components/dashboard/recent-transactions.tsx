'use client';

import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Filter, MoreVertical, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import { useFinanceStore } from "@/lib/store";
import { Transaction } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

type FilterState = {
  category: string;
  method: string;
  query: string;
};

const categories = [
  "All",
  "Food",
  "Travel",
  "Subscriptions",
  "Shopping",
  "Rent",
  "Wellness",
] as const;

const methods = ["All", "UPI", "Credit Card", "Debit Card", "Cash", "Wallet"] as const;

function applyFilters(transactions: Transaction[], filter: FilterState) {
  const q = filter.query.toLowerCase();
  return transactions.filter((txn) => {
    const matchesCategory = filter.category === "All" || txn.category === filter.category;
    const matchesMethod = filter.method === "All" || txn.method === filter.method;
    const matchesQuery =
      !q ||
      txn.description.toLowerCase().includes(q) ||
      txn.category.toLowerCase().includes(q) ||
      txn.method.toLowerCase().includes(q);
    return matchesCategory && matchesMethod && matchesQuery;
  });
}

export function RecentTransactions() {
  const transactions = useFinanceStore((state) => state.transactions);
  const [filter, setFilter] = useState<FilterState>({
    category: "All",
    method: "All",
    query: "",
  });

  const filtered = useMemo(() => applyFilters(transactions, filter), [transactions, filter]);

  return (
    <section id="receipts" className="rounded-3xl border border-white/10 bg-white/10 p-6 text-white shadow-xl shadow-cyan-900/10 backdrop-blur">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/80">
            Recent Transactions
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">Cashflow Pulse</h2>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-100/70" />
            <input
              value={filter.query}
              onChange={(event) => setFilter((prev) => ({ ...prev, query: event.target.value }))}
              placeholder="Search by name, category or method"
              className="w-full rounded-2xl border border-white/10 bg-white/10 py-3 pl-11 pr-4 text-sm text-slate-100 placeholder:text-slate-300/60 focus:outline-none focus:ring-2 focus:ring-emerald-300/60 sm:w-[240px]"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={filter.category}
              onChange={(event) =>
                setFilter((prev) => ({ ...prev, category: event.target.value }))
              }
              className="glass-card rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs uppercase tracking-wide text-slate-100 focus:outline-none"
            >
              {categories.map((category) => (
                <option key={category} value={category} className="text-slate-900">
                  {category}
                </option>
              ))}
            </select>
            <select
              value={filter.method}
              onChange={(event) =>
                setFilter((prev) => ({ ...prev, method: event.target.value }))
              }
              className="glass-card rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs uppercase tracking-wide text-slate-100 focus:outline-none"
            >
              {methods.map((method) => (
                <option key={method} value={method} className="text-slate-900">
                  {method}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-white/5">
        <div className="grid grid-cols-[140px_1fr_140px_140px_120px_64px] gap-4 px-5 py-3 text-xs uppercase tracking-wide text-emerald-100/70 max-md:hidden">
          <span>Date</span>
          <span>Description</span>
          <span>Category</span>
          <span>Amount</span>
          <span>Method</span>
          <span />
        </div>
        <div className="divide-y divide-white/5">
          <AnimatePresence initial={false}>
            {filtered.map((txn) => (
              <motion.div
                key={txn.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.24 }}
                className="grid grid-cols-1 gap-3 px-5 py-4 text-sm text-slate-100 md:grid-cols-[140px_1fr_140px_140px_120px_64px] md:items-center"
              >
                <span className="text-xs uppercase tracking-wide text-emerald-100/70">
                  {format(new Date(txn.date), "dd MMM, HH:mm")}
                </span>
                <div>
                  <p className="font-medium text-white">{txn.description}</p>
                  <p className="text-xs text-slate-100/60">
                    {txn.channel === "online" ? "Aurora Online" : "In-store"}
                  </p>
                </div>
                <span className="inline-flex h-8 w-fit items-center justify-center rounded-full border border-emerald-200/30 bg-emerald-300/10 px-3 text-xs font-semibold text-emerald-100">
                  {txn.category}
                </span>
                <span
                  className={`text-sm font-semibold ${
                    txn.type === "credit" ? "text-emerald-200" : "text-white"
                  }`}
                >
                  {txn.type === "credit" ? "+" : "-"}
                  {formatCurrency(txn.amount)}
                </span>
                <span className="text-xs text-slate-100/70">{txn.method}</span>
                <button className="glass-card ml-auto flex h-10 w-10 items-center justify-center rounded-2xl border border-white/5 bg-white/5 text-emerald-100 transition hover:text-white">
                  <MoreVertical className="h-4 w-4" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-emerald-100/70">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
          <Filter className="h-3.5 w-3.5" />
          {filtered.length} results
        </div>
        <Link
          href="#analytics"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1.5 font-semibold text-emerald-100 transition hover:-translate-y-[1px]"
        >
          Drill into analytics
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
