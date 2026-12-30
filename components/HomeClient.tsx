"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Coins, MapPin, TrendingDown, Wallet } from "lucide-react";
import AdSlot from "@/components/ui/AdSlot";

const TOOLS = [
  {
    href: "/rsu-calculator",
    icon: Coins,
    title: "RSU & Equity Tax Calculator",
    desc: "Estimate federal + state tax on RSU vests and ISO exercises, supplemental withholding gaps, and AMT exposure.",
    accent: "text-accent",
  },
  {
    href: "/s-corp-calculator",
    icon: TrendingDown,
    title: "1099 vs W-2 / S-Corp Calculator",
    desc: "Compare sole proprietor, employee, and S-Corp structures side by side — see your exact annual savings.",
    accent: "text-indigo",
  },
  {
    href: "/relocation-calculator",
    icon: MapPin,
    title: "State Relocation Calculator",
    desc: "Move between any two states and instantly see the take-home and purchasing-power difference.",
    accent: "text-amber-600",
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

export default function HomeClient() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <motion.section
        {...fadeUp}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        className="pt-20 pb-10 text-center sm:pt-24"
      >
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-hairline bg-card px-3 py-1 text-xs font-medium text-navy-600">
          <Wallet className="h-3.5 w-3.5 text-accent" aria-hidden />
          100% client-side · No signup · Shareable links
        </p>
        <h1 className="mx-auto max-w-2xl text-balance text-4xl font-semibold tracking-tight text-navy-900 sm:text-5xl">
          Know exactly what your paycheck is worth.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-base leading-relaxed text-navy-500">
          Three precision calculators for equity comp, self-employment structure, and state
          relocation — instant results, real 2026 brackets, zero data leaves your browser.
        </p>
      </motion.section>

      <div className="grid gap-5 sm:grid-cols-3">
        {TOOLS.map((tool, i) => (
          <motion.div
            key={tool.href}
            {...fadeUp}
            transition={{ duration: 0.35, delay: 0.06 * i, ease: [0.23, 1, 0.32, 1] }}
          >
            <Link
              href={tool.href}
              className="group flex h-full flex-col rounded-2xl border border-line bg-card p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo/50 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
            >
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50">
                <tool.icon className={`h-5 w-5 ${tool.accent}`} aria-hidden />
              </span>
              <h2 className="text-[15px] font-semibold text-navy-900">{tool.title}</h2>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-navy-500">{tool.desc}</p>
              <span className="mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-indigo px-4 text-sm font-medium text-white transition-all duration-200 group-hover:bg-indigo-600 group-active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo sm:w-auto">
                Open calculator <ArrowRight className="h-4 w-4" aria-hidden />
              </span>
            </Link>
          </motion.div>
        ))}
      </div>

      <AdSlot label="Advertisement — Leaderboard 728×90" className="mt-10 hidden sm:flex" />
      <AdSlot label="Advertisement — Mobile Banner" className="mt-6 sm:hidden" />
    </div>
  );
}
