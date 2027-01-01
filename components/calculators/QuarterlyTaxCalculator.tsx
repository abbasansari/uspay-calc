"use client";

import { useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarClock, ShieldCheck } from "lucide-react";
import { FILING_STATUSES, FilingStatus, SE_NET_FACTOR, SS_WAGE_BASE_2026, STATE_CODES, stateByCode } from "@/data/taxData2026";
import { calcFederal, calcState, fmtUSD, roundedParts } from "@/lib/taxEngine";
import { enumParam, numParam, useUrlParams } from "@/lib/useUrlParams";
import { downloadPdfReport } from "@/lib/pdfReport";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import Card from "@/components/ui/Card";
import SegmentedControl from "@/components/ui/SegmentedControl";
import Faq from "@/components/ui/Faq";
import QuarterlyTaxMethodology from "@/components/methodology/QuarterlyTaxMethodology";
import AdSlot from "@/components/ui/AdSlot";
import MobileSummaryBar from "@/components/ui/MobileSummaryBar";
import CalculatorSkeleton from "@/components/ui/CalculatorSkeleton";
import {
  MoneyInput,
  StateSelect,
  PdfPrintButton,
  ShareLinkButton,
  CopySummaryButton,
  ResultRow,
} from "./shared";
import { QUARTERLY_FAQS } from "@/data/faqs";

const FILING_IDS = FILING_STATUSES.map((f) => f.id);

const DUE_DATES = [
  { q: "Q1", label: "Apr 15", period: "Jan–Mar income" },
  { q: "Q2", label: "Jun 15", period: "Apr–May income" },
  { q: "Q3", label: "Sep 15", period: "Jun–Aug income" },
  { q: "Q4", label: "Jan 15", period: "Sep–Dec income" },
];

const num = (s: string | undefined, d: number) => {
  const n = Number(s);
  return Number.isFinite(n) && s !== undefined && s !== "" ? n : d;
};

