# USPayCalc

Free, instant US paycheck and tax calculators. **100% client-side** — every calculation runs in your browser via `lib/taxEngine.ts`; nothing is sent to a server, stored, or tracked. Built with **Next.js 14** (App Router), **TypeScript**, and **Tailwind CSS**, using **2026 tax estimates** (federal brackets, standard deductions, state rates, FICA, SE tax, AMT, and cost-of-living indexes in `data/taxData2026.ts`).

## Routes

| Route | Description |
|---|---|
| `/` | Home — overview of the calculator suite |
| `/rsu-calculator` | RSU & equity compensation tax estimator |
| `/s-corp-calculator` | 1099 vs. W-2 / S-Corp comparison |
| `/relocation-calculator` | State-to-state relocation / take-home comparison |
| `/about`, `/contact` | About and contact pages |

## How the calculators work

All three calculators share the same architecture:

- **Input → live result.** Every control (money inputs, sliders, segmented controls, state selects) writes into a single string-valued state object. A `useMemo`'d pure function in `lib/taxEngine.ts` recomputes the full tax model on each change; results render through `AnimatedNumber` with `tabular-nums` formatting.
- **Loading skeletons.** Until client hydration completes, each route renders a variant-matched `CalculatorSkeleton` (`components/ui/CalculatorSkeleton.tsx`), so there is no layout flash.
- **Recharts lazy-loading.** Chart components are loaded via `next/dynamic` (`ssr: false`) with a `ChartSkeleton` fallback, keeping the heavy charting chunk out of the initial bundle.
- **Mobile summary bar.** A sticky `MobileSummaryBar` shows the headline metric (tax gap / S-Corp savings / take-home delta) on small screens.
- **FAQ + JSON-LD.** Each calculator ships a curated FAQ (`components/ui/Faq.tsx`) plus a matching `FAQPage` JSON-LD script for SEO.
- **Methodology accordions.** Collapsible `#methodology` sections (`components/methodology/`) explain every assumption and cite the constants used.
- **Ad slots.** `AdSlot` renders a real ad unit only when ads are enabled and configured via env vars (see below); otherwise it returns `null` and reserves no space.
- **Dark mode.** `next-themes` powers the light/dark toggle; all colors use the navy/indigo/accent token palette in `tailwind.config.ts`.

## Feature: URL query-param state syncing (shareable links)

Implemented in `lib/useUrlParams.ts` and used by all three calculators.

### Hydration (URL → state)

- On mount, the hook reads every known param via `useSearchParams()` (each page wraps the calculator in `<Suspense>` so `next build` stays clean for static generation).
- Each param passes through a per-field **sanitizer** before touching state:
  - `numParam(fallback, { min, max })` — numeric fields are parsed, clamped to sensible bounds (e.g. salary ≤ $10M, vest ≤ $500k), and fall back to the default on missing/non-finite input.
  - `enumParam(allowed, fallback)` — `status` must be `single | married | hoh`, state codes must exist in `STATE_CODES`, `wh` must be `22` or `37`; anything else falls back.
  - `optionalNumParam(max)` — the relocation rent override stays `""` (unset) unless a positive number is supplied.
- Invalid or unknown params are ignored; the URL is then cleaned on the next sync.

### Sync (state → URL)

- Every state change schedules a **debounced (280 ms) `window.history.replaceState`**, so typing in money inputs and dragging sliders stays smooth and never floods browser history.
- Params equal to their defaults (or empty) are **omitted**, keeping links short — e.g. `?salary=200000&state=NY&status=married&vest=75000&wh=37` instead of all eight fields.
- `shareUrl` is computed from live React state (not `location.href`), so it is always current even inside the debounce window.

### Share link button

Each result card header has a compact secondary **"Share link"** button (`ShareLinkButton` in `components/calculators/shared.tsx`) next to "Download PDF" and "Copy summary". Clicking it copies the canonical share URL (`origin + path + non-default params`) to the clipboard via `navigator.clipboard.writeText` with a `document.execCommand("copy")` fallback, then shows **"Link copied!"** with a check icon for ~2 seconds.

> Note: links are self-contained — the recipient's browser hydrates the same inputs and recomputes identical results with zero server involvement. In local dev the origin is `localhost`, so links are only portable once deployed.

## Feature: Copy summary button

`CopySummaryButton` copies a plain-text summary (`getText()` built from live results) and flashes **"Copied!"** for ~2 seconds. Contents per calculator:

- **RSU** — base salary, filing status, state, vest value, withholding rate, estimated tax on the vest (fed/state/FICA split), withheld amount, under/over-withheld gap, net cash after vest, ISO AMT details when a spread exists, and the share URL.
- **S-Corp** — gross revenue, expenses, net profit, filing status, state, salary/distribution split, payroll admin cost, S-Corp vs. best-alternative net take-home, estimated annual savings net of admin costs, and the share URL.
- **Relocation** — annual income, filing status, From → To states, tax delta, estimated rent difference (flagging a custom rent override), net take-home delta, COL-adjusted purchasing-power delta, and the share URL.

## Feature: PDF report export

`lib/pdfReport.ts` generates a branded PDF (USPayCalc header, inputs table, highlight callout, breakdown sections via `jspdf-autotable`). `jspdf` is **dynamically imported on click**, so it never affects initial page load. Each calculator's "Download PDF" button shows a spinner while generating.

## Configuration

Ad slots (`components/ui/AdSlot.tsx`, config in `lib/ads.ts`) render nothing by default. To enable AdSense, set these env vars and rebuild:

