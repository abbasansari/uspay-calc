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
