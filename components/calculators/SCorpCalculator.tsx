"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { BadgeCheck, Briefcase, UserRound } from "lucide-react";
import { FILING_STATUSES, FilingStatus, STATE_CODES, stateByCode } from "@/data/taxData2026";
import {
  calcTakeHome,
  calcSelfEmployment,
  calcSCorp,
  fmtUSD,
} from "@/lib/taxEngine";
import { enumParam, numParam, useUrlParams } from "@/lib/useUrlParams";
import { downloadPdfReport } from "@/lib/pdfReport";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import Card from "@/components/ui/Card";
import SegmentedControl from "@/components/ui/SegmentedControl";
import Slider from "@/components/ui/Slider";
import Faq from "@/components/ui/Faq";
import SCorpMethodology from "@/components/methodology/SCorpMethodology";
import AdSlot from "@/components/ui/AdSlot";
import MobileSummaryBar from "@/components/ui/MobileSummaryBar";
import { useChartColors } from "@/components/ui/useChartColors";
import CalculatorSkeleton, { ChartSkeleton } from "@/components/ui/CalculatorSkeleton";
import { MoneyInput, StateSelect, PdfDownloadButton, ShareLinkButton, CopySummaryButton } from "./shared";

// recharts is heavy — load the chart chunk on demand with a skeleton fallback.
const SCorpCompareChart = dynamic(() => import("./charts/SCorpCompareChart"), {
  ssr: false,
  loading: () => <ChartSkeleton className="h-full" />,
});

const num = (s: string | undefined, d: number) => {
  const n = Number(s);
  return Number.isFinite(n) && s !== undefined && s !== "" ? n : d;
};

const FILING_IDS = FILING_STATUSES.map((f) => f.id);