```bash
NEXT_PUBLIC_ADS_ENABLED=true
NEXT_PUBLIC_ADS_CLIENT=ca-pub-XXXXXXXXXXXXXXXX   # AdSense publisher id
NEXT_PUBLIC_AD_LEADERBOARD_ID=1234567890          # home leaderboard
NEXT_PUBLIC_AD_MOBILE_BANNER_ID=1234567891        # home mobile banner
NEXT_PUBLIC_AD_SIDEBAR_ID=1234567892              # calculator sidebar 300x250
```

A slot only renders when the global flag, publisher id, and that slot's unit id are all present; if the ad network reports the slot unfilled it self-hides so no blank gaps remain.

## Calculator details

### `/rsu-calculator` — RSU & Equity Tax Calculator

| Input | Param | Default | Notes |
|---|---|---|---|
| Base salary | `salary` | $150,000 | clamped ≤ $10M |
| Filing status | `status` | single | single / married / hoh |
| State | `state` | CA | all 50 states + DC |
| Annual RSU vest | `vest` | $50,000 | slider 0–$500k |
| Supplemental withholding | `wh` | 22% | 22% or 37% segmented control |
| ISO shares / strike / FMV | `isoShares`, `isoStrike`, `isoFmv` | 0 / $10 / $50 | optional AMT analysis |

**How it works:** the vest is treated as ordinary income stacked on salary. Federal tax on the vest = `FedTax(salary + vest) − FedTax(salary)` (incremental/marginal), plus the analogous state delta and the FICA delta (SS wage base + Additional Medicare thresholds applied). The "Tax Surprise Gap" hero shows `actualTax − withheld` — positive means you owe more at filing. ISOs model the bargain element `(FMV − strike) × shares` through a simplified AMT calculation (`calcAmt`).

### `/s-corp-calculator` — 1099 vs. W-2 / S-Corp Calculator

| Input | Param | Default | Notes |
|---|---|---|---|
| Annual gross revenue | `revenue` | $150,000 | ≤ $50M |
| Deductible expenses | `expenses` | $30,000 | clamped ≤ revenue |
| Filing status | `status` | single | |
| State | `state` | TX | |
| Reasonable salary | `salary` | $70,000 | slider bounded by profit |
| CPA + payroll admin | `payroll` | $2,500 | annual overhead |

**How it works:** models three scenarios on the same profit — W-2 employee (`calcTakeHome`), 1099 sole proprietor (`calcSelfEmployment`, 15.3% SE tax on 92.35% of profit with the half-SE-tax deduction), and S-Corp (`calcSCorp`: FICA only on salary, distributions free of payroll tax, employer FICA share as a cost). The hero shows S-Corp net take-home minus the best alternative; scenario cards and a grouped Recharts bar chart compare net take-home vs. total tax.

### `/relocation-calculator` — State-to-State Relocation Calculator

| Input | Param | Default | Notes |
|---|---|---|---|
| Annual gross income | `income` | $120,000 | ≤ $10M |
| Filing status | `status` | single | |
| From state | `from` | CA | |
| To state | `to` | TX | |
| Monthly rent override | `rent` | *(unset)* | empty = COL estimate |

**How it works:** `calcRelocation` runs `calcTakeHome` in both states and diffs total tax, net pay, and purchasing power (net ÷ state cost-of-living index, US avg = 100). Rent is estimated as `BASE_RENT ($1,600) × COL/100` per state; the optional override applies to the destination and back-solves the origin estimate. The hero shows the signed net take-home delta; side-by-side state cards show tax, net, COL index, and estimated rent.

## Tech stack

- **Framework:** Next.js 14.2 (App Router), React 18, TypeScript 5
- **Styling:** Tailwind CSS 3 + PostCSS, `next-themes` dark mode
- **UI:** Recharts (lazy), Framer Motion, Lucide icons
- **Export:** jsPDF + jspdf-autotable (lazy-loaded)

```bash
npm install      # install dependencies
npm run dev      # dev server (next dev)
npm run build    # production build (next build)
npm run start    # serve production build (next start)
npm run lint     # next lint
npx tsc --noEmit # type check (no dedicated script)
```

## Project structure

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
│   ├── calculators/            # RsuCalculator, SCorpCalculator,
│   │   │                       # RelocationCalculator, shared.tsx,
│   │   │                       # charts/ (lazy Recharts)
│   ├── methodology/            # Per-calculator methodology accordions
│   ├── ui/                     # Card, Slider, SegmentedControl, Faq,
│   │                           # CalculatorSkeleton, MobileSummaryBar, …
│   └── *.tsx                   # Navbar, HomeClient, ThemeProvider, …
├── data/
│   └── taxData2026.ts          # 2026 federal brackets, deductions, FICA,
│                               # SE tax, AMT constants, 50-state + DC
│                               # rates & cost-of-living indexes
├── lib/
│   ├── taxEngine.ts            # Pure calculation engine (client-side)
│   ├── pdfReport.ts            # jsPDF report generation (lazy-loaded)
│   └── useUrlParams.ts         # URL param hydration, sanitizers,
│                               # debounced sync, shareUrl
└── public/
    └── uspaycalc-logo.svg      # Brand logo (also PWA icon source)
```

## Disclaimer

All figures produced by USPayCalc are **2026 educational and planning estimates only**. They are not tax, legal, or accounting advice and do not account for every deduction, credit, or local tax. Consult a qualified CPA or tax professional before making financial decisions.
