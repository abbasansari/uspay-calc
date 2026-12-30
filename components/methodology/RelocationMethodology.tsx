import MethodologyAccordion from "@/components/ui/MethodologyAccordion";
import { fmtUSD } from "@/lib/taxEngine";
import { STANDARD_DEDUCTION_2026, STATE_CODES } from "@/data/taxData2026";
import { AssumptionsBox, Formula, SourcesNote } from "./shared";

export default function RelocationMethodology() {
  return (
    <MethodologyAccordion
      title="How We Calculate This"
      period="2026 Methodology — State Relocation"
      items={[
        {
          id: "side-by-side",
          title: "1 · Side-by-side tax computation",
          children: (
            <>
              <p>
                Your gross income and filing status are run through the <em>identical</em> federal
                calculation for both states: 2026 brackets applied to income minus the standard
                deduction (
                <span className="tnum font-medium">{fmtUSD(STANDARD_DEDUCTION_2026.single)}</span>{" "}
                single / <span className="tnum font-medium">{fmtUSD(STANDARD_DEDUCTION_2026.married)}</span>{" "}
                married / <span className="tnum font-medium">{fmtUSD(STANDARD_DEDUCTION_2026.hoh)}</span>{" "}
                HoH). FICA is identical on both sides since wages don&apos;t change — only the state
                tax differs.
              </p>
              <Formula>
                Net(state) = Gross − Federal tax − FICA − State tax(state)
              </Formula>
              <p>
                The <span className="tnum font-medium">Take-Home Delta</span> is simply{" "}
                <span className="tnum font-mono text-[13px]">Net(to) − Net(from)</span>.
              </p>
            </>
          ),
        },
        {
          id: "state-model",
          title: "2 · State tax model",
          children: (
            <>
              <p>
                All {STATE_CODES.length} states + DC are modeled three ways: <strong className="font-semibold text-navy-900">no income tax</strong> (e.g., TX, FL, WA wages),{" "}
                <strong className="font-semibold text-navy-900">flat rate</strong> (e.g., IL, PA, NC), or{" "}
                <strong className="font-semibold text-navy-900">progressive brackets</strong> (e.g.,
                CA, NY, NJ). State taxable income is approximated as gross income minus a deduction
                equal to 50% of the federal standard deduction — a simplification that keeps
                estimates comparable across states with different deduction rules.
              </p>
              <p>
                Local/municipal income taxes (NYC, Philadelphia, Ohio cities, Colorado cities, etc.)
                are noted per state where common but are <em>not</em> included in the totals — your
                real bill may be higher in those jurisdictions.
              </p>
            </>
          ),
        },
        {
          id: "col-purchasing-power",
          title: "3 · Cost of living & purchasing power",
          children: (
            <>
              <p>
                Each state carries a cost-of-living index where the US average = 100 (CA ≈ 137, TX ≈
                92). Nominal net pay is deflated to a real, comparable figure:
              </p>
              <Formula>
                Real value = Net take-home ÷ (COL index ÷ 100){"\n"}
                Est. rent/mo = $1,600 × (COL index ÷ 100)
              </Formula>
              <p>
                The optional rent override replaces the COL-based estimate for your destination, and
                the origin estimate scales proportionally so the comparison stays consistent. The{" "}
                <span className="tnum font-medium">Cost-Adjusted Value</span> (purchasing power
                delta) shows whether the move actually buys more — a $10k nominal raise can be a real
                pay cut in a COL-140 state.
              </p>
            </>
          ),
        },
        {
          id: "assumptions",
          title: "4 · Assumptions, sources & disclaimer",
          children: (
            <>
              <AssumptionsBox>
                <>
                  Uses 2026 federal brackets, standard deductions, and FICA constants — published
                  inflation-adjusted estimates, not final IRS figures.
                </>
                <>
                  Standard deduction assumed; itemized deductions, tax credits, HSA/401(k)
                  contributions, and AMT are excluded.
                </>
                <>
                  State taxes are approximations (50% of federal standard deduction as the state
                  allowance); local income taxes are flagged but not computed.
                </>
                <>
                  COL index and rent estimates are directional planning figures, not quotes — housing,
                  taxes, insurance, and salaries vary widely within states.
                </>
                <SourcesNote />
              </AssumptionsBox>
              <p className="text-xs text-navy-500">
                Effective-rate detail: federal effective rate = tax ÷ gross income; state effective
                rate uses the same denominator for easy comparison. Rates shown with{" "}
                <span className="tnum">tabular-nums</span> formatting throughout.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