export default function SCorpCalculator() {
  const { params, setParam, mounted, shareUrl } = useUrlParams(
    {
      revenue: "150000",
      expenses: "30000",
      status: "single",
      state: "TX",
      salary: "70000",
      payroll: "2500",
    },
    {
      revenue: numParam(150000, { max: 50_000_000 }),
      expenses: numParam(30000, { max: 50_000_000 }),
      status: enumParam(FILING_IDS, "single"),
      state: enumParam(STATE_CODES, "TX"),
      salary: numParam(70000, { max: 10_000_000 }),
      payroll: numParam(2500, { max: 1_000_000 }),
    },
  );

  const revenue = num(params.revenue, 150000);
  const expenses = Math.min(num(params.expenses, 30000), revenue);
  const status = (params.status as FilingStatus) || "single";
  const state = stateByCode(params.state || "TX");
  const profit = Math.max(0, revenue - expenses);
  const salary = Math.min(num(params.salary, Math.round(profit * 0.5)), Math.max(profit, 1));
  const payrollCost = num(params.payroll, 2500);

  const result = useMemo(() => {
    const w2 = calcTakeHome(profit, status, state);
    const sole = calcSelfEmployment(revenue, expenses, status, state);
    const scorp = calcSCorp(revenue, expenses, salary, status, state, payrollCost);
    scorp.savingsVsSoleProp = scorp.netTakeHome - sole.netTakeHome;
    const bestAlt = Math.max(w2.net, sole.netTakeHome);
    const savingsVsBest = scorp.netTakeHome - bestAlt;
    return { w2, sole, scorp, savingsVsBest };
  }, [revenue, expenses, profit, status, state, salary, payrollCost]);

  const chartColors = useChartColors();
  const chartData = [
    {
      name: "Net Take-Home",
      "W-2 Employee": result.w2.net,
      "1099 Sole Prop": result.sole.netTakeHome,
      "S-Corp": result.scorp.netTakeHome,
    },
    {
      name: "Total Tax",
      "W-2 Employee": result.w2.totalTax,
      "1099 Sole Prop": result.sole.totalTax,
      "S-Corp": result.scorp.totalCost,
    },
  ];
  const downloadReport = async () => {
    const filingLabel = FILING_STATUSES.find((f) => f.id === status)?.label ?? status;
    const sc = result.scorp;
    await downloadPdfReport({
      reportTitle: "1099 vs. W-2 / S-Corp Tax Estimate Report",
      inputs: [
        { label: "Annual Gross Revenue", value: fmtUSD(revenue) },
        { label: "Deductible Business Expenses", value: fmtUSD(expenses) },
        { label: "Net Profit", value: fmtUSD(profit) },
        { label: "Filing Status", value: filingLabel },
        { label: "State", value: `${state.name} (${state.code})` },
        { label: "S-Corp Reasonable Salary", value: fmtUSD(sc.salary) },
        { label: "CPA + Payroll Admin (annual)", value: fmtUSD(payrollCost) },
      ],
      highlight: {
        label:
          result.savingsVsBest >= 0
            ? "Estimated S-Corp savings vs. best alternative"
            : "S-Corp costs more than alternatives",
        value: fmtUSD(Math.abs(result.savingsVsBest)),
        note:
          result.savingsVsBest >= 0
            ? `Extra take-home per year vs. the better of W-2 or sole prop`
            : "Consider staying a sole proprietor or W-2 employee at these inputs",
      },
      sections: [
        {
          title: "Scenario Comparison",
          head: ["Scenario", "Net Take-Home", "Total Tax"],
          rightAlign: [1, 2],
          body: [
            ["W-2 Employee", fmtUSD(result.w2.net), fmtUSD(result.w2.totalTax)],
            ["1099 Sole Proprietor", fmtUSD(result.sole.netTakeHome), fmtUSD(result.sole.totalTax)],
            ["S-Corp", fmtUSD(sc.netTakeHome), fmtUSD(sc.totalCost)],
          ],
        },
        {
          title: "S-Corp Breakdown",
          head: ["Item", "Amount"],
          rightAlign: [1],
          body: [
            ["Reasonable salary (W-2)", fmtUSD(sc.salary)],
            ["Distributions", fmtUSD(sc.distribution)],
            ["Employee FICA on salary", fmtUSD(sc.ficaEmployee.total)],
            ["Employer FICA share", fmtUSD(sc.ficaEmployer)],
            ["Federal income tax", fmtUSD(sc.federal.federalTax)],
            [`State tax — ${state.name} (${state.code})`, fmtUSD(sc.state.stateTax)],
            ["Payroll & admin costs", fmtUSD(sc.payrollCost)],
            ["Total cost", fmtUSD(sc.totalCost)],
            ["Net take-home", fmtUSD(sc.netTakeHome)],
          ],
        },
        {
          title: "Sole Proprietor Breakdown",
          head: ["Item", "Amount"],
          rightAlign: [1],
          body: [
            ["Net profit", fmtUSD(result.sole.profit)],
            ["Self-employment tax (15.3%)", fmtUSD(result.sole.seTax)],
            ["Federal income tax", fmtUSD(result.sole.federal.federalTax)],
            [`State tax — ${state.name} (${state.code})`, fmtUSD(result.sole.state.stateTax)],
            ["Total tax", fmtUSD(result.sole.totalTax)],
            ["Net take-home", fmtUSD(result.sole.netTakeHome)],
          ],
        },
      ],
      filename: "USPayCalc-SCorp-Report-2026.pdf",
    });
  };

  const buildSummary = () => {
    const label = FILING_STATUSES.find((f) => f.id === status)?.label ?? status;
    const sc = result.scorp;
    const bestAlt = Math.max(result.w2.net, result.sole.netTakeHome);
    const savingsText =
      result.savingsVsBest >= 0
        ? `+${fmtUSD(result.savingsVsBest)} estimated annual savings (net of admin costs)`
        : `−${fmtUSD(Math.abs(result.savingsVsBest))} — S-Corp costs more than the best alternative`;
    return [
      "USPayCalc — 1099 vs W-2 / S-Corp Estimate (2026)",
      `Gross revenue ${fmtUSD(revenue)} − expenses ${fmtUSD(expenses)} = net profit ${fmtUSD(profit)}`,
      `Profile: ${label} · ${state.name} (${state.code})`,
      `S-Corp split: reasonable salary ${fmtUSD(sc.salary)} + distributions ${fmtUSD(sc.distribution)} · payroll/admin ${fmtUSD(payrollCost)}`,
      `Net take-home — S-Corp ${fmtUSD(sc.netTakeHome)} vs best alternative ${fmtUSD(bestAlt)}`,
      savingsText,
      `Share: ${shareUrl}`,
    ].join("\n");
  };

  if (!mounted) return <CalculatorSkeleton variant="scorp" />;

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-32 sm:px-6 lg:pb-16">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}>
        <h1 className="text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl">
          1099 vs W-2 / S-Corp Tax Calculator
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy-500">
          Model your business income three ways: as a W-2 employee, a sole proprietor paying
          self-employment tax, or an S-Corp with a reasonable salary. See the real annual savings.
        </p>
      </motion.div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.05, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-4"
        >
          <Card title="Business Income" subtitle="Revenue and deductible expenses">
            <div className="space-y-4">
              <MoneyInput id="sc-revenue" label="Annual Gross Revenue" value={revenue} onChange={(v) => setParam("revenue", String(v))} step={5000} />
              <MoneyInput id="sc-expenses" label="Deductible Business Expenses" value={expenses} onChange={(v) => setParam("expenses", String(v))} step={1000} />
              <div className="rounded-lg bg-navy-50 px-3.5 py-2.5">
                <div className="flex justify-between text-sm">
                  <span className="text-navy-600">Net profit before comp</span>
                  <span className="tnum font-semibold text-navy-900">{fmtUSD(profit)}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Tax Profile" subtitle="Filing status, state, and S-Corp salary">
            <div className="space-y-4">
              <div>
                <span className="mb-1.5 block text-sm font-medium text-navy-700">Filing Status</span>
                <SegmentedControl
                  ariaLabel="sc-filing"
                  options={FILING_STATUSES.map((f) => ({ id: f.id, label: f.short }))}
                  value={status}
                  onChange={(v) => setParam("status", v)}
                />
              </div>
              <StateSelect value={params.state || "TX"} onChange={(v) => setParam("state", v)} id="sc-state" />
            </div>
          </Card>

          <Card title="S-Corp Structure" subtitle="Reasonable salary and admin costs">
            <div className="space-y-5">
              <Slider
                label="Reasonable Salary (annual W-2)"
                value={salary}
                min={Math.min(30000, Math.max(profit, 1))}
                max={Math.max(profit, 40000)}
                step={1000}
                onChange={(v) => setParam("salary", String(v))}
                formatValue={(v) => fmtUSD(v, { compact: true })}
              />
              <MoneyInput id="sc-payroll" label="CPA + Payroll Admin (annual)" value={payrollCost} onChange={(v) => setParam("payroll", String(v))} step={500} />
              <p className="text-xs leading-relaxed text-navy-500">
                The IRS requires S-Corp owners to pay themselves a "reasonable salary" subject to
                payroll taxes; remaining profit distributes tax-free from FICA.
              </p>
            </div>
          </Card>

          <AdSlot label="Advertisement — Sidebar 300×250" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.1, ease: [0.23, 1, 0.32, 1] }}
          className="space-y-4 scroll-mt-20 lg:sticky lg:top-24 lg:self-start"
          id="calc-results"
        >
          <AnimatePresence mode="wait">
            <motion.div key={`${revenue}-${expenses}-${status}-${params.state}-${salary}-${payrollCost}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15 }} className="space-y-4">
              {/* Savings hero */}
              <Card
                title="Estimated S-Corp Savings"
                subtitle="Net take-home vs. the better of W-2 or sole prop"
                right={
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {result.savingsVsBest > 0 ? (
                      <span className="flex items-center gap-1 rounded-full bg-accent-50 px-2.5 py-1 text-xs font-semibold text-accent">
                        <BadgeCheck className="h-3.5 w-3.5" aria-hidden /> Winner
                      </span>
                    ) : (
                      <span className="rounded-full bg-navy-100 px-2.5 py-1 text-xs font-semibold text-navy-600">Not best</span>
                    )}
                    <PdfDownloadButton onGenerate={downloadReport} />
                    <ShareLinkButton url={shareUrl} />
                    <CopySummaryButton getText={buildSummary} />
                  </div>
                }
              >
                <div className="flex items-end justify-between">
                  <div>
                    <AnimatedNumber
                      value={result.savingsVsBest}
                      className={`text-4xl font-semibold tracking-tight ${result.savingsVsBest >= 0 ? "text-accent" : "text-amber-700 dark:text-amber-400"}`}
                    />
                    <p className="mt-1 text-xs text-navy-500">
                      {result.savingsVsBest >= 0 ? "extra take-home per year" : "S-Corp costs more than alternatives"}
                    </p>
                  </div>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-navy-100">
                  <motion.div
                    className="h-full rounded-full bg-accent"
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, Math.max(0, (result.scorp.netTakeHome / Math.max(result.w2.gross, 1)) * 100))}%` }}
                    transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                  />
                </div>
              </Card>

              {/* Scenario cards */}
              <div className="grid gap-3 sm:grid-cols-3">
                <ScenarioCard
                  icon={<UserRound className="h-4 w-4" />}
                  title="W-2 Employee"
                  net={result.w2.net}
                  tax={result.w2.totalTax}
                  detail={`Salary ${fmtUSD(profit, { compact: true })}`}
                  highlight={false}
                />
                <ScenarioCard
                  icon={<Briefcase className="h-4 w-4" />}
                  title="1099 Sole Prop"
                  net={result.sole.netTakeHome}
                  tax={result.sole.totalTax}
                  detail={`SE tax ${fmtUSD(result.sole.seTax, { compact: true })}`}
                  highlight={false}
                />
                <ScenarioCard
                  icon={<BadgeCheck className="h-4 w-4" />}
                  title="S-Corp"
                  net={result.scorp.netTakeHome}
                  tax={result.scorp.totalCost}
                  detail={`Salary ${fmtUSD(result.scorp.salary, { compact: true })} + ${fmtUSD(profit - result.scorp.salary, { compact: true })} dist.`}
                  highlight={result.savingsVsBest > 0}
                />
              </div>

              {/* Chart */}
              <Card title="Comparison" subtitle="Net take-home vs total tax burden">
                <div className="h-64 sm:h-80">
                  <SCorpCompareChart data={chartData} colors={chartColors} />
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      <MobileSummaryBar
        label="Est. S-Corp Savings"
        value={fmtUSD(result.savingsVsBest)}
        valueClassName={result.savingsVsBest >= 0 ? "text-accent" : "text-amber-700 dark:text-amber-400"}
      />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mt-10">
        <h2 className="mb-3 text-lg font-semibold text-navy-900">Frequently asked questions</h2>
        <Faq items={SCORP_FAQS} />
      </motion.div>
      <SCorpMethodology />
      <FaqJsonLd />
    </div>
  );
}

