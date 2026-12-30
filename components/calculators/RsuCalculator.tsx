"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Info } from "lucide-react";
import { FILING_STATUSES, FilingStatus, STATE_CODES, stateByCode } from "@/data/taxData2026";
import {
  calcFederal,
  calcFica,
  calcState,
  calcAmt,
  fmtUSD,
  fmtPct,
} from "@/lib/taxEngine";
import { enumParam, numParam, useUrlParams } from "@/lib/useUrlParams";
import { downloadPdfReport } from "@/lib/pdfReport";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import Card from "@/components/ui/Card";
import SegmentedControl from "@/components/ui/SegmentedControl";
import Slider from "@/components/ui/Slider";
import Faq from "@/components/ui/Faq";
import RsuMethodology from "@/components/methodology/RsuMethodology";
import AdSlot from "@/components/ui/AdSlot";
import MobileSummaryBar from "@/components/ui/MobileSummaryBar";
import { useChartColors } from "@/components/ui/useChartColors";
import CalculatorSkeleton, { ChartSkeleton } from "@/components/ui/CalculatorSkeleton";
import { MoneyInput, StateSelect, ResultRow, PdfDownloadButton, ShareLinkButton, CopySummaryButton } from "./shared";

// recharts is heavy — load the chart chunk on demand with a skeleton fallback.
const RsuVestChart = dynamic(() => import("./charts/RsuVestChart"), {
  ssr: false,
  loading: () => <ChartSkeleton layout="horizontal" className="h-full" />,
});

const num = (s: string | undefined, d: number) => {
  const n = Number(s);
  return Number.isFinite(n) && s !== undefined && s !== "" ? n : d;
};

const FILING_IDS = FILING_STATUSES.map((f) => f.id);

