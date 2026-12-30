import MethodologyAccordion from "@/components/ui/MethodologyAccordion";
import { fmtUSD, fmtPct } from "@/lib/taxEngine";
import {
  ADDL_MEDICARE_RATE,
  ADDL_MEDICARE_THRESHOLD,
  FEDERAL_BRACKETS,
  MEDICARE_RATE,
  STANDARD_DEDUCTION_2026,
  SS_RATE,
  SS_WAGE_BASE_2026,
  SUPPLEMENTAL_RATE_HIGH,
  SUPPLEMENTAL_RATE_LOW,
} from "@/data/taxData2026";
import { AssumptionsBox, Formula, MList, SourcesNote } from "./shared";

const p = fmtPct;
const topRate = FEDERAL_BRACKETS.single[FEDERAL_BRACKETS.single.length - 1].rate;

export default function RsuMethodology() {
  return (
    <MethodologyAccordion
      title="How We Calculate This"
      period="2026 Methodology — RSU & Equity Compensation"
      items={[
        {
          id: "income-stacking",
          title: "1 · Income stacking & marginal brackets",
          children: (
            <>
              <p>
                An RSU vest is ordinary income that stacks on top of your base salary — it does not
                get taxed in isolation. We compute the <em>incremental</em> tax by running your salary
                and your salary + vest value through the 2026 federal brackets, then taking the
                difference. The standard deduction of{" "}
                <span className="tnum font-medium">{fmtUSD(STANDARD_DEDUCTION_2026.single)}</span>{" "}
                (single) /{" "}
                <span className="tnum font-medium">{fmtUSD(STANDARD_DEDUCTION_2026.married)}</span>{" "}
                (married) /{" "}
                <span className="tnum font-medium">{fmtUSD(STANDARD_DEDUCTION_2026.hoh)}</span>{" "}
                (HoH) is applied to the combined income.
              </p>
              <Formula>
                Federal tax on vest = FedTax(salary + vest) − FedTax(salary)
              </Formula>
              <p>
                Because brackets are progressive, every vest dollar is taxed at your{" "}
                <span className="tnum font-medium">marginal rate</span> — up to{" "}
                <span className="tnum font-medium">{p(topRate, 0)}</span> federal — not your
effective rate.
              </p>
            </>
          ),
        },
        {
          id: "withholding-gap",
          title: "2 · Supplemental withholding & the gap",
          children: (
            <>
              <p>
                Employers withhold RSU income at a <em>flat supplemental rate</em> —{" "}
                <span className="tnum font-medium">{p(SUPPLEMENTAL_RATE_LOW, 0)}</span> on vest
                value under $1M and <span className="tnum font-medium">{p(SUPPLEMENTAL_RATE_HIGH, 0)}</span>{" "}
                above it — regardless of your bracket. If your salary + vest pushes you into a
                higher marginal bracket (or a high-tax state), the real tax on the vest exceeds what
                was withheld.
              </p>
              <Formula>
                Withholding gap = Estimated tax on vest − (Vest value × withholding rate)
              </Formula>
              <p>
                A positive gap means a likely balance due at filing; a negative gap means a refund.
                State withholding uses the same flat-rate approximation.
              </p>
            </>
          ),
        },
        {
          id: "fica",
          title: "3 · FICA treatment",
          children: (
            <>
              <p>
                Vested shares count as wages for payroll taxes. We model the <em>incremental</em>
                FICA on the vest value:
              </p>
              <MList
                items={[
                  <>
                    Social Security: <span className="tnum font-medium">{p(SS_RATE, 1)}</span> on wages
                    up to the{" "}
                    <span className="tnum font-medium">{fmtUSD(SS_WAGE_BASE_2026)}</span> annual cap
                    — vests above the cap add $0 SS tax.
                  </>,
                  <>
                    Medicare: <span className="tnum font-medium">{p(MEDICARE_RATE, 2)}</span> on all wages,
                    no cap.
                  </>,
                  <>
                    Additional Medicare: <span className="tnum font-medium">{p(ADDL_MEDICARE_RATE, 1)}</span>{" "}
                    on wages above{" "}
                    <span className="tnum font-medium">{fmtUSD(ADDL_MEDICARE_THRESHOLD.single)}</span>{" "}
                    (single/HoH) or{" "}
                    <span className="tnum font-medium">{fmtUSD(ADDL_MEDICARE_THRESHOLD.married)}</span>{" "}
                    (married).
                  </>,
                ]}
              />
            </>
          ),
        },
        {
          id: "state-amt",
          title: "4 · State tax & ISO AMT exposure",
          children: (
            <>
              <p>
                <strong className="font-semibold text-navy-900">State tax.</strong> We apply your
                state&apos;s flat rate or progressive brackets (full 50-state + DC dataset) to income
                reduced by a rough state deduction approximated as 50% of the federal standard
                deduction. States with notable local income taxes are flagged with a note; municipal
                taxes are not computed.
              </p>
              <p>
                <strong className="font-semibold text-navy-900">ISO / AMT.</strong> For incentive
                stock options, the AMT preference is the bargain element:{" "}
                <span className="tnum font-mono text-[13px]">(FMV − strike) × shares</span>. We add
                that spread to AMT income, subtract the phase-out-aware exemption, and tax the
                remainder at the 26%/28% AMT rates — then compare tentative minimum tax to regular
                tax. RSU vests themselves create no AMT preference.
              </p>
              <AssumptionsBox>
                <>
                  2026 federal brackets, standard deduction, and FICA constants are inflation-adjusted
                  estimates and may differ slightly from final IRS figures.
                </>
                <>
                  State tax uses a simplified deduction approximation; it is not a substitute for your
                  state&apos;s actual rules, credits, or local taxes.
                </>
                <>
                  Excludes NIIT, QBI deductions, RSU sell-to-cover share counts, AMT credit carryforwards,
                  and state-specific equity compensation quirks (e.g., CA/NY treatment).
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
