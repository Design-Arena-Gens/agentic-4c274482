'use client';

import { format } from "date-fns";
import { ChevronLeft, Download, ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useEffect } from "react";
import { useFinanceStore } from "@/lib/store";
import { formatCurrency } from "@/lib/utils";

export default function ReceiptDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const receipts = useFinanceStore((state) => state.receipts);

  const receipt =
    params?.id != null ? receipts.find((item) => item.id === params.id) ?? null : null;
  const related = receipts
    .filter((item) => (receipt ? item.id !== receipt.id : true))
    .slice(0, 3);

  useEffect(() => {
    if (!params?.id) return;
    if (receipts.length === 0) return;
    if (!receipt) {
      router.replace("/");
    }
  }, [params?.id, receipt, receipts.length, router]);

  if (!receipt) {
    return (
      <main className="min-h-screen bg-slate-950/90 text-white">
        <div className="mx-auto max-w-5xl px-6 py-16">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-emerald-100/80"
          >
            <ChevronLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
          <p className="mt-6 text-lg text-emerald-100/70">Loading receipt...</p>
        </div>
      </main>
    );
  }

  const isPdf = receipt.fileType.includes("pdf");

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-5xl px-6 py-12">
        <div className="flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm text-emerald-100/80 transition hover:-translate-y-[2px]"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>
          <div className="flex gap-2">
            <a
              href={receipt.fileUrl}
              download={receipt.fileName}
              className="inline-flex items-center gap-2 rounded-2xl bg-white/90 px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-cyan-400/30"
            >
              <Download className="h-4 w-4" />
              Download
            </a>
            <a
              href={receipt.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-white"
            >
              <ExternalLink className="h-4 w-4" />
              View File
            </a>
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-emerald-100/80">
                  {receipt.category}
                </p>
                <h1 className="mt-2 text-3xl font-semibold tracking-tight">{receipt.merchant}</h1>
                <p className="mt-2 text-sm text-emerald-100/75">
                  {format(new Date(receipt.date), "dd MMM yyyy · HH:mm")}
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 px-4 py-2 text-right text-sm text-emerald-100/80">
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-100/70">Total</p>
                <p className="text-2xl font-semibold text-white">{formatCurrency(receipt.total)}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {receipt.extractedFields.map((field) => (
                <div key={field.name} className="rounded-2xl border border-white/10 bg-white/10 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-emerald-100/70">
                    {field.name}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-white">{field.value}</p>
                  <p className="mt-1 text-xs text-emerald-100/70">
                    Confidence {Math.round(field.confidence * 100)}%
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-5 text-sm text-emerald-100/80">
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-100/70">
                AI Summary
              </p>
              <p className="mt-2 text-sm text-white">{receipt.summary}</p>
              <ul className="mt-3 space-y-2 text-xs text-emerald-100/80">
                {receipt.aiSuggestions.map((suggestion) => (
                  <li key={suggestion} className="flex items-start gap-2">
                    <span className="mt-[6px] h-1.5 w-1.5 rounded-full bg-emerald-200" />
                    {suggestion}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-100/80">
                Preview
              </p>
              <div className="mt-3 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/40">
                {isPdf ? (
                  <iframe src={receipt.fileUrl} className="h-80 w-full" title={receipt.fileName} />
                ) : (
                  <Image
                    src={receipt.fileUrl}
                    alt={receipt.fileName}
                    width={540}
                    height={640}
                    className="h-80 w-full object-cover"
                  />
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.3em] text-emerald-100/80">
                Related Captures
              </p>
              <div className="mt-3 space-y-3">
                {related.map((item) => (
                  <Link
                    key={item.id}
                    href={`/receipts/${item.id}`}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm text-white transition hover:-translate-y-[1px]"
                  >
                    <div>
                      <p className="font-semibold">{item.merchant}</p>
                      <p className="text-xs text-emerald-100/70">
                        {format(new Date(item.date), "dd MMM · HH:mm")}
                      </p>
                    </div>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-emerald-100/80">
                      {formatCurrency(item.total)}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
