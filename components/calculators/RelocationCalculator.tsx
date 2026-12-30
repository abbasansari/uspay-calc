"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Home, TrendingUp, Wallet } from "lucide-react";
import { FILING_STATUSES, FilingStatus, STATE_CODES, stateByCode } from "@/data/taxData2026";
import { calcRelocation, fmtUSD, fmtPct } from "@/lib/taxEngine";
import { enumParam, numParam, optionalNumParam, useUrlParams } from "@/lib/useUrlParams";
import { downloadPdfReport } from "@/lib/pdfReport";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import Card from "@/components/ui/Card";
import SegmentedControl from "@/components/ui/SegmentedControl";
import Faq from "@/components/ui/Faq";
import RelocationMethodology from "@/components/methodology/RelocationMethodology";
import MobileSummaryBar from "@/components/ui/MobileSummaryBar";
import { useChartColors } from "@/components/ui/useChartColors";
import CalculatorSkeleton, { ChartSkeleton } from "@/components/ui/CalculatorSkeleton";
import { MoneyInput, StateSelect, PdfDownloadButton, ShareLinkButton, CopySummaryButton } from "./shared";

// recharts is heavy — load the chart chunk on demand with a skeleton fallback.
const RelocationCompareChart = dynamic(() => import("./charts/RelocationCompareChart"), {
  ssr: false,
  loading: () => <ChartSkeleton className="h-full" />,
});

const num = (s: string | undefined, d: number) => {
  const n = Number(s);
  return Number.isFinite(n) && s !== undefined && s !== "" ? n : d;
};

const BASE_RENT = 1600; // estimated national-average monthly rent

const FILING_IDS = FILING_STATUSES.map((f) => f.id);

