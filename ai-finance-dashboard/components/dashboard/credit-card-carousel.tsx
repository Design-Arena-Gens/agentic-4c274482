'use client';

import { differenceInCalendarDays } from "date-fns";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ChevronLeft, ChevronRight, Gauge, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { useFinanceStore } from "@/lib/store";
import { CreditCard } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const cardVariants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 120 : -120,
    opacity: 0,
    rotateY: direction > 0 ? 12 : -12,
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1,
    rotateY: 0,
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  },
  exit: (direction: number) => ({
    zIndex: 0,
    x: direction < 0 ? 120 : -120,
    opacity: 0,
    rotateY: direction < 0 ? 12 : -12,
    transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] },
  }),
};

function getUtilization(card: CreditCard) {
  return Math.min(100, Math.round((card.balance / card.limit) * 100));
}

export function CreditCardCarousel() {
  const cards = useFinanceStore((state) => state.cards);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [referenceDate] = useState(() => new Date());

  const current = cards[index];

  const utilisation = useMemo(() => getUtilization(current), [current]);
  const dueInDays = useMemo(
    () =>
      Math.max(
        0,
        differenceInCalendarDays(new Date(current.dueDate), referenceDate),
      ),
    [current.dueDate, referenceDate],
  );

  const paginate = (step: number) => {
    setDirection(step);
    setIndex((value) => {
      const next = value + step;
      if (next < 0) return cards.length - 1;
      if (next >= cards.length) return 0;
      return next;
    });
  };

  return (
    <section
      id="cards"
      className="rounded-3xl border border-white/10 bg-white/10 p-6 text-white shadow-xl shadow-cyan-900/10 backdrop-blur"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/80">
            Credit Cards
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            Sapphire Stack
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => paginate(-1)}
            className="glass-card flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white transition hover:-translate-y-[2px]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={() => paginate(1)}
            className="glass-card flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-white transition hover:-translate-y-[2px]"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr] lg:items-center">
        <div className="relative aspect-[16/9] overflow-hidden rounded-[32px] border border-white/20 bg-gradient-to-br from-cyan-300/30 via-blue-600/60 to-emerald-300/50 p-8 shadow-[0_40px_80px_rgba(12,45,94,0.45)]">
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={current.id}
              custom={direction}
              variants={cardVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="absolute inset-0 flex flex-col justify-between rounded-[32px] border border-white/30 bg-gradient-to-br from-white/10 via-white/5 to-white/15 p-8 backdrop-blur"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-[0.32em] text-white/70">
                    {current.brand}
                  </p>
                  <p className="text-xl font-semibold tracking-tight text-white">
                    {current.holder}
                  </p>
                </div>
                <ShieldCheck className="h-12 w-12 text-emerald-200/90" />
              </div>
              <div className="space-y-6">
                <p className="text-2xl tracking-[0.48em] text-white/90">
                  •••• •••• •••• {current.last4}
                </p>
                <div className="grid grid-cols-2 gap-8 text-sm text-white/80">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-white/60">
                      Balance
                    </p>
                    <p className="mt-1 text-lg font-semibold">{formatCurrency(current.balance)}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-white/60">
                      Credit Limit
                    </p>
                    <p className="mt-1 text-lg font-semibold">{formatCurrency(current.limit)}</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-white/30 bg-white/20 p-4 text-sm text-slate-900">
                <p className="font-medium">
                  Due in {dueInDays} days · {formatCurrency(current.balance * 0.04)} min payment
                </p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="space-y-5">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/80">
                  Utilisation
                </p>
                <p className="mt-2 text-3xl font-semibold text-white">{utilisation}%</p>
              </div>
              <Gauge className="h-10 w-10 text-emerald-200" />
            </div>
            <div className="mt-4 h-3 rounded-full bg-white/10">
              <div
                className="h-3 rounded-full bg-gradient-to-r from-emerald-300 via-cyan-300 to-blue-500"
                style={{ width: `${utilisation}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-slate-100/70">
              Keep below 30% to max credit score. Aurora Shield will auto-adjust limits.
            </p>
          </div>

          <div className="space-y-3">
            {cards.map((card, cardIndex) => (
              <button
                key={card.id}
                onClick={() => {
                  setDirection(cardIndex > index ? 1 : -1);
                  setIndex(cardIndex);
                }}
                className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                  cardIndex === index
                    ? "border-white/20 bg-white/20 text-white"
                    : "border-white/10 bg-white/5 text-slate-100/80 hover:bg-white/10"
                }`}
              >
                <div>
                  <p className="text-sm font-semibold">{card.brand}</p>
                  <p className="text-xs text-emerald-100/70">•••• {card.last4}</p>
                </div>
                <p className="text-sm font-semibold">{formatCurrency(card.balance)}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
