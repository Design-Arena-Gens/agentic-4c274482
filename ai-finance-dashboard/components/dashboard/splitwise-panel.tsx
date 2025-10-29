'use client';

import { format } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRightLeft, BellRing, Users } from "lucide-react";
import Image from "next/image";
import { useFinanceStore } from "@/lib/store";
import { formatCurrency } from "@/lib/utils";

export function SplitwisePanel() {
  const group = useFinanceStore((state) => state.splitwiseGroups[0]);

  if (!group) return null;

  return (
    <section
      id="splitwise"
      className="rounded-3xl border border-white/10 bg-white/10 p-6 text-white shadow-xl shadow-cyan-900/10 backdrop-blur"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/80">
            Splitwise AI Clone
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            {group.name}
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-100/70">
          <Users className="h-4 w-4" />
          {group.members.length} members · {group.currency}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <AnimatePresence>
            {group.members.map((member, index) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ delay: index * 0.05 }}
                className="glass-card flex items-center justify-between rounded-3xl border border-white/10 bg-white/8 p-5"
              >
                <div className="flex items-center gap-4">
                  <div className="relative h-12 w-12 overflow-hidden rounded-2xl border border-white/20 bg-white/15">
                    <Image
                      src={member.avatar}
                      alt={member.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{member.name}</p>
                    <p className="text-xs text-emerald-100/70">
                      {member.owes > 0 ? "Owes" : "Owed"}{" "}
                      {formatCurrency(member.owes || member.owed)}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    member.owes > 0
                      ? "bg-red-400/20 text-red-100"
                      : "bg-emerald-400/20 text-emerald-100"
                  }`}
                >
                  {member.owes > 0 ? `Pay ${formatCurrency(member.owes)}` : `Get ${formatCurrency(member.owed)}`}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/80">
              AI Settlement
            </p>
            <p className="mt-2 text-sm font-semibold text-white">{group.aiRecommendation}</p>
            <button className="mt-4 w-full rounded-2xl bg-white/90 py-2 text-xs font-semibold uppercase tracking-wide text-slate-900 shadow-lg shadow-cyan-400/30">
              Settle with Razorpay
            </button>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/80">
                Recent Activity
              </p>
              <ArrowRightLeft className="h-4 w-4 text-emerald-200" />
            </div>
            <div className="mt-3 space-y-3">
              {group.recentActivity.map((activity) => (
                <div
                  key={activity.id}
                  className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm"
                >
                  <p className="font-semibold text-white">{activity.description}</p>
                  <p className="text-xs text-emerald-100/70">
                    {formatCurrency(activity.amount)} ·{" "}
                    {format(new Date(activity.createdAt), "dd MMM · HH:mm")}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center gap-3">
              <BellRing className="h-9 w-9 text-emerald-200" />
              <div>
                <p className="text-sm font-semibold text-white">Reminders aligned</p>
                <p className="mt-1 text-xs text-emerald-100/70">
                  Aurora nudged Rhea & Kabir to settle pending dues before Friday.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