export default function RsuCalculator() {
  const { params, setParam, mounted, shareUrl } = useUrlParams(
    {
      salary: "150000",
      status: "single",
      state: "CA",
      vest: "50000",
      wh: "22",
      isoShares: "0",
      isoStrike: "10",
      isoFmv: "50",
    },
    {
      salary: numParam(150000, { max: 10_000_000 }),
      status: enumParam(FILING_IDS, "single"),
      state: enumParam(STATE_CODES, "CA"),
      vest: numParam(50000, { max: 500_000 }),
      wh: enumParam(["22", "37"], "22"),
      isoShares: numParam(0, { max: 1_000_000 }),
      isoStrike: numParam(10, { max: 100_000 }),
      isoFmv: numParam(50, { max: 100_000 }),
    },
  );

  const salary = num(params.salary, 150000);
  const status = (params.status as FilingStatus) || "single";
  const state = stateByCode(params.state || "CA");
  const vest = num(params.vest, 50000);
  const whRate = num(params.wh, 22) / 100;
  const isoShares = num(params.isoShares, 0);
  const isoStrike = num(params.isoStrike, 10);
  const isoFmv = num(params.isoFmv, 50);

  const result = useMemo(() => {
    const withV = salary + vest;
    const fedNoVest = calcFederal(salary, status);
    const fedWith = calcFederal(withV, status);
    const fedDelta = fedWith.federalTax - fedNoVest.federalTax;

    const ficaDelta = calcFica(withV, status).total - calcFica(salary, status).total;
    const stateRes = calcState(state, withV, status);
    const stateNoVest = calcState(state, salary, status);
    const stateDelta = stateRes.stateTax - stateNoVest.stateTax;

    const actualTax = fedDelta + ficaDelta + stateDelta;
    const withheld = vest * whRate;
    const gap = actualTax - withheld; // positive = you owe more at tax time
    const netCash = vest - withheld;

    // AMT on ISO spread
    const spread = Math.max(0, isoFmv - isoStrike) * isoShares;
    const regularTaxable = Math.max(0, withV - 16100); // approx standard deduction
    const amt = calcAmt(regularTaxable, spread, status);

    return {
      fedDelta,
      ficaDelta,
      stateDelta,
      actualTax,
      withheld,
      gap,
      netCash,
      spread,
      amt,
      marginalRate: fedWith.marginalRate,
    };
  }, [salary, status, state, vest, whRate, isoShares, isoStrike, isoFmv]);

  const chartColors = useChartColors();

  const chartData = [
    { name: "Vested Value", fed: result.fedDelta, state: result.stateDelta, fica: result.ficaDelta, kept: Math.max(0, vest - result.actualTax) },
  ];

  const downloadReport = async () => {
    const filingLabel = FILING_STATUSES.find((f) => f.id === status)?.label ?? status;
    await downloadPdfReport({
      reportTitle: "RSU & Equity Tax Estimate Report",
      inputs: [
        { label: "Base Salary (annual)", value: fmtUSD(salary) },
        { label: "Filing Status", value: filingLabel },
        { label: "State", value: `${state.name} (${state.code})` },
        { label: "Annual RSU Vest Value", value: fmtUSD(vest) },
        { label: "Supplemental Withholding Rate", value: fmtPct(whRate, 0) },
        ...(result.spread > 0
          ? [
              { label: "ISO Shares Exercised", value: String(isoShares) },
              { label: "ISO Strike Price", value: fmtUSD(isoStrike) },
              { label: "ISO FMV at Exercise", value: fmtUSD(isoFmv) },
            ]
          : []),
      ],
      highlight: {
        label: result.gap > 0 ? "Estimated balance due at filing" : "Estimated refund at filing",
        value: fmtUSD(Math.abs(result.gap)),
        note:
          result.gap > 0
            ? `Under-withheld — actual tax on the vest exceeds the ${fmtPct(whRate, 0)} supplemental withholding`
            : `Over-withheld — the ${fmtPct(whRate, 0)} supplemental withholding exceeds the estimated tax`,
      },
      sections: [
        {
          title: "Tax Breakdown on Vest",
          head: ["Item", "Amount"],
          rightAlign: [1],
          body: [
            ["Annual RSU vest value", fmtUSD(vest)],
            ["Federal income tax (incremental)", fmtUSD(result.fedDelta)],
            [`State tax — ${state.name} (${state.code})`, fmtUSD(result.stateDelta)],
            ["FICA (Social Security + Medicare)", fmtUSD(result.ficaDelta)],
            ["Estimated total tax on vest", fmtUSD(result.actualTax)],
            [`Withheld at ${fmtPct(whRate, 0)} supplemental rate`, fmtUSD(result.withheld)],
            ["Net cash after vest & withholding", fmtUSD(result.netCash)],
            ["Marginal federal rate", fmtPct(result.marginalRate, 0)],
          ],
        },
        ...(result.spread > 0
          ? [
              {
                title: "ISO AMT Exposure",
                head: ["Item", "Amount"],
                rightAlign: [1],
                body: [
                  ["ISO bargain element (spread)", fmtUSD(result.spread)],
                  ["Estimated AMT owed", fmtUSD(result.amt.amtOwed)],
                ] as (string | number)[][],
              },
            ]
          : []),
      ],
      filename: "USPayCalc-RSU-Report-2026.pdf",
    });
  };

  const buildSummary = () => {
    const label = FILING_STATUSES.find((f) => f.id === status)?.label ?? status;
    const gapText =
      result.gap > 0
        ? `Under-withheld — est. ${fmtUSD(result.gap)} extra owed at filing`
        : result.gap < 0
          ? `Over-withheld — est. ${fmtUSD(-result.gap)} refund at filing`
          : "Withholding covers the estimated tax";
    const lines = [
      "USPayCalc — RSU & Equity Tax Estimate (2026)",
      `Base salary: ${fmtUSD(salary)} · ${label} · ${state.name} (${state.code})`,
      `Annual RSU vest: ${fmtUSD(vest)} · supplemental withholding ${fmtPct(whRate, 0)}`,
      `Estimated tax on vest: ${fmtUSD(result.actualTax)} (federal ${fmtUSD(result.fedDelta)} · state ${fmtUSD(result.stateDelta)} · FICA ${fmtUSD(result.ficaDelta)})`,
      `Withheld at vest: ${fmtUSD(result.withheld)} · ${gapText}`,
      `Net cash after vest & withholding: ${fmtUSD(result.netCash)}`,
    ];
    if (result.spread > 0) {
      lines.push(
        `ISO AMT: bargain element ${fmtUSD(result.spread)} · est. AMT owed ${fmtUSD(result.amt.amtOwed)}`,
      );
    }
    lines.push(`Share: ${shareUrl}`);
    return lines.join("\n");
  };

  if (!mounted) return <CalculatorSkeleton variant="rsu" />;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-32 sm:px-6 lg:pb-16">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}>
        <h1 className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl">
          RSU & Equity Compensation Tax Calculator
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy-500">
          See the real federal, state, and FICA tax on each RSU vest — and whether the 22% or 37%
          supplemental withholding covered it. Estimates only; ISOs modeled for AMT exposure.
        </p>
      </motion.div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        {/* Inputs */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-4"
        >
          <Card title="Your Compensation" subtitle="Base salary and tax profile">
            <div className="grid gap-4 sm:grid-cols-2">
              <MoneyInput id="rsu-salary" label="Base Salary (annual)" value={salary} onChange={(v) => setParam("salary", String(v))} step={5000} />
              <StateSelect value={params.state || "CA"} onChange={(v) => setParam("state", v)} id="rsu-state" />
            </div>
            <div className="mt-4">
              <span className="mb-1.5 block text-sm font-medium text-navy-700">Filing Status</span>
              <SegmentedControl
                ariaLabel="filing-status"
                options={FILING_STATUSES.map((f) => ({ id: f.id, label: f.short }))}
                value={status}
                onChange={(v) => setParam("status", v)}
              />
            </div>
          </Card>

          <Card title="RSU Vest" subtitle="Value of shares vesting this year">
            <Slider
              label="Annual RSU Vest Value"
              value={vest}
              min={0}
              max={500000}
              step={1000}
              onChange={(v) => setParam("vest", String(v))}
              formatValue={(v) => fmtUSD(v, { compact: true })}
            />
            <div className="mt-4">
              <span className="mb-1.5 block text-sm font-medium text-navy-700">Supplemental Withholding Rate</span>
              <SegmentedControl
                ariaLabel="withholding"
                options={[
                  { id: "22", label: "22% (under $1M)" },
                  { id: "37", label: "37% (over $1M)" },
                ]}
                value={params.wh || "22"}
                onChange={(v) => setParam("wh", v)}
              />
            </div>
          </Card>

          <Card title="ISO Exercise (optional)" subtitle="Incentive stock options — AMT analysis">
            <div className="grid gap-4 sm:grid-cols-3">
              <MoneyInput id="iso-shares" label="Shares Exercised" value={isoShares} onChange={(v) => setParam("isoShares", String(v))} step={10} prefix="#" />
              <MoneyInput id="iso-strike" label="Strike Price" value={isoStrike} onChange={(v) => setParam("isoStrike", String(v))} step={0.5} />
              <MoneyInput id="iso-fmv" label="FMV at Exercise" value={isoFmv} onChange={(v) => setParam("isoFmv", String(v))} step={0.5} />
            </div>
            {result.spread > 0 && (
              <p className="mt-3 rounded-lg bg-indigo-50 px-3 py-2 text-xs text-indigo-600">
                ISO bargain element (spread): <span className="tnum font-semibold">{fmtUSD(result.spread)}</span>
              </p>
            )}
          </Card>

          <AdSlot label="Advertisement — Sidebar 300×250" />
        </motion.div>

        {/* Results */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-4 scroll-mt-20 lg:sticky lg:top-24 lg:self-start"
          id="calc-results"
        >
          <AnimatePresence mode="wait">
            <motion.div key={`${salary}-${vest}-${status}-${params.state}-${params.wh}-${isoShares}-${isoStrike}-${isoFmv}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="space-y-4">
              {/* Tax surprise gap hero */}
              <Card
                title="Tax Surprise Gap"
                subtitle="Actual tax on the vest minus supplemental withholding"
                right={
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${result.gap > 0 ? "border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-300" : "border-transparent bg-accent-50 text-accent"}`}>
                      {result.gap > 0 && <AlertTriangle className="h-3.5 w-3.5" aria-hidden />}
                      {result.gap > 0 ? "Under-withheld" : "Over-withheld"}
                    </span>
                    <PdfDownloadButton onGenerate={downloadReport} />
                    <ShareLinkButton url={shareUrl} />
                    <CopySummaryButton getText={buildSummary} />
                  </div>
                }
              >
                <div className="flex items-end justify-between">
                  <div>
                    <AnimatedNumber value={Math.abs(result.gap)} className={`text-4xl font-semibold tracking-tight ${result.gap > 0 ? "text-amber-700 dark:text-amber-400" : "text-accent"}`} />
                    <p className="mt-1 text-xs text-navy-500">
                      {result.gap > 0 ? "extra owed at filing" : "refund coming at filing"}
                    </p>
                  </div>
                  <div className="text-right text-xs text-navy-500">
                    <p>Marginal rate <span className="tnum font-semibold text-navy-900">{fmtPct(result.marginalRate)}</span></p>
                  </div>
                </div>
              </Card>

              <Card title="Vest Breakdown" subtitle="Where each vest dollar goes (incremental tax)">
                <div className="h-64 sm:h-72">
                  <RsuVestChart data={chartData} colors={chartColors} />
                </div>
                <div className="mt-2 space-y-0.5 divide-y divide-hairline/60">
                  <ResultRow label="Federal income tax" value={fmtUSD(result.fedDelta)} />
                  <ResultRow label={`State tax (${state.code})`} value={fmtUSD(result.stateDelta)} />
                  <ResultRow label="FICA (SS + Medicare)" value={fmtUSD(result.ficaDelta)} />
                  <ResultRow label="Estimated tax on vest" value={<AnimatedNumber value={result.actualTax} />} tone="accent" />
                  <ResultRow label={`Withheld at ${fmtPct(whRate, 0)}`} value={<AnimatedNumber value={result.withheld} />} />
                  <ResultRow
                    label="Net cash after vest"
                    value={<AnimatedNumber value={result.netCash} />}
                    tone="positive"
                    hint={vest > 0 ? fmtPct(result.netCash / vest, 0) + " of vest" : undefined}
                  />
                </div>
              </Card>

              {result.spread > 0 && (
                <Card
                  title="ISO AMT Exposure"
                  subtitle="Alternative Minimum Tax on the bargain element"
                  right={
                    result.amt.amtOwed > 0 ? (
                      <span className="flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-100 dark:text-amber-600">
                        <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> AMT owed
                      </span>
                    ) : (
                      <span className="rounded-full bg-accent-50 px-2.5 py-1 text-xs font-semibold text-accent">No AMT</span>
                    )
                  }
                >
                  <AnimatedNumber value={result.amt.amtOwed} className="text-3xl font-semibold tracking-tight text-navy-900" />
                  <p className="mt-1 text-xs text-navy-500">Estimated AMT owed on this exercise (excess of tentative minimum tax over regular tax).</p>
                  <ul className="mt-3 space-y-1.5">
                    {result.amt.triggers.map((t, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-navy-600">
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo" aria-hidden /> {t}
                      </li>
                    ))}
                    {result.amt.triggers.length === 0 && (
                      <li className="text-xs text-navy-500">No AMT preference detected at these inputs.</li>
                    )}
                  </ul>
                </Card>
              )}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      <MobileSummaryBar
        label="Est. Tax Surprise Gap"
        value={fmtUSD(Math.abs(result.gap))}
        valueClassName={result.gap > 0 ? "text-amber-700 dark:text-amber-400" : "text-accent"}
      />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-navy-900">Frequently asked questions</h2>
        <Faq items={RSU_FAQS} />
      </motion.div>
      <RsuMethodology />
      <FaqJsonLd />
    </div>
  );
}

const RSU_FAQS = [
  {
    q: "Why is my RSU tax bill bigger than what was withheld?",
    a: "Employers withhold supplemental wages at a flat 22% (or 37% over $1M), but your actual rate depends on your total income. If your salary plus the vest pushes you into a higher bracket — or you live in a high-tax state — the real rate on the vest can exceed withholding, leaving a balance due at filing.",
  },
  {
    q: "Are RSUs taxed when they vest or when they settle?",
    a: "RSUs are taxed as ordinary income at vest/settlement when shares are delivered, based on the fair market value on that date. The spread between grant price and vest value is not separately taxed — the full vest value is ordinary income.",
  },
  {
    q: "Do RSUs trigger the Alternative Minimum Tax?",
    a: "No. RSUs create ordinary income, not AMT preference items. AMT exposure typically comes from ISO exercises (the bargain element) or large itemized deductions — not from RSU vests.",
  },
  {
    q: "Should I sell RSU shares immediately after vesting?",
    a: "Selling immediately ('sell to cover' or same-day sale) locks in the tax liability and avoids concentration risk in your employer's stock. Holding shares converts future gains into capital gains treatment, but adds market risk.",
  },
];

function FaqJsonLd() {
  const json = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: RSU_FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}