function ScenarioCard({
  icon,
  title,
  net,
  tax,
  detail,
  highlight,
}: {
  icon: React.ReactNode;
  title: string;
  net: number;
  tax: number;
  detail: string;
  highlight: boolean;
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${highlight ? "border-accent bg-accent-50/50" : "border-hairline bg-card"}`}
    >
      <div className="flex items-center gap-2">
        <span className={highlight ? "text-accent" : "text-navy-400"}>{icon}</span>
        <span className="text-xs font-semibold text-navy-700">{title}</span>
      </div>
      <p className="mt-3 text-[11px] text-navy-400">{detail}</p>
      <AnimatedNumber value={net} className={`mt-1 block text-xl font-semibold ${highlight ? "text-accent" : "text-navy-900"}`} />
      <p className="text-[11px] text-navy-400">take-home</p>
      <div className="mt-2 flex justify-between text-[11px]">
        <span className="text-navy-400">tax paid</span>
        <AnimatedNumber value={tax} className="tnum font-medium text-navy-600" />
      </div>
    </div>
  );
}

const SCORP_FAQS = [
  {
    q: "When does an S-Corp actually save money?",
    a: "An S-Corp election typically pays off once net profit exceeds roughly $40–60k/year, because you only pay FICA (15.3%) on a reasonable salary instead of the full profit — like a sole proprietor does. Below that threshold, payroll and CPA costs can erase the benefit.",
  },
  {
    q: "What is a 'reasonable salary' for an S-Corp?",
    a: "The IRS requires S-Corp owner-employees to pay themselves a salary comparable to what they'd earn as an employee doing the same job. Courts have upheld ranges roughly 40–60% of net profit for many small businesses, but it varies by industry — when in doubt, aim for the lower end defensibly and document your reasoning.",
  },
  {
    q: "How is S-Corp income taxed differently from 1099 income?",
    a: "Both are pass-through income taxed at ordinary federal rates. The difference is payroll tax: sole proprietors pay 15.3% self-employment tax on ~92% of profit, while S-Corp owners pay FICA only on their salary; distributions avoid payroll tax entirely.",
  },
  {
    q: "What are the hidden costs of running an S-Corp?",
    a: "Expect $1,500–$5,000/year for payroll processing and a corporate tax return (Form 1120-S) prepared by a CPA, plus state franchise taxes in some states (e.g., CA $800 minimum). Factor these into the salary-vs-savings tradeoff.",
  },
];

function FaqJsonLd() {
  const json = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: SCORP_FAQS.map((f) => ({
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
