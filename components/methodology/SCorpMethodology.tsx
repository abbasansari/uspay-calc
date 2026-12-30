import MethodologyAccordion from "@/components/ui/MethodologyAccordion";
import { fmtUSD, fmtPct } from "@/lib/taxEngine";
import {
  EMPLOYER_PAYROLL_RATE,
  MEDICARE_RATE,
  SE_NET_FACTOR,
  SE_RATE_COMBINED,
  SS_RATE,
  SS_WAGE_BASE_2026,
  STANDARD_DEDUCTION_2026,
} from "@/data/taxData2026";
import { AssumptionsBox, Formula, MList, SourcesNote } from "./shared";

const p = fmtPct;
const employeeFica = SS_RATE + MEDICARE_RATE; // 6.2% + 1.45%

export default function SCorpMethodology() {
  return (
    <MethodologyAccordion
      title="How We Calculate This"
      period="2026 Methodology — 1099 vs W-2 / S-Corp"
      items={[
        {
          id: "w2-baseline",
          title: "1 · The W-2 baseline",
          children: (
            <>
              <p>
                The W-2 scenario treats your full net profit as salary. The employee pays the
                employee half of FICA —{" "}
                <span className="tnum font-medium">{p(employeeFica, 2)}</span> (
                {p(SS_RATE, 1)} Social Security up to the{" "}
                <span className="tnum font-medium">{fmtUSD(SS_WAGE_BASE_2026)}</span> wage base +{" "}
                {p(MEDICARE_RATE, 2)} Medicare on all wages) — plus federal and state income tax
                computed on salary minus the{" "}
                <span className="tnum font-medium">{fmtUSD(STANDARD_DEDUCTION_2026.single)}</span>{" "}
                standard deduction (single) through the 2026 brackets.
              </p>
              <Formula>
                W-2 tax = Income tax(profit − std. deduction) + FICA(employee half)
              </Formula>
            </>
          ),
        },
        {
          id: "sole-prop",
          title: "2 · The 1099 sole proprietor",
          children: (
            <>
              <p>
                Self-employment tax replaces the employee FICA share. It applies to{" "}
                <span className="tnum font-medium">{p(SE_NET_FACTOR, 2)}</span> of net business
                profit at a combined{" "}
                <span className="tnum font-medium">{p(SE_RATE_COMBINED, 1)}</span> rate — modeled as
                12.4% Social Security (capped at the wage base) + 2.9% Medicare. Half of the SE tax
                is then deductible when computing income tax:
              </p>
              <Formula>
                SE tax = (Profit × {p(SE_NET_FACTOR, 2)}) × {p(SE_RATE_COMBINED, 1)}{"\n"}
                Income-tax base = Profit − (SE tax ÷ 2)
              </Formula>
              <p>
                Federal and state income tax are then applied to that reduced base using the same
                2026 brackets and standard deduction as the W-2 scenario.
              </p>
            </>
          ),
        },
        {
          id: "s-corp",
          title: "3 · The S-Corp split",
          children: (
            <>
              <p>
                An S-Corp is modeled as a pass-through with two income streams. Payroll taxes apply
                <em> only to the reasonable salary</em> you set — employee FICA plus the employer
                share ({p(EMPLOYER_PAYROLL_RATE, 2)}) paid by the business. The remaining profit is
                treated as distributions, which carry no payroll tax. Your estimated CPA + payroll
                admin cost is subtracted as an annual overhead.
              </p>
              <MList
                items={[
                  <>
                    Salary portion: employee + employer FICA (Social Security capped at{" "}
                    <span className="tnum font-medium">{fmtUSD(SS_WAGE_BASE_2026)}</span>).
                  </>,
                  <>
                    Distribution portion: income tax only, no FICA.
                  </>,
                  <>
                    Minus your CPA/payroll admin input — the fixed cost of compliance.
                  </>,
                ]}
              />
            </>
          ),
        },
        {
          id: "savings-formula",
          title: "4 · The savings formula",
          children: (
            <>
              <p>In plain English:</p>
              <Formula>
                Estimated S-Corp Savings = Total 1099 Tax − (Total S-Corp Tax + Annual Admin Cost)
              </Formula>
              <p>
                The calculator compares <em>net take-home</em> across all three scenarios and reports
                the S-Corp&apos;s advantage over the better of W-2 or sole prop — so a negative
                result means the S-Corp election costs more than it saves at your inputs.
              </p>
              <AssumptionsBox>
                <>
                  2026 federal brackets, standard deduction, FICA wage base, and SE tax constants are
                  inflation-adjusted estimates.
                </>
                <>
                  State income tax is approximated with a simplified deduction; pass-through
                  entity-level taxes, QBI deductions, and state franchise fees (e.g., CA $800) are
                  excluded.
                </>
                <>
                  The &quot;reasonable salary&quot; is your input — the IRS evaluates it against
                  industry compensation, and an aggressive split can be challenged.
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
