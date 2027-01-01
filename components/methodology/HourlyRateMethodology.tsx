import MethodologyAccordion from "@/components/ui/MethodologyAccordion";
import { AssumptionsBox, Formula, MList, SourcesNote } from "./shared";

export default function HourlyRateMethodology() {
  return (
    <MethodologyAccordion
      title="How We Calculate This"
      period="Methodology — Freelance Hourly & Day Rate"
      items={[
        {
          id: "gross-up",
          title: "1 · Grossing up for taxes, expenses & benefits",
          children: (
            <>
              <p>
                Your rate must cover four buckets at once: take-home pay, business expenses,
                benefits/insurance, and taxes. Because taxes are proportional to revenue, we
                solve backwards — dividing your non-tax costs by (1 − tax rate) gives the minimum
                gross revenue required:
              </p>
              <Formula>
                Required gross = (Take-home + Expenses + Benefits) ÷ (1 − tax rate)
              </Formula>
              <p>
                A 30% effective rate is a common self-employment planning figure: roughly 15.3%
                self-employment tax on 92% of profit plus federal/state income tax in mid
                brackets. Use last year&apos;s effective rate if you have one.
              </p>
            </>
          ),
        },
        {
          id: "billable-time",
          title: "2 · Converting revenue into an hourly rate",
          children: (
            <>
              <p>
                Not every working hour is billable — admin, sales, invoicing, and professional
                development eat into the week, and vacation/unpaid weeks remove whole weeks.
                Billable capacity is:
              </p>
              <Formula>
                Billable hours/yr = Billable hrs/wk × (52 − unpaid weeks){"\n"}
                Hourly rate = Required gross ÷ Billable hours/yr
              </Formula>
              <MList
                items={[
                  <>Day rate = hourly rate × 8 billable hours.</>,
                  <>Monthly retainer = required gross ÷ 12 — a steady benchmark many freelancers quote.</>,
                  <>Default assumptions: 30 billable hrs/wk and 4 unpaid weeks/yr.</>,
                ]}
              />
            </>
          ),
        },
        {
          id: "assumptions",
          title: "3 · Assumptions & limits",
          children: (
            <>
              <AssumptionsBox>
                <>
                  The tax rate is a single effective percentage applied to gross revenue — it does
                  not model brackets, deductions, or the SE tax wage-base cap. Enter a conservative
                  rate (30–35%) if unsure.
                </>
                <>
                  Expenses and benefits are treated as fully deductible and paid from gross before
                  take-home; in reality deductibility varies (e.g., health insurance for the
                  self-employed has special rules).
                </>
                <>
                  Billable-hours assumptions are yours to set — most freelancers realistically bill
                  20–30 hrs/wk after non-billable work.
                </>
                <SourcesNote>
                  Based on standard self-employment planning practice — the 15.3% SE tax rate and
                  92.35% SE income factor per IRS Schedule SE, and common 25–30% effective-rate
                  guidance for freelancers. Estimates are for{" "}
                  <strong className="font-semibold text-navy-700">educational and planning purposes only</strong> —
                  not formal tax, legal, or accounting advice.
                </SourcesNote>
              </AssumptionsBox>
            </>
          ),
        },
      ]}
    />
  );
}
