import MethodologyAccordion from "@/components/ui/MethodologyAccordion";
import { fmtUSD, fmtPct } from "@/lib/taxEngine";
import {
  MEDICARE_RATE,
  SE_NET_FACTOR,
  SS_RATE,
  SS_WAGE_BASE_2026,
  STANDARD_DEDUCTION_2026,
} from "@/data/taxData2026";
import { AssumptionsBox, Formula, MList, SourcesNote } from "./shared";

const p = fmtPct;

export default function QuarterlyTaxMethodology() {
  return (
    <MethodologyAccordion
      title="How We Calculate This"
      period="2026 Methodology — Quarterly Estimated Tax (Form 1040-ES)"
      items={[
        {
          id: "se-tax",
          title: "1 · Self-employment tax",
          children: (
            <>
              <p>
                Self-employment tax replaces the employee + employer halves of FICA for
                sole proprietors and 1099 contractors. It applies to{" "}
                <span className="tnum font-medium">{p(SE_NET_FACTOR, 2)}</span> of net business
                profit at a combined 15.3% — modeled as{" "}
                <span className="tnum font-medium">{p(SS_RATE, 1)}</span> Social Security (capped
                at the <span className="tnum font-medium">{fmtUSD(SS_WAGE_BASE_2026)}</span>{" "}
                wage base) +{" "}
                <span className="tnum font-medium">{p(MEDICARE_RATE, 2)}</span> Medicare on all
                SE income. Above the wage base only the Medicare portion applies.
              </p>
              <Formula>
                SE tax = min(Profit × {p(SE_NET_FACTOR, 2)}, {fmtUSD(SS_WAGE_BASE_2026)}) ×{" "}
                {p(SS_RATE, 1)} + (Profit × {p(SE_NET_FACTOR, 2)}) × {p(MEDICARE_RATE, 2)}
              </Formula>
            </>
          ),
        },
        {
          id: "income-tax",
          title: "2 · Federal & state income tax",
          children: (
            <>
              <p>
                Half of the self-employment tax is deductible, so your income-tax base is profit
                minus that deduction, plus any W-2 wages you entered. Federal tax uses the 2026
                brackets and{" "}
                <span className="tnum font-medium">
                  {fmtUSD(STANDARD_DEDUCTION_2026.single)}
                </span>{" "}
                standard deduction (single); your selected filing status adjusts both.
              </p>
              <Formula>
                Income-tax base = Profit − (SE tax ÷ 2) + W-2 income
              </Formula>
              <p>
                State tax uses the same base through each state&apos;s simplified bracket or flat
                model, with a rough half-standard-deduction allowance.
              </p>
            </>
          ),
        },
        {
          id: "quarterly",
          title: "3 · Per-quarter payment & safe harbor",
          children: (
            <>
              <p>
                The annual estimate is simply divided by four to produce the per-quarter payment.
                The IRS charges underpayment penalties if you pay less than the smaller of 90% of
                the current-year tax or 100% of the prior-year tax (110% if AGI exceeded $150k) —
                timing matters as much as the total.
              </p>
              <Formula>
                Quarterly payment = (SE tax + Federal income tax + State income tax) ÷ 4
              </Formula>
              <AssumptionsBox>
                <>
                  2026 federal brackets, standard deduction, FICA wage base, and SE tax constants
                  are inflation-adjusted estimates; the real Social Security wage base is
                  announced annually and differs year to year.
                </>
                <>
                  W-2 income is included for bracket purposes only — its own FICA withholding is
                  not modeled. QBI (Section 199A) deductions, credits, itemized deductions, and
                  local income taxes are excluded.
                </>
                <>
                  Safe-harbor percentages (90% current / 100% prior year) are the IRS general rule
                  for estimated payments.
                </>
                <SourcesNote />
              </AssumptionsBox>
            </>
          ),
        },
      ]}
    />
  );
}
