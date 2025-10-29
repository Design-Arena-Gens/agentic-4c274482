'use client';

import { Navbar } from "@/components/navigation/navbar";
import { Sidebar } from "@/components/navigation/sidebar";
import { OverviewCards } from "@/components/dashboard/overview-cards";
import { AnalyticsCharts } from "@/components/dashboard/analytics-charts";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { CreditCardCarousel } from "@/components/dashboard/credit-card-carousel";
import { AIInsights } from "@/components/dashboard/ai-insights";
import { AIReceiptScanner } from "@/components/dashboard/ai-receipt-scanner";
import { AIVoiceAssistant } from "@/components/dashboard/ai-voice-assistant";
import { SplitwisePanel } from "@/components/dashboard/splitwise-panel";

export default function Home() {
  return (
    <div className="relative min-h-screen pb-32 text-white">
      <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-8 lg:px-8">
        <Navbar />
        <div className="mt-8 flex gap-6">
          <Sidebar />
          <main className="flex-1 space-y-6 pb-24">
            <OverviewCards />
            <AnalyticsCharts />
            <RecentTransactions />
            <CreditCardCarousel />
            <SplitwisePanel />
            <AIInsights />
            <AIVoiceAssistant />
            <section
              id="settings"
              className="rounded-3xl border border-white/10 bg-white/10 p-6 text-sm text-emerald-100/80 backdrop-blur"
            >
              <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/70">
                Control Center
              </p>
              <p className="mt-2 text-sm text-white">
                Configure automations, connect banks, toggle data exports, and manage AI access
                policies directly from Aurora Command.
              </p>
            </section>
          </main>
        </div>
      </div>
      <AIReceiptScanner />
    </div>
  );
}
