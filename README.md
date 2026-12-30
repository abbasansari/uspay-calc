# USPayCalc

Free, instant US paycheck and tax calculators. 100% client-side — every calculation runs in your browser; nothing is sent to a server.

Built with **Next.js 14** (App Router), **TypeScript**, and **Tailwind CSS**, using **2026 tax estimates** (federal brackets, standard deductions, state rates, FICA, AMT, and more in `data/taxData2026.ts`).

## Calculators & Routes

| Route | Description |
|---|---|
| `/` | Home — overview of the calculator suite |
| `/rsu-calculator` | RSU & equity compensation — income stacking across salary + vests, the flat `22%`/`37%` supplemental withholding gap vs. actual marginal rates, FICA/Additional Medicare on vest value, ISO AMT spread estimates, and vesting schedules |
| `/s-corp-calculator` | 1099 vs. W-2 / S-Corp — self-employment tax vs. S-Corp reasonable-salary/distribution splits, payroll admin overhead, and take-home comparison |
| `/relocation-calculator` | State-to-state relocation — side-by-side federal, state, FICA, and cost-of-living comparison, with rent override for the destination |
| `/about`, `/contact` | About and contact pages |

## Key Features

- **Client-side-only math** — all tax math runs locally via `lib/taxEngine.ts`; no data leaves your browser.
- **PDF report exports** — `lib/pdfReport.ts` generates branded PDF summaries; `jspdf` + `jspdf-autotable` are dynamically imported on click, so they never bloat the initial bundle.
- **Methodology transparency** — collapsible `#methodology` accordions on each calculator explain every assumption and cite sources (`components/methodology/`, driven by `data/taxData2026.ts`).
- **Clean Fintech UI** — light/dark theme via `next-themes`, `tabular-nums` figures, animated numbers, charts (Recharts), sliders, and mobile summary bars.
- **Branded PWA assets** — `public/uspaycalc-logo.svg`, `app/manifest.ts` web app manifest, Open Graph/Twitter image routes, and app icons.

## Tech Stack & Local Development

- **Framework:** Next.js 14.2 (App Router), React 18, TypeScript 5
- **Styling:** Tailwind CSS 3 + PostCSS, `next-themes` for dark mode
- **Charts/UI libs:** Recharts, Framer Motion, Lucide icons, jsPDF

```bash
npm install      # install dependencies
npm run dev      # start dev server (next dev)
npm run build    # production build (next build)
npm run start    # serve production build (next start)
npm run lint     # next lint
```

There is no separate typecheck script — run `npx tsc --noEmit` for a type check.

## Project Structure

```
uspaycalc/
├── app/                        # Next.js App Router pages & routes
│   ├── page.tsx                # Home
│   ├── rsu-calculator/         # /rsu-calculator
│   ├── s-corp-calculator/      # /s-corp-calculator
│   ├── relocation-calculator/  # /relocation-calculator
│   ├── about/  contact/        # Info pages
│   ├── layout.tsx  globals.css manifest.ts
│   └── *-image.tsx / icons     # OG images, favicons, apple-icon
├── components/
│   ├── calculators/            # Calculator UIs (Rsu, SCorp, Relocation + charts/shared)
│   ├── methodology/            # Per-calculator methodology accordions
│   ├── ui/                     # Card, Slider, Faq, MethodologyAccordion, etc.
│   └── *.tsx                   # Navbar, HomeClient, ThemeProvider, etc.
├── data/
│   └── taxData2026.ts          # All 2026 tax constants: brackets, deductions,
│                               # state rates, AMT, FICA, COL indexes
├── lib/
│   ├── taxEngine.ts            # Pure calculation engine (client-side)
│   ├── pdfReport.ts            # jsPDF report generation (lazy-loaded)
│   └── useUrlParams.ts         # Sync calculator inputs to URL params
└── public/
    └── uspaycalc-logo.svg      # Brand logo (also used as PWA icon)
```

## Disclaimer

All figures produced by USPayCalc are **2026 educational and planning estimates only**. They are not tax advice, legal advice, or a substitute for a qualified CPA, tax professional, or financial advisor. Tax laws, rates, and thresholds change; verify figures against current IRS and state guidance before making financial decisions.