export default function QuarterlyTaxCalculator() {
  const { params, setParam, mounted, shareUrl } = useUrlParams(
    {
      profit: "80000",
      w2: "0",
      status: "single",
      state: "TX",
    },
    {
      profit: numParam(80000, { max: 50_000_000 }),
      w2: numParam(0, { max: 50_000_000 }),
      status: enumParam(FILING_IDS, "single"),
      state: enumParam(STATE_CODES, "TX"),
    },
  );

  const profit = num(params.profit, 80000);
  const w2 = num(params.w2, 0);
  const status = (params.status as FilingStatus) || "single";
  const state = stateByCode(params.state || "TX");

  const result = useMemo(() => {
    // SE tax: 12.4% SS (capped at wage base) + 2.9% Medicare on 92.35% of profit
    const seBase = profit * SE_NET_FACTOR;
    const ssPortion = Math.min(seBase, SS_WAGE_BASE_2026) * 0.124;
    const medicarePortion = seBase * 0.029;
    const seTax = ssPortion + medicarePortion;
    // 50% of SE tax is deductible; W-2 wages stack on top for income tax
    const incomeBase = Math.max(0, profit - seTax / 2 + w2);
    const federal = calcFederal(incomeBase, status);
    const stateRes = calcState(state, incomeBase, status);
    const totalTax = seTax + federal.federalTax + stateRes.stateTax;
    // Displayed line items are rounded so they sum exactly to the displayed total.
    const parts = roundedParts([seTax, federal.federalTax, stateRes.stateTax]);
    const seSplit = roundedParts([ssPortion, medicarePortion], parts[0]);
    return { seBase, ssPortion, medicarePortion, seTax, incomeBase, federal, stateRes, totalTax, quarterly: totalTax / 4, parts, seSplit };
  }, [profit, w2, status, state]);

  const ssCapped = result.seBase > SS_WAGE_BASE_2026;
  const taxSharePct = Math.min(
    100,
    Math.max(0, result.incomeBase > 0 ? (result.totalTax / result.incomeBase) * 100 : 0),
  );

  const downloadReport = async () => {
    const filingLabel = FILING_STATUSES.find((f) => f.id === status)?.label ?? status;
    await downloadPdfReport({
      reportTitle: "Quarterly Estimated Tax Report (Form 1040-ES)",
      inputs: [
        { label: "Net self-employment income", value: fmtUSD(profit) },
        { label: "Other W-2 income", value: fmtUSD(w2) },
        { label: "Filing status", value: filingLabel },
        { label: "State", value: `${state.name} (${state.code})` },
      ],
      highlight: {
        label: "Recommended payment per quarter",
        value: fmtUSD(result.quarterly),
        note: `≈ ${fmtUSD(result.totalTax)} total estimated tax ÷ 4`,
      },
      sections: [
        {
          title: "Annual Tax Breakdown",
          head: ["Item", "Amount"],
          rightAlign: [1],
          body: [
            ["Self-employment tax (SS + Medicare)", fmtUSD(result.seTax)],
            ["Federal income tax", fmtUSD(result.federal.federalTax)],
            [`State income tax — ${state.name} (${state.code})`, fmtUSD(result.stateRes.stateTax)],
            ["Total estimated annual tax", fmtUSD(result.totalTax)],
            ["Per-quarter payment (÷ 4)", fmtUSD(result.quarterly)],
          ],
        },
        {
          title: "2026 Estimated Tax Due Dates",
          head: ["Quarter", "Due date", "Covers"],
          body: DUE_DATES.map((d) => [d.q, d.label, d.period]),
        },
      ],
      filename: "USPayCalc-Quarterly-Tax-Report.pdf",
    });
  };

  const buildSummary = () =>
    [
      "USPayCalc — Quarterly Estimated Tax Estimate",
      `Net SE income ${fmtUSD(profit)} + W-2 ${fmtUSD(w2)} · ${FILING_STATUSES.find((f) => f.id === status)?.label ?? status} · ${state.name} (${state.code})`,
      `Self-employment tax ${fmtUSD(result.seTax)} · Federal ${fmtUSD(result.federal.federalTax)} · State ${fmtUSD(result.stateRes.stateTax)}`,
      `Total annual ≈ ${fmtUSD(result.totalTax)} → pay ≈ ${fmtUSD(result.quarterly)} per quarter`,
      `Due dates: ${DUE_DATES.map((d) => `${d.q} ${d.label}`).join(", ")}`,
      `Share: ${shareUrl}`,
    ].join("\n");

  if (!mounted) return <CalculatorSkeleton variant="quarterly" />;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-32 sm:px-6 lg:pb-16">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}>
        <h1 className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl">
          Quarterly Estimated Tax Calculator
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy-500">
          Estimate your self-employment tax, federal and state income tax on 1099 / sole proprietor
          income, and see exactly how much to pay each quarter to avoid IRS underpayment penalties.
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

          <Card title="Business Income" subtitle="Net profit and other income">
            <div className="space-y-4">
              <MoneyInput id="qt-profit" label="Net self-employment income (profit)" value={profit} onChange={(v) => setParam("profit", String(v))} step={5000} />
              <MoneyInput id="qt-w2" label="Other W-2 income (optional)" value={w2} onChange={(v) => setParam("w2", String(v))} step={5000} />
              <p className="text-xs leading-relaxed text-navy-500">
                Enter your expected annual business profit (revenue minus deductible expenses).
                W-2 wages stack on top for income-tax bracket purposes but are not subject to
                self-employment tax.
              </p>
            </div>
          </Card>

          <Card title="Tax Profile" subtitle="Filing status and state">
            <div className="space-y-4">
              <div>
                <span className="mb-1.5 block text-sm font-medium text-navy-700">Filing Status</span>
                <SegmentedControl
                  ariaLabel="qt-filing"
                  options={FILING_STATUSES.map((f) => ({ id: f.id, label: f.short }))}
                  value={status}
                  onChange={(v) => setParam("status", v)}
                />
              </div>
              <StateSelect value={params.state || "TX"} onChange={(v) => setParam("state", v)} id="qt-state" />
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
            <motion.div key={`${profit}-${w2}-${status}-${params.state}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="space-y-4">
              {/* Hero: per-quarter payment */}
              <Card
                title="Estimated Quarterly Payment"
                subtitle="Form 1040-ES · set aside each quarter"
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
                    <AnimatedNumber value={result.quarterly} className="text-4xl font-semibold tracking-tight text-accent" />
                    <p className="mt-1 text-xs text-navy-500">
                      per quarter · {fmtUSD(result.totalTax)} total estimated annual tax
                    </p>
                  </div>
                  <CalendarClock className="h-8 w-8 text-navy-200" aria-hidden />
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-navy-100">
                  <motion.div
                    className="h-full rounded-full bg-accent"
                    initial={{ width: 0 }}
                    animate={{ width: `${taxSharePct}%` }}
                    transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                  />
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-navy-400">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                    <span className="tnum font-medium text-navy-600">{taxSharePct.toFixed(1)}%</span> tax
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-navy-200" aria-hidden />
                    <span className="tnum font-medium text-navy-600">{(100 - taxSharePct).toFixed(1)}%</span> kept
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-navy-400">
                  Effective tax rate on self-employment income:{" "}
                  <span className="tnum font-medium text-navy-600">
                    {profit > 0 ? `${((result.totalTax / Math.max(profit, 1)) * 100).toFixed(1)}%` : "—"}
                  </span>
                </p>
              </Card>

              {/* Breakdown */}
              <Card title="Tax Breakdown" subtitle="How the annual estimate is built">
                <div className="divide-y divide-hairline/60">
                  <ResultRow
                    label="Self-employment tax"
                    hint="15.3% on 92.35% of profit"
                    value={fmtUSD(result.parts[0])}
                  />
                  {result.ssPortion > 0 && result.medicarePortion > 0 && (
                    <div className="flex justify-between py-1 pl-3 text-[11px] text-navy-400">
                      <span>Social Security {ssCapped ? "(wage-base capped)" : ""} + Medicare</span>
                      <span className="tnum">
                        {fmtUSD(result.seSplit[0])} + {fmtUSD(result.seSplit[1])}
                      </span>
                    </div>
                  )}
                  <ResultRow label="Federal income tax" hint="after 50% SE deduction + std. deduction" value={fmtUSD(result.parts[1])} />
                  <ResultRow label={`State income tax — ${state.name}`} value={fmtUSD(result.parts[2])} />
                  <ResultRow label="Total estimated annual tax" value={fmtUSD(result.parts[0] + result.parts[1] + result.parts[2])} tone="accent" />
                  <ResultRow label="Per-quarter payment (÷ 4)" value={fmtUSD(result.quarterly)} tone="accent" />
                </div>
                <p className="mt-2.5 text-[11px] text-navy-400">Figures rounded to the nearest dollar.</p>
                <p className="mt-3 rounded-lg bg-navy-50 px-3.5 py-2.5 text-xs leading-relaxed text-navy-600 dark:bg-navy-100">
                  Safe harbor: pay at least <strong className="font-semibold">90% of this year&apos;s</strong> tax
                  or <strong className="font-semibold">100% of last year&apos;s</strong> (110% if AGI &gt; $150k)
                  to avoid underpayment penalties.
                </p>
              </Card>

              {/* Due dates */}
              <Card title="2026 Estimated Tax Due Dates" subtitle="Form 1040-ES quarterly schedule">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {DUE_DATES.map((d) => (
                    <div key={d.q} className="rounded-lg border border-hairline bg-navy-50/60 px-3 py-2.5 dark:bg-navy-100/40">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-navy-400">{d.q}</p>
                      <p className="tnum mt-0.5 text-sm font-semibold text-navy-900">{d.label}</p>
                      <p className="mt-0.5 text-[11px] text-navy-400">{d.period}</p>
                      <p className="tnum mt-1 text-xs font-medium text-accent">{fmtUSD(result.quarterly)}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      <MobileSummaryBar
        label="Per-Quarter Payment"
        value={fmtUSD(result.quarterly)}
        valueClassName="text-accent"
      />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-navy-900">Frequently asked questions</h2>
        <Faq items={QUARTERLY_FAQS} />
      </motion.div>
      <QuarterlyTaxMethodology />
    </div>
  );
}
