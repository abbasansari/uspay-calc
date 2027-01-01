"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Wallet } from "lucide-react";
import { fmtUSD, roundedParts } from "@/lib/taxEngine";
import { numParam, useUrlParams } from "@/lib/useUrlParams";
import { downloadPdfReport } from "@/lib/pdfReport";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import Card from "@/components/ui/Card";
import Slider from "@/components/ui/Slider";
import Faq from "@/components/ui/Faq";
import HourlyRateMethodology from "@/components/methodology/HourlyRateMethodology";
import AdSlot from "@/components/ui/AdSlot";
import MobileSummaryBar from "@/components/ui/MobileSummaryBar";
import CalculatorSkeleton from "@/components/ui/CalculatorSkeleton";
import {
  MoneyInput,
  PdfPrintButton,
  ShareLinkButton,
  CopySummaryButton,
  ResultRow,
} from "./shared";
import { HOURLY_FAQS } from "@/data/faqs";

const num = (s: string | undefined, d: number) => {
  const n = Number(s);
  return Number.isFinite(n) && s !== undefined && s !== "" ? n : d;
};

export default function HourlyRateCalculator() {
  const { params, setParam, mounted, shareUrl } = useUrlParams(
    {
      takehome: "90000",
      expenses: "12000",
      benefits: "12000",
      taxrate: "30",
      hours: "30",
      vacation: "4",
    },
    {
      takehome: numParam(90000, { max: 10_000_000 }),
      expenses: numParam(12000, { max: 5_000_000 }),
      benefits: numParam(12000, { max: 5_000_000 }),
      taxrate: numParam(30, { min: 5, max: 60 }),
      hours: numParam(30, { min: 5, max: 60 }),
      vacation: numParam(4, { min: 0, max: 16 }),
    },
  );

  const takeHome = num(params.takehome, 90000);
  const expenses = num(params.expenses, 12000);
  const benefits = num(params.benefits, 12000);
  const taxRate = Math.min(0.6, Math.max(0.05, num(params.taxrate, 30) / 100));
  const billableHrs = num(params.hours, 30);
  const vacationWeeks = num(params.vacation, 4);

  const result = useMemo(() => {
    const nonTaxCosts = takeHome + expenses + benefits;
    const requiredGross = nonTaxCosts / (1 - taxRate);
    const taxes = requiredGross - nonTaxCosts;
    const billableWeeks = Math.max(1, 52 - vacationWeeks);
    const annualHours = billableHrs * billableWeeks;
    const hourly = annualHours > 0 ? requiredGross / annualHours : 0;
    return {
      requiredGross,
      taxes,
      annualHours,
      billableWeeks,
      hourly,
      dayRate: hourly * 8,
      monthlyRetainer: requiredGross / 12,
      weeklyGross: requiredGross / 52,
    };
  }, [takeHome, expenses, benefits, taxRate, billableHrs, vacationWeeks]);

  const segments = useMemo(() => {
    const g = Math.max(result.requiredGross, 1);
    // Rounded segments sum exactly to the displayed gross total.
    const alloc = roundedParts([takeHome, expenses, benefits, result.taxes], result.requiredGross);
    return [
      { label: "Take-home pay", value: alloc[0], pct: (alloc[0] / g) * 100, cls: "bg-indigo" },
      { label: "Business expenses", value: alloc[1], pct: (alloc[1] / g) * 100, cls: "bg-navy-300" },
      { label: "Benefits / insurance", value: alloc[2], pct: (alloc[2] / g) * 100, cls: "bg-navy-400/70" },
      { label: "Estimated taxes", value: alloc[3], pct: (alloc[3] / g) * 100, cls: "bg-amber-400" },
    ];
  }, [result.requiredGross, result.taxes, takeHome, expenses, benefits]);

  const keptPct = Math.min(100, Math.max(0, (takeHome / Math.max(result.requiredGross, 1)) * 100));

  const downloadReport = async () => {
    await downloadPdfReport({
      reportTitle: "Freelance Hourly Rate Report",
      inputs: [
        { label: "Desired annual take-home", value: fmtUSD(takeHome) },
        { label: "Annual business expenses", value: fmtUSD(expenses) },
        { label: "Health insurance / benefits", value: fmtUSD(benefits) },
        { label: "Effective tax rate", value: `${Math.round(taxRate * 100)}%` },
        { label: "Billable hours / week", value: `${billableHrs} hrs` },
        { label: "Vacation / unpaid weeks", value: `${vacationWeeks} wks` },
      ],
      highlight: {
        label: "Recommended hourly rate",
        value: fmtUSD(result.hourly),
        note: `${fmtUSD(result.annualHours, { compact: true })} billable hrs/yr · ${fmtUSD(result.requiredGross)} gross revenue`,
      },
      sections: [
        {
          title: "Rate Card",
          head: ["Rate", "Amount"],
          rightAlign: [1],
          body: [
            ["Hourly rate", fmtUSD(result.hourly)],
            ["Day rate (8 hrs)", fmtUSD(result.dayRate)],
            ["Monthly retainer benchmark", fmtUSD(result.monthlyRetainer)],
            ["Minimum gross revenue / year", fmtUSD(result.requiredGross)],
          ],
        },
        {
          title: "Where the Gross Goes",
          head: ["Bucket", "Annual", "Share"],
          rightAlign: [1, 2],
          body: segments.map((s) => [s.label, fmtUSD(s.value), `${s.pct.toFixed(1)}%`]),
        },
      ],
      filename: "USPayCalc-Hourly-Rate-Report.pdf",
    });
  };

  const buildSummary = () =>
    [
      "USPayCalc — Freelance Hourly Rate Estimate",
      `Goals: take-home ${fmtUSD(takeHome)} + expenses ${fmtUSD(expenses)} + benefits ${fmtUSD(benefits)} · ${Math.round(taxRate * 100)}% tax · ${billableHrs} billable hrs/wk · ${vacationWeeks} unpaid wks`,
      `Minimum gross revenue ≈ ${fmtUSD(result.requiredGross)}/yr (${fmtUSD(result.annualHours)} billable hrs)`,
      `Rates — Hourly ${fmtUSD(result.hourly)} · Day ${fmtUSD(result.dayRate)} · Monthly retainer ${fmtUSD(result.monthlyRetainer)}`,
      `Share: ${shareUrl}`,
    ].join("\n");

  if (!mounted) return <CalculatorSkeleton variant="hourly" />;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-32 sm:px-6 lg:pb-16">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}>
        <h1 className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl">
          Freelance Hourly Rate Calculator
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy-500">
          Stop underpricing. Enter what you actually want to keep, what the business costs, and how
          many hours you can really bill — get a minimum hourly, day, and monthly retainer rate.
        </p>
      </motion.div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-4"
        >
          <p className="flex items-start gap-1.5 px-1 text-xs leading-relaxed text-navy-400">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
            100% private — runs locally in your browser. Nothing is stored.
          </p>

          <Card title="Income Goals" subtitle="What you want to keep and what it costs">
            <div className="space-y-4">
              <MoneyInput id="hr-takehome" label="Desired annual take-home pay" value={takeHome} onChange={(v) => setParam("takehome", String(v))} step={5000} />
              <MoneyInput id="hr-expenses" label="Annual business expenses" value={expenses} onChange={(v) => setParam("expenses", String(v))} step={1000} />
              <MoneyInput id="hr-benefits" label="Health insurance / benefits (annual)" value={benefits} onChange={(v) => setParam("benefits", String(v))} step={500} />
              <p className="text-xs leading-relaxed text-navy-500">
                Business expenses cover software, equipment, insurance, and professional fees.
                Self-employed health coverage is often $6k–$20k/year — don&apos;t skip it.
              </p>
            </div>
          </Card>

          <Card title="Rate Assumptions" subtitle="Taxes, billable time, and time off">
            <div className="space-y-5">
              <Slider
                label="Effective tax rate"
                value={Math.round(taxRate * 100)}
                min={5}
                max={60}
                step={1}
                onChange={(v) => setParam("taxrate", String(v))}
                formatValue={(v) => `${v}%`}
              />
              <p className="-mt-3 text-[11px] text-navy-400">
                Most freelancers land at 25–30% once self-employment tax (~15.3%) and federal/state
                income tax are combined.
              </p>
              <Slider
                label="Billable hours per week"
                value={billableHrs}
                min={5}
                max={60}
                step={1}
                onChange={(v) => setParam("hours", String(v))}
                formatValue={(v) => `${v} hrs`}
              />
              <Slider
                label="Vacation / unpaid weeks per year"
                value={vacationWeeks}
                min={0}
                max={16}
                step={1}
                onChange={(v) => setParam("vacation", String(v))}
                formatValue={(v) => `${v} wks`}
              />
            </div>
          </Card>

          <AdSlot slot="sidebar" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-4 scroll-mt-20 lg:sticky lg:top-24 lg:self-start"
          id="calc-results"
        >
          <AnimatePresence mode="wait">
            <motion.div key={`${takeHome}-${expenses}-${benefits}-${params.taxrate}-${params.hours}-${params.vacation}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="space-y-4">
              {/* Hero: hourly rate */}
              <Card
                title="Recommended Hourly Rate"
                subtitle="Minimum to hit your goals after taxes, expenses & time off"
                right={
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <PdfPrintButton onGenerate={downloadReport} />
                    <ShareLinkButton url={shareUrl} />
                    <CopySummaryButton getText={buildSummary} />
                  </div>
                }
              >
                <div className="flex items-end justify-between">
                  <div>
                    <AnimatedNumber value={result.hourly} className="text-4xl font-semibold tracking-tight text-accent" />
                    <p className="mt-1 text-xs text-navy-500">
                      per billable hour · {fmtUSD(result.annualHours)} billable hrs/year
                    </p>
                  </div>
                  <Wallet className="h-8 w-8 text-navy-200" aria-hidden />
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-navy-100">
                  <motion.div
                    className="h-full rounded-full bg-accent"
                    initial={{ width: 0 }}
                    animate={{ width: `${keptPct}%` }}
                    transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                  />
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-navy-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                    <span className="tnum font-medium text-navy-600">{keptPct.toFixed(1)}%</span> take-home
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-navy-200" aria-hidden />
                    <span className="tnum font-medium text-navy-600">{(100 - keptPct).toFixed(1)}%</span> taxes, expenses &amp; benefits
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-navy-400">
                  You keep about <span className="tnum font-medium text-navy-600">{Math.round(keptPct)}%</span> of every dollar billed —
                  the rest covers taxes, expenses, and benefits.
                </p>
              </Card>

              {/* Rate card */}
              <div className="grid gap-3 sm:grid-cols-3">
                <RateStat label="Day rate" hint="8 billable hours" value={fmtUSD(result.dayRate)} />
                <RateStat label="Monthly retainer" hint="steady monthly benchmark" value={fmtUSD(result.monthlyRetainer)} />
                <RateStat label="Min. gross revenue" hint="per year, before taxes" value={fmtUSD(result.requiredGross, { compact: true })} />
              </div>

              {/* Breakdown */}
              <Card title="Where the Gross Goes" subtitle="Share of required annual revenue">
                <div className="mb-4 flex h-3 w-full gap-1 overflow-hidden rounded-full bg-navy-100">
                  {segments.map((s) => (
                    <motion.div
                      key={s.label}
                      className={`h-full ${s.cls}`}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(0, s.pct)}%` }}
                      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                    />
                  ))}
                </div>
                <div className="divide-y divide-hairline/60">
                  {segments.map((s) => (
                    <ResultRow key={s.label} label={s.label} hint={`${s.pct.toFixed(0)}%`} value={fmtUSD(s.value)} />
                  ))}
                  <ResultRow label="Minimum gross revenue / year" value={fmtUSD(result.requiredGross)} tone="accent" />
                </div>
                <p className="mt-3 text-[11px] text-navy-400">Figures rounded to the nearest dollar.</p>
                <p className="mt-2 text-[11px] leading-relaxed text-navy-400">
                  Assumes {result.billableWeeks} billable weeks ({52} − {vacationWeeks} unpaid) at{" "}
                  {billableHrs} hrs/week ≈ {result.annualHours.toLocaleString()} hours. Raise any
                  input to see rates update instantly.
                </p>
              </Card>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      <MobileSummaryBar
        label="Recommended Hourly Rate"
        value={fmtUSD(result.hourly)}
        valueClassName="text-accent"
      />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-navy-900">Frequently asked questions</h2>
        <Faq items={HOURLY_FAQS} />
      </motion.div>
      <HourlyRateMethodology />
    </div>
  );
}

function RateStat({ label, hint, value }: { label: string; hint: string; value: string }) {
  return (
    <div className="rounded-xl border border-hairline bg-card p-4">
      <p className="text-xs font-semibold text-navy-700">{label}</p>
      <p className="tnum mt-1.5 text-xl font-semibold text-navy-900">{value}</p>
      <p className="mt-0.5 text-[11px] text-navy-400">{hint}</p>
    </div>
  );
}
