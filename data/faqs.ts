import type { FaqEntry } from "@/lib/jsonLd";

export const RSU_FAQS: FaqEntry[] = [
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

export const SCORP_FAQS: FaqEntry[] = [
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

export const QUARTERLY_FAQS: FaqEntry[] = [
  {
    q: "How much should I set aside for quarterly taxes?",
    a: "A common rule of thumb is 25–35% of net self-employment profit for federal self-employment + income tax, plus your state's rate. This calculator computes a more precise figure using actual 2026 brackets, the 92.35% SE tax base, the 50% SE tax deduction, and your state — then divides by four.",
  },
  {
    q: "What happens if I underpay my quarterly estimated taxes?",
    a: "The IRS charges an underpayment penalty — essentially interest on the shortfall — even if you get a refund at filing. You avoid it by paying at least 90% of your current-year tax or 100% of your prior-year tax (110% if your AGI exceeded $150k), spread across the four quarterly deadlines.",
  },
  {
    q: "When are quarterly estimated tax payments due?",
    a: "For the 2026 tax year, Form 1040-ES payments are due April 15, June 15, and September 15, 2026, with the final payment due January 15, 2027. If a deadline falls on a weekend or holiday, the IRS moves it to the next business day.",
  },
  {
    q: "Does the Social Security wage base cap affect my estimate?",
    a: "Yes. Self-employment tax is 15.3% on 92.35% of profit, but the 12.4% Social Security portion only applies up to the annual wage base ($176,100 in the codebase's 2026 constants; the real cap is adjusted yearly). Above the cap, only the 2.9% Medicare portion applies — so very high earners pay a lower effective SE rate.",
  },
];

export const HOURLY_FAQS: FaqEntry[] = [
  {
    q: "What is a good effective tax rate for freelancers?",
    a: "Many sole proprietors land between 25–35% once you combine self-employment tax (~15.3% on 92% of profit) with federal and state income tax. The calculator defaults to 30% — adjust it if you know your bracket, or use last year's effective rate as a starting point.",
  },
  {
    q: "Why do freelancers charge more than their desired salary?",
    a: "Your hourly rate must cover four things at once: take-home pay, business expenses, benefits (health insurance is often $500–$1,500+/month for self-employed coverage), and taxes. On top of that, billable hours are only part of your working week — the vacation/unpaid-weeks input accounts for non-billable time.",
  },
  {
    q: "How many billable hours should I assume per week?",
    a: "Most freelancers can realistically bill 20–30 hours per week after admin, sales, and professional development. 30 is a common planning figure; drop it if you spend significant time on non-billable work.",
  },
  {
    q: "Should I charge a day rate instead of hourly?",
    a: "Day rates (roughly 8× your hourly rate) simplify quoting for clients and protect you when tasks run long. The calculator shows both — pick whichever your clients respond to better.",
  },
];

export const RELOC_FAQS: FaqEntry[] = [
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
