"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Coins, Database, FileDown, Link2, Lock, MapPin, ShieldCheck, Smartphone, TrendingDown } from "lucide-react";
import Card from "@/components/ui/Card";

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

const TOOLS = [
  {
    href: "/rsu-calculator",
    icon: Coins,
    title: "RSU & Equity Tax Calculator",
    desc: "Vest-by-vest tax estimates, withholding gap analysis, and ISO AMT exposure.",
  },
  {
    href: "/s-corp-calculator",
    icon: TrendingDown,
    title: "1099 vs W-2 / S-Corp Calculator",
    desc: "Side-by-side net take-home for employees, sole proprietors, and S-Corps.",
  },
  {
    href: "/relocation-calculator",
    icon: MapPin,
    title: "State Relocation Calculator",
    desc: "Take-home and purchasing-power comparison between any two states.",
  },
];

const PRINCIPLES = [
  {
    icon: Lock,
    title: "Privacy first",
    desc: "Every calculation runs entirely in your browser. No accounts, no tracking pixels on your inputs, no data stored on any server — close the tab and it's gone.",
  },
  {
    icon: ZapIcon,
    title: "Instant & free",
    desc: "Results update in real time as you move a slider. No email gate, no paywall, no signup — ever.",
  },
  {
    icon: Database,
    title: "Transparent sources",
    desc: "Built on published 2026 federal brackets, standard deductions, FICA caps, and AMT constants, plus a structured dataset of all 50 states' income tax structures.",
  },
];

const FEATURES = [
  {
    icon: Link2,
    title: "Shareable links",
    desc: "Every input is encoded in the URL — bookmark a scenario or send it to a coworker and they see exactly what you see.",
  },
  {
    icon: FileDown,
    title: "PDF & summary export",
    desc: "Export a clean summary of your results to share with a CPA, financial advisor, or anyone helping you plan.",
  },
  {
    icon: Smartphone,
    title: "Mobile-first",
    desc: "Designed for thumbs and small screens — sliders, charts, and exports all work smoothly at 375px and up.",
  },
];

function ZapIcon(props: React.SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>;
}

export default function AboutClient() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6">
      <motion.div {...fadeUp} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }} className="max-w-2xl">
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-hairline bg-card px-3 py-1 text-xs font-medium text-navy-600">
          <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden />
          Privacy-first · Free forever
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-navy-900 sm:text-4xl">
          About USPayCalc
        </h1>
        <p className="mt-4 text-base leading-relaxed text-navy-500">
          We believe tax math shouldn't require a CPA's invoice or a signup form. USPayCalc is a
          set of fast, free, privacy-first calculators that help you understand what your money is
          actually worth — before vesting day, before an S-Corp election, or before you sign a
          lease in a new state.
        </p>
      </motion.div>

      {/* Principles */}
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {PRINCIPLES.map((p, i) => (
          <motion.div key={p.title} {...fadeUp} transition={{ duration: 0.35, delay: 0.05 * i, ease: [0.23, 1, 0.32, 1] }}>
            <Card className="h-full">
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50">
                <p.icon className="h-5 w-5 text-indigo" aria-hidden />
              </span>
              <h2 className="text-[15px] font-semibold text-navy-900">{p.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-navy-500">{p.desc}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Tools */}
      <motion.section {...fadeUp} transition={{ duration: 0.35, delay: 0.15, ease: [0.23, 1, 0.32, 1] }} className="mt-12">
        <h2 className="text-lg font-semibold text-navy-900">Our calculators</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {TOOLS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="group rounded-2xl border border-hairline bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-navy-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo dark:hover:shadow-none"
            >
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50">
                <t.icon className="h-5 w-5 text-accent" aria-hidden />
              </span>
              <h3 className="text-[15px] font-semibold text-navy-900">{t.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-navy-500">{t.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-indigo">
                Open <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* How it works / data sources */}
      <motion.section {...fadeUp} transition={{ duration: 0.35, delay: 0.2, ease: [0.23, 1, 0.32, 1] }} className="mt-12">
        <Card title="How it works & data sources" subtitle="What goes into every estimate">
          <div className="space-y-3 text-sm leading-relaxed text-navy-600">
            <p>
              <strong className="font-semibold text-navy-900">100% client-side math.</strong> All
              calculations run in pure TypeScript inside your browser using published constants:
              2026 federal income tax brackets, standard deductions, Social Security wage base,
              Medicare rates (including the 0.9% additional Medicare tax), self-employment tax,
              AMT exemptions and rates, and a structured dataset covering all 50 states' income tax
              structures plus cost-of-living indexes.
            </p>
            <p>
              <strong className="font-semibold text-navy-900">Simplified by design.</strong> State
              models use representative brackets and deduction approximations; local/municipal income
              taxes are flagged where common but not fully computed. Results are estimates for
              educational and financial-planning purposes — they are <em>not tax, legal, or
              accounting advice</em>.
            </p>
            <p>
              <strong className="font-semibold text-navy-900">Shareable by URL.</strong> Every input
              is encoded in the page URL, so you can bookmark or send a link and the recipient sees
              exactly your scenario — with no account required.
            </p>
            <p>
              <strong className="font-semibold text-navy-900">Full transparency.</strong> Each
              calculator includes a &quot;How We Calculate This&quot; methodology section that walks
              through the exact formulas and constants used:{" "}
              <Link href="/rsu-calculator#methodology" className="font-medium text-indigo underline-offset-2 hover:underline">RSU tax</Link>
              {" · "}
              <Link href="/s-corp-calculator#methodology" className="font-medium text-indigo underline-offset-2 hover:underline">1099 vs S-Corp</Link>
              {" · "}
              <Link href="/relocation-calculator#methodology" className="font-medium text-indigo underline-offset-2 hover:underline">state relocation</Link>.
            </p>
          </div>
        </Card>
      </motion.section>

      {/* Key features */}
      <motion.section {...fadeUp} transition={{ duration: 0.35, delay: 0.25, ease: [0.23, 1, 0.32, 1] }} className="mt-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <Card key={f.title} className="h-full">
              <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50">
                <f.icon className="h-5 w-5 text-indigo" aria-hidden />
              </span>
              <h2 className="text-[15px] font-semibold text-navy-900">{f.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-navy-500">{f.desc}</p>
            </Card>
          ))}
        </div>
      </motion.section>

      {/* CTA */}
      <motion.section {...fadeUp} transition={{ duration: 0.35, delay: 0.3, ease: [0.23, 1, 0.32, 1] }} className="mt-10">
        <Card className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-navy-900">Questions, feedback, or spotted an error?</h2>
            <p className="mt-1 text-sm text-navy-500">
              Tax-rate updates, feature ideas, and bug reports are always welcome.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-indigo px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-indigo-600 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo focus-visible:ring-offset-2"
          >
            Contact us <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </Card>
      </motion.section>
    </div>
  );
}
