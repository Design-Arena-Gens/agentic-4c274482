'use client';

import * as Dialog from "@radix-ui/react-dialog";
import { addMinutes, format } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, FileDown, Loader2, Scan, UploadCloud } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useFinanceStore } from "@/lib/store";
import { Receipt, Transaction } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const categories = ["Food", "Travel", "Shopping", "Subscriptions", "Wellness"] as const;

type PendingState =
  | { status: "idle" }
  | { status: "loading"; fileName: string }
  | { status: "done"; receipt: Receipt };

function pickCategory(name: string) {
  const keyword = name.toLowerCase();
  if (keyword.includes("air") || keyword.includes("taxi") || keyword.includes("flight")) {
    return "Travel";
  }
  if (keyword.includes("burger") || keyword.includes("dine") || keyword.includes("cafe")) {
    return "Food";
  }
  if (keyword.includes("health") || keyword.includes("gym")) {
    return "Wellness";
  }
  if (keyword.includes("subscription") || keyword.includes("plan")) {
    return "Subscriptions";
  }
  return "Shopping";
}

function createTransactionFromReceipt(receipt: Receipt): Transaction {
  return {
    id: `txn-${Date.now()}`,
    date: receipt.date,
    description: receipt.merchant,
    category: receipt.category,
    amount: receipt.total,
    method: "Credit Card",
    type: "debit",
    channel: "online",
  };
}

export function AIReceiptScanner() {
  const { receipts, addReceipt, addTransaction } = useFinanceStore((state) => ({
    receipts: state.receipts.slice(0, 5),
    addReceipt: state.addReceipt,
    addTransaction: state.addTransaction,
  }));
  const [pending, setPending] = useState<PendingState>({ status: "idle" });
  const [open, setOpen] = useState(false);

  const handleFile = async (file: File) => {
    setPending({ status: "loading", fileName: file.name });
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const fileUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
      if (file.type === "application/pdf") {
        resolve(URL.createObjectURL(file));
      } else {
        reader.readAsDataURL(file);
      }
    });

    const category = pickCategory(file.name);
    const amount = Math.round(800 + Math.random() * 9200);
    const receipt: Receipt = {
      id: `rcpt-${Date.now()}`,
      fileName: file.name,
      fileType: file.type,
      fileUrl,
      total: amount,
      merchant: file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "),
      date: addMinutes(new Date(), -Math.floor(Math.random() * 180)).toISOString(),
      category,
      summary:
        "AI parsed charges, detected tips and taxes, and matched loyalty rewards. Tap to audit.",
      extractedFields: [
        { name: "Subtotal", value: formatCurrency(amount * 0.88), confidence: 0.91 },
        { name: "Tax", value: formatCurrency(amount * 0.12), confidence: 0.86 },
        { name: "Recommendation", value: "Claim 12% cashback via Aurora Sapphire", confidence: 0.83 },
      ],
      aiSuggestions: [
        "Auto-shared with Splitwise group for quick settlement.",
        "Suggested category adjustments and reward optimizations applied.",
      ],
    };

    const transaction = createTransactionFromReceipt(receipt);
    addReceipt(receipt);
    addTransaction(transaction);
    setPending({ status: "done", receipt });
  };

  const recent = useMemo(() => receipts, [receipts]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button className="fixed bottom-8 right-8 z-40 inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-emerald-400 px-6 py-3 text-sm font-semibold text-slate-900 shadow-[0_18px_45px_rgba(18,118,255,0.4)] transition hover:-translate-y-[3px]">
          <Scan className="h-5 w-5" />
          AI Receipt Scanner
        </button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay asChild>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-2xl"
          />
        </Dialog.Overlay>
        <Dialog.Content asChild>
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.35 }}
            className="glass-card fixed inset-x-4 top-20 z-[60] mx-auto max-w-3xl rounded-3xl border border-white/20 bg-slate-900/80 p-8 text-white shadow-[0_35px_80px_rgba(4,23,45,0.55)] backdrop-blur-xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <Dialog.Title className="text-lg font-semibold">
                  Upload receipt or invoice
                </Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-emerald-100/70">
                  Drag & drop PDF, PNG, or JPG. Aurora Vision extracts key values, verifies GST,
                  and suggests ledger entries.
                </Dialog.Description>
              </div>
              <Dialog.Close asChild>
                <button className="rounded-2xl border border-white/10 bg-white/10 px-3 py-1 text-xs uppercase tracking-wide text-emerald-100/80">
                  Close
                </button>
              </Dialog.Close>
            </div>

            <label className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-emerald-200/40 bg-white/5 p-10 text-center transition hover:bg-white/10">
              {pending.status === "loading" ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-10 w-10 animate-spin text-emerald-200" />
                  <p className="text-sm font-semibold text-white">Parsing {pending.fileName}</p>
                  <p className="text-xs text-emerald-100/70">
                    Reading line items, taxes, and matching merchant signature...
                  </p>
                </div>
              ) : (
                <>
                  <UploadCloud className="h-10 w-10 text-emerald-200" />
                  <p className="mt-3 text-sm font-semibold text-white">
                    Drop file here or click to browse
                  </p>
                  <p className="mt-1 text-xs text-emerald-100/70">
                    PDF, PNG, JPG up to 15MB. Auto-classification is instant.
                  </p>
                </>
              )}
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.svg"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    void handleFile(file);
                  }
                }}
              />
            </label>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-xs uppercase tracking-[0.3em] text-emerald-100/80">
                  AI Process
                </p>
                <ul className="mt-3 space-y-2 text-xs text-emerald-100/80">
                  {["Extract totals & taxes", "Contextual category detection", "Sync to Splitwise group", "Generate audit-ready PDF"].map((step) => (
                    <li key={step} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-200" />
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-xs uppercase tracking-[0.3em] text-emerald-100/80">
                  Smart Categories
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <span
                      key={category}
                      className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs text-emerald-100/85"
                    >
                      {category}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <AnimatePresence>
              {pending.status === "done" && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  className="mt-6 rounded-3xl border border-white/15 bg-white/10 p-5"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-white">
                      <Bot className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {pending.receipt.merchant} · {formatCurrency(pending.receipt.total)}
                      </p>
                      <p className="mt-1 text-xs text-emerald-100/75">{pending.receipt.summary}</p>
                      <div className="mt-3 flex gap-2">
                        <Link
                          href={`/receipts/${pending.receipt.id}`}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-900 shadow-lg shadow-cyan-400/25"
                        >
                          <FileDown className="h-3.5 w-3.5" />
                          View Details
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-6">
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-100/80">
                Recent AI Captures
              </p>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {recent.map((receipt) => (
                  <Link
                    key={receipt.id}
                    href={`/receipts/${receipt.id}`}
                    className="glass-card flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm transition hover:bg-white/10"
                    onClick={() => setOpen(false)}
                  >
                    <div>
                      <p className="font-semibold text-white">{receipt.merchant}</p>
                      <p className="text-xs text-emerald-100/70">
                        {format(new Date(receipt.date), "dd MMM · HH:mm")}
                      </p>
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs text-emerald-100/70">
                      {formatCurrency(receipt.total)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