export default function RelocationCalculator() {
  const { params, setParam, mounted, shareUrl } = useUrlParams(
    {
      income: "120000",
      status: "single",
      from: "CA",
      to: "TX",
      rent: "",
    },
    {
      income: numParam(120000, { max: 10_000_000 }),
      status: enumParam(FILING_IDS, "single"),
      from: enumParam(STATE_CODES, "CA"),
      to: enumParam(STATE_CODES, "TX"),
      rent: optionalNumParam(20_000),
    },
  );

  const income = num(params.income, 120000);
  const status = (params.status as FilingStatus) || "single";
  const fromState = stateByCode(params.from || "CA");
  const toState = stateByCode(params.to || "TX");
  const rentOverride = params.rent !== "" && params.rent !== undefined ? Number(params.rent) : null;

  const result = useMemo(
    () => calcRelocation(income, status, fromState, toState),
    [income, status, fromState, toState],
  );

  // Estimated monthly rent per state from COL index; override applies to "to".
  const rentFrom =
    rentOverride !== null
      ? rentOverride * (fromState.colIndex / toState.colIndex)
      : BASE_RENT * (fromState.colIndex / 100);
  const rentTo = rentOverride ?? BASE_RENT * (toState.colIndex / 100);
  const rentDelta = rentTo - rentFrom;

  const chartColors = useChartColors();
  const chartData = [
    { name: "Net Take-Home", [fromState.code]: result.from.net, [toState.code]: result.to.net },
    { name: "Total Tax", [fromState.code]: result.from.totalTax, [toState.code]: result.to.totalTax },
    { name: "Purchasing Power", [fromState.code]: result.from.net / (fromState.colIndex / 100), [toState.code]: result.to.net / (toState.colIndex / 100) },
  ];
  const downloadReport = async () => {
    const filingLabel = FILING_STATUSES.find((f) => f.id === status)?.label ?? status;
    const realFrom = result.from.net / (fromState.colIndex / 100);
    const realTo = result.to.net / (toState.colIndex / 100);
    const deltaSign = (n: number) => (n >= 0 ? "+" : "−") + fmtUSD(Math.abs(n));
    await downloadPdfReport({
      reportTitle: "State-to-State Relocation Tax Report",
      inputs: [
        { label: "Annual Gross Income", value: fmtUSD(income) },
        { label: "Filing Status", value: filingLabel },
        { label: "From State", value: `${fromState.name} (${fromState.code})` },
        { label: "To State", value: `${toState.name} (${toState.code})` },
        {
          label: "Monthly Rent at Destination",
          value: rentOverride !== null ? `${fmtUSD(rentOverride)} (override)` : `${fmtUSD(rentTo, { compact: true })} (COL estimate)`,
        },
      ],
      highlight: {
        label: result.netDelta >= 0 ? "Net take-home gain from moving" : "Net take-home loss from moving",
        value: deltaSign(result.netDelta),
        note: `${fmtUSD(result.from.net)} → ${fmtUSD(result.to.net)} per year (${fmtPct(Math.abs(result.netDeltaPct), 1)} of take-home)`,
      },
      sections: [
        {
          title: "Side-by-Side Comparison",
          head: ["Metric", fromState.code, toState.code],
          rightAlign: [1, 2],
          body: [
            ["Annual gross income", fmtUSD(income), fmtUSD(income)],
            ["Federal income tax", fmtUSD(result.from.federal.federalTax), fmtUSD(result.to.federal.federalTax)],
            ["FICA (SS + Medicare)", fmtUSD(result.from.fica.total), fmtUSD(result.to.fica.total)],
            ["State income tax", fmtUSD(result.from.state.stateTax), fmtUSD(result.to.state.stateTax)],
            ["Total tax", fmtUSD(result.from.totalTax), fmtUSD(result.to.totalTax)],
            ["Net take-home", fmtUSD(result.from.net), fmtUSD(result.to.net)],
            ["Cost-of-living index", String(fromState.colIndex), String(toState.colIndex)],
            ["Purchasing-power-adjusted net", fmtUSD(realFrom), fmtUSD(realTo)],
            ["Est. monthly rent", fmtUSD(rentFrom, { compact: true }), fmtUSD(rentTo, { compact: true })],
          ],
        },
        {
          title: "Move Deltas",
          head: ["Metric", "Delta"],
          rightAlign: [1],
          body: [
            ["Tax savings (positive = less tax)", deltaSign(result.taxDelta)],
            ["Net take-home change", deltaSign(result.netDelta)],
            ["Purchasing power change (COL-adjusted)", deltaSign(result.purchasingPowerDelta)],
            ["Monthly rent difference", rentDelta <= 0 ? `−${fmtUSD(Math.abs(rentDelta), { compact: true })}/mo` : `+${fmtUSD(rentDelta, { compact: true })}/mo`],
          ],
        },
      ],
      filename: "USPayCalc-Relocation-Report-2026.pdf",
    });
  };

  const buildSummary = () => {
    const label = FILING_STATUSES.find((f) => f.id === status)?.label ?? status;
    const deltaSign = (n: number) => (n >= 0 ? "+" : "−") + fmtUSD(Math.abs(n));
    const rentSign = rentDelta <= 0 ? "−" : "+";
    const rentText =
      `${fmtUSD(rentFrom, { compact: true })} → ${fmtUSD(rentTo, { compact: true })}/mo ` +
      `(${rentSign}${fmtUSD(Math.abs(rentDelta), { compact: true })}/mo)` +
      (rentOverride !== null ? " — custom rent override" : " (cost-of-living estimate)");
    return [
      "USPayCalc — State-to-State Relocation Estimate (2026)",
      `Annual income ${fmtUSD(income)} · ${label}`,
      `${fromState.name} (${fromState.code}) → ${toState.name} (${toState.code})`,
      `Tax delta: ${deltaSign(result.taxDelta)} · net take-home delta: ${deltaSign(result.netDelta)}/yr`,
      `Estimated rent: ${rentText}`,
      `Purchasing-power delta (COL-adjusted): ${deltaSign(result.purchasingPowerDelta)}`,
      `Net take-home: ${fmtUSD(result.from.net)} → ${fmtUSD(result.to.net)}/yr`,
      `Share: ${shareUrl}`,
    ].join("\n");
  };

  if (!mounted) return <CalculatorSkeleton variant="relocation" />;

  const improved = result.netDelta >= 0;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-32 sm:px-6 lg:pb-16">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}>
        <h1 className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl">
          State-to-State Relocation Calculator
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy-500">
          Compare federal + state income tax and cost of living between any two states. See your
          take-home delta and adjusted purchasing power instantly.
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
          <Card title="Income & Profile" subtitle="Salary and filing status">
            <MoneyInput id="rel-income" label="Annual Gross Income" value={income} onChange={(v) => setParam("income", String(v))} step={5000} />
            <div className="mt-4">
              <span className="mb-1.5 block text-sm font-medium text-navy-700">Filing Status</span>
              <SegmentedControl
                ariaLabel="rel-filing"
                options={FILING_STATUSES.map((f) => ({ id: f.id, label: f.short }))}
                value={status}
                onChange={(v) => setParam("status", v)}
              />
            </div>
          </Card>

          <Card title="Move" subtitle="From state to destination state">
            <div className="grid gap-4">
              <StateSelect value={params.from || "CA"} onChange={(v) => setParam("from", v)} id="rel-from" ariaLabel="From state" />
              <div className="flex items-center justify-center">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-100">
                  <ArrowRight className="h-4 w-4 text-navy-600" aria-hidden />
                </span>
              </div>
              <StateSelect value={params.to || "TX"} onChange={(v) => setParam("to", v)} id="rel-to" ariaLabel="To state" />
            </div>
          </Card>

          <Card title="Housing (optional)" subtitle="Override estimated monthly rent at destination">
            <MoneyInput
              id="rel-rent"
              label="Monthly Rent in Destination (optional)"
              value={rentOverride ?? 0}
              onChange={(v) => setParam("rent", v > 0 ? String(v) : "")}
              step={50}
            />
            <p className="mt-2 text-xs text-navy-500">
              Leave at $0 to use the cost-of-living estimate ({fmtUSD(rentTo, { compact: true })}/mo).
            </p>
          </Card>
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
            <motion.div key={`${income}-${status}-${params.from}-${params.to}-${params.rent}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="space-y-4">
              {/* Hero delta */}
              <Card
                title="Take-Home Delta"
                subtitle={`${fromState.name} → ${toState.name}`}
                right={
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${improved ? "bg-accent-50 text-accent" : "bg-amber-50 text-amber-700 dark:bg-amber-100 dark:text-amber-600"}`}>
                      {improved ? <TrendingUp className="h-3.5 w-3.5" aria-hidden /> : <Wallet className="h-3.5 w-3.5" aria-hidden />}
                      {improved ? "You keep more" : "You keep less"}
                    </span>
                    <PdfDownloadButton onGenerate={downloadReport} />
                    <ShareLinkButton url={shareUrl} />
                    <CopySummaryButton getText={buildSummary} />
                  </div>
                }
              >
                <AnimatedNumber
                  value={Math.abs(result.netDelta)}
                  className={`text-4xl font-semibold tracking-tight ${improved ? "text-accent" : "text-amber-700 dark:text-amber-400"}`}
                />
                <p className="mt-1 text-xs text-navy-500">
                  {fmtUSD(result.from.net)} → {fmtUSD(result.to.net)} net per year ({fmtPct(Math.abs(result.netDeltaPct), 1)})
                </p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-navy-50 px-3 py-2.5">
                    <p className="text-[11px] text-navy-500">Tax delta</p>
                    <AnimatedNumber value={result.taxDelta} className={`text-sm font-semibold ${result.taxDelta >= 0 ? "text-accent" : "text-amber-700 dark:text-amber-400"}`} />
                  </div>
                  <div className="rounded-lg bg-navy-50 px-3 py-2.5">
                    <p className="text-[11px] text-navy-500">Purchasing power</p>
                    <AnimatedNumber value={result.purchasingPowerDelta} className={`text-sm font-semibold ${result.purchasingPowerDelta >= 0 ? "text-accent" : "text-amber-700 dark:text-amber-400"}`} />
                  </div>
                </div>
              </Card>

              {/* Side-by-side states */}
              <Card title="Side-by-Side" subtitle="Same income, different state tax & cost of living">
                <div className="-mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-3 sm:overflow-visible sm:px-0 sm:pb-0">
                  <div className="w-[78%] shrink-0 snap-start sm:w-auto">
                    <StateSummary state={fromState} result={result.from} rent={rentFrom} accent={false} />
                  </div>
                  <div className="w-[78%] shrink-0 snap-start sm:w-auto">
                    <StateSummary state={toState} result={result.to} rent={rentTo} accent={true} />
                  </div>
                </div>
                <div className="mt-3 space-y-0.5 divide-y divide-hairline/60 border-t border-hairline/70 pt-1">
                  <div className="flex justify-between py-1.5 text-sm">
                    <span className="text-navy-600">State income tax</span>
                    <span className="tnum font-medium text-navy-900">
                      {fmtUSD(result.from.state.stateTax)} → {fmtUSD(result.to.state.stateTax)}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 text-sm">
                    <span className="text-navy-600">Est. monthly rent</span>
                    <span className="tnum font-medium text-navy-900">
                      {fmtUSD(rentFrom, { compact: true })} → {fmtUSD(rentTo, { compact: true })}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 text-sm">
                    <span className="text-navy-600">Rent difference</span>
                    <span className={`tnum font-medium ${rentDelta <= 0 ? "text-accent" : "text-amber-700 dark:text-amber-400"}`}>
                      {rentDelta <= 0 ? "−" : "+"}{fmtUSD(Math.abs(rentDelta), { compact: true })}/mo
                    </span>
                  </div>
                </div>
              </Card>

              {/* Chart */}
              <Card title="Comparison" subtitle="Nominal vs. cost-of-living-adjusted">
                <div className="h-64 sm:h-80">
                  <RelocationCompareChart
                    data={chartData}
                    fromCode={fromState.code}
                    toCode={toState.code}
                    colors={chartColors}
                  />
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      <MobileSummaryBar
        label="Net Take-Home Delta"
        value={`${improved ? "+" : "−"}${fmtUSD(Math.abs(result.netDelta))}`}
        valueClassName={improved ? "text-accent" : "text-amber-700 dark:text-amber-400"}
      />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-navy-900">Frequently asked questions</h2>
        <Faq items={RELOC_FAQS} />
      </motion.div>
      <RelocationMethodology />
      <FaqJsonLd />
    </div>
  );
}

