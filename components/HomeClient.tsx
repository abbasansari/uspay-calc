"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CalendarClock, Clock, Coins, Landmark, MapPin, MonitorSmartphone, ShieldCheck, TrendingDown } from "lucide-react";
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
    href: "/quarterly-tax-calculator",
    icon: CalendarClock,
    title: "Quarterly Estimated Tax Calculator",
    desc: "See your self-employment tax, federal & state income tax, and exactly how much to pay each quarter to dodge IRS penalties.",
    accent: "text-emerald-600",
  },
  {
    href: "/hourly-rate-calculator",
    icon: Clock,
    title: "Freelance Hourly Rate Calculator",
    desc: "Find the minimum hourly, day, and monthly retainer rate that covers taxes, expenses, benefits, and unpaid weeks.",
    accent: "text-sky-600",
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

const TRUST_POINTS = [
  { icon: ShieldCheck, label: "No sign-up required" },
  { icon: MonitorSmartphone, label: "Runs 100% in your browser" },
  { icon: Landmark, label: "Updated federal & state brackets" },
];

export default function HomeClient() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <motion.section
        {...fadeUp}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        className="pb-12 pt-16 text-center sm:pt-20 lg:pt-24"
      >
        <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-hairline bg-card px-3.5 py-1.5 text-xs font-medium text-navy-600 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <span className="relative flex h-2 w-2" aria-hidden>
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          2026–2027 US Tax Ready · 100% Free &amp; Private
        </p>
        <h1 className="mx-auto max-w-3xl text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-navy-900 sm:text-5xl lg:text-6xl">
          Calculate your real take-home pay{" "}
          <span className="text-indigo">before you say yes.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-navy-500 sm:text-lg">
          Instant, accurate estimates for RSU vesting taxes and AMT exposure, 1099 vs. W-2 /
          S-Corp savings, and state-to-state relocation pay — real brackets, zero data leaves
          your browser.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/rsu-calculator"
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-indigo px-6 text-sm font-medium text-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] transition-all duration-200 hover:bg-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-2 focus-visible:ring-offset-canvas active:scale-[0.98] sm:w-auto"
          >
            Calculate RSU Tax <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <a
            href="#calculators"
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-line bg-card px-6 text-sm font-medium text-navy-700 transition-all duration-200 hover:border-indigo/50 hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo active:scale-[0.98] sm:w-auto"
          >
            See all calculators
          </a>
        </div>
        <p className="mt-4 text-sm text-navy-500">
          Also:{" "}
          <Link
            href="/s-corp-calculator"
            className="font-medium text-indigo underline-offset-4 transition-colors hover:text-indigo-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo rounded-sm"
          >
            1099 vs W-2 / S-Corp savings
          </Link>
          {" · "}
          <Link
            href="/relocation-calculator"
            className="font-medium text-indigo underline-offset-4 transition-colors hover:text-indigo-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo rounded-sm"
          >
            State relocation pay
          </Link>
          {" · "}
          <Link
            href="/quarterly-tax-calculator"
            className="font-medium text-indigo underline-offset-4 transition-colors hover:text-indigo-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo rounded-sm"
          >
            Quarterly estimated tax
          </Link>
          {" · "}
          <Link
            href="/hourly-rate-calculator"
            className="font-medium text-indigo underline-offset-4 transition-colors hover:text-indigo-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo rounded-sm"
          >
            Freelance hourly rate
          </Link>
        </p>

        <ul className="mx-auto mt-10 flex max-w-xl flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-hairline pt-6">
          {TRUST_POINTS.map((point) => (
            <li
              key={point.label}
              className="inline-flex items-center gap-2 text-xs font-medium text-navy-500 sm:text-[13px]"
            >
              <point.icon className="h-4 w-4 shrink-0 text-accent" aria-hidden />
              {point.label}
            </li>
          ))}
        </ul>
      </motion.section>

      <div id="calculators" className="grid scroll-mt-24 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

      <AdSlot slot="leaderboard" className="mt-10 hidden sm:flex" />
      <AdSlot slot="mobile-banner" className="mt-6 sm:hidden" />
    </div>
  );
}
