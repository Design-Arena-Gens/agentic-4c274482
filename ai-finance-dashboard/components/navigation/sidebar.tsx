'use client';

import { motion } from "framer-motion";
import {
  BarChart3,
  Bot,
  CreditCard,
  LayoutDashboard,
  Receipt,
  Settings,
  Split,
  Wallet2,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const menu = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Analytics", href: "/#analytics", icon: BarChart3 },
  { name: "Receipts", href: "/#receipts", icon: Receipt },
  { name: "Cards", href: "/#cards", icon: CreditCard },
  { name: "Splitwise", href: "/#splitwise", icon: Split },
  { name: "AI Ops", href: "/#ai", icon: Bot },
  { name: "Settings", href: "/#settings", icon: Settings },
] as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="relative hidden w-[250px] shrink-0 lg:block">
      <div className="glass-card sticky top-24 flex h-[calc(100vh-8rem)] flex-col justify-between rounded-3xl border border-white/10 p-6 shadow-2xl">
        <div className="space-y-6">
          <div className="glass-card flex items-center justify-between rounded-2xl border border-white/10 bg-white/10 px-4 py-3">
            <div>
              <p className="text-sm text-emerald-100/80">Aurora Wallet</p>
              <p className="text-lg font-semibold text-white">₹96,000</p>
            </div>
            <Wallet2 className="h-9 w-9 text-emerald-200" />
          </div>

          <nav className="space-y-2">
            {menu.map((item) => {
              const active =
                (item.href === "/" && pathname === "/") ||
                (item.href !== "/" && pathname.startsWith(item.href.replace("#", "")));
              return (
                <Link key={item.name} href={item.href}>
                  <motion.div
                    whileHover={{ scale: 1.02, x: 4 }}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-slate-200 transition",
                      active
                        ? "ai-gradient shadow-lg shadow-cyan-500/30"
                        : "glass-card border border-white/5 bg-white/5 hover:bg-white/10",
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0 text-emerald-100" />
                    {item.name}
                  </motion.div>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="glass-card rounded-3xl border border-white/10 bg-white/10 p-5">
          <p className="text-xs uppercase tracking-wide text-emerald-100/80">
            AI Budget Concierge
          </p>
          <p className="mt-2 text-sm text-white">
            Get a personalised monthly PDF with forecasts, cashflow heatmaps, and action items.
          </p>
          <button className="mt-4 w-full rounded-2xl bg-white/85 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-cyan-400/40 transition hover:translate-y-[-2px]">
            Generate Summary
          </button>
        </div>
      </div>
    </aside>
  );
}