function StateSummary({
  state,
  result,
  rent,
  accent,
}: {
  state: ReturnType<typeof stateByCode>;
  result: ReturnType<typeof calcRelocation>["from"];
  rent: number;
  accent: boolean;
}) {
  return (
    <div className={`rounded-xl border p-4 ${accent ? "border-indigo/40 bg-indigo-50/50" : "border-hairline bg-card"}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">{state.code}</p>
      <p className="text-sm font-semibold text-navy-900">{state.name}</p>
      <div className="mt-3 space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-navy-500">Total tax</span>
          <AnimatedNumber value={result.totalTax} className="tnum font-medium text-navy-900" />
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-navy-500">Net take-home</span>
          <AnimatedNumber value={result.net} className="tnum font-semibold text-navy-900" />
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-navy-500">COL index</span>
          <span className="tnum font-medium text-navy-900">{state.colIndex}</span>
        </div>
        <div className="flex justify-between text-xs">
          <span className="text-navy-500">Est. rent/mo</span>
          <span className="tnum font-medium text-navy-900">{fmtUSD(rent, { compact: true })}</span>
        </div>
      </div>
      {state.localTaxNote && (
        <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-navy-400">
          <Home className="mt-0.5 h-3 w-3 shrink-0" aria-hidden /> {state.localTaxNote}
        </p>
      )}
    </div>
  );
}

const RELOC_FAQS = [
  {
    q: "Which states have no income tax?",
    a: "Alaska, Florida, Nevada, New Hampshire (wages), South Dakota, Tennessee, Texas, Washington (wages), and Wyoming levy no state income tax on wages. Washington does tax long-term capital gains at 7%, and NH taxes interest & dividends — both excluded here.",
  },
  {
    q: "Why does my take-home sometimes rise even in a higher-tax state?",
    a: "A higher nominal salary in an expensive state can outpace the extra tax — our 'purchasing power' metric adjusts net pay by the cost-of-living index, so you see whether the raise actually buys more.",
  },
  {
    q: "Are local income taxes included?",
    a: "State brackets are included, but most local/municipal income taxes (e.g., NYC, Philadelphia, Ohio cities, Colorado cities) are not — they're noted per-state where common. Your actual bill may be higher in those jurisdictions.",
  },
  {
    q: "How is purchasing power calculated?",
    a: "Net take-home is divided by the state's cost-of-living index (US average = 100). A $100k net in a COL-80 state buys roughly 25% more than the same net in a COL-125 state.",
  },
];

function FaqJsonLd() {
  const json = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: RELOC_FAQS.map((f) => ({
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
