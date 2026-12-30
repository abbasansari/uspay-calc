// 2026 US federal tax constants and state tax dataset.
// All figures are estimates for educational planning purposes.

export type FilingStatus = "single" | "married" | "hoh";

export const FILING_STATUSES: { id: FilingStatus; label: string; short: string }[] = [
  { id: "single", label: "Single", short: "Single" },
  { id: "married", label: "Married Filing Jointly", short: "Married" },
  { id: "hoh", label: "Head of Household", short: "HoH" },
];

export interface TaxBracket {
  upTo: number; // taxable income ceiling for this bracket (Infinity = top)
  rate: number;
}

// 2026 federal ordinary income brackets (inflation-adjusted estimates)
export const FEDERAL_BRACKETS: Record<FilingStatus, TaxBracket[]> = {
  single: [
    { upTo: 12400, rate: 0.1 },
    { upTo: 50400, rate: 0.12 },
    { upTo: 105700, rate: 0.22 },
    { upTo: 201775, rate: 0.24 },
    { upTo: 256225, rate: 0.32 },
    { upTo: 640600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  married: [
    { upTo: 24800, rate: 0.1 },
    { upTo: 100800, rate: 0.12 },
    { upTo: 211400, rate: 0.22 },
    { upTo: 403550, rate: 0.24 },
    { upTo: 512450, rate: 0.32 },
    { upTo: 768700, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
  hoh: [
    { upTo: 17700, rate: 0.1 },
    { upTo: 67450, rate: 0.12 },
    { upTo: 105700, rate: 0.22 },
    { upTo: 201775, rate: 0.24 },
    { upTo: 256225, rate: 0.32 },
    { upTo: 640600, rate: 0.35 },
    { upTo: Infinity, rate: 0.37 },
  ],
};

export const STANDARD_DEDUCTION_2026: Record<FilingStatus, number> = {
  single: 16100,
  married: 32200,
  hoh: 24150,
};

// FICA constants (2026 estimates)
export const SS_WAGE_BASE_2026 = 176100; // Social Security taxable wage cap
export const SS_RATE = 0.062;
export const MEDICARE_RATE = 0.0145;
export const ADDL_MEDICARE_RATE = 0.009;
export const ADDL_MEDICARE_THRESHOLD: Record<FilingStatus, number> = {
  single: 200000,
  married: 250000,
  hoh: 200000,
};

// Self-employment tax constants
export const SE_RATE_COMBINED = 0.153; // 12.4% SS + 2.9% Medicare
export const SE_NET_FACTOR = 0.9235; // 92.35% of SE income is taxable for SE tax

// AMT constants (2026 estimates)
export const AMT_EXEMPTION: Record<FilingStatus, number> = {
  single: 89000,
  married: 137000,
  hoh: 89000,
};
export const AMT_RATE_LOW = 0.26; // AMTI over exemption up to ~$239k
export const AMT_RATE_HIGH = 0.28;
export const AMT_PHASEOUT_START: Record<FilingStatus, number> = {
  single: 625350,
  married: 1250700,
  hoh: 625350,
};
export const AMT_PHASEOUT_RATE = 0.25;
export const AMT_KNEE_SINGLE = 239100;
export const AMT_KNEE_MARRIED = 478200;

// Supplemental withholding rates
export const SUPPLEMENTAL_RATE_LOW = 0.22;
export const SUPPLEMENTAL_RATE_HIGH = 0.37;

// Employer-side payroll taxes (employer share only, for S-Corp modeling)
export const EMPLOYER_PAYROLL_RATE = 0.0765; // SS 6.2% + Medicare 1.45%

export type StateTaxKind = "none" | "flat" | "brackets" | "progressive";

export interface StateInfo {
  code: string;
  name: string;
  kind: StateTaxKind;
  // flat: single rate. brackets: progressive brackets on taxable income.
  flatRate?: number;
  brackets?: TaxBracket[];
  // cost of living index, US average = 100 (higher = more expensive)
  colIndex: number;
  // whether the state taxes Social Security / has notable local income tax
  localTaxNote?: string;
}

const b = (upTo: number, rate: number): TaxBracket => ({ upTo, rate });

export const STATES: StateInfo[] = [
  { code: "AL", name: "Alabama", kind: "brackets", colIndex: 86, brackets: [b(500, .02), b(3000, .04), b(6000, .06), b(Infinity, .06)] },
  { code: "AK", name: "Alaska", kind: "none", colIndex: 103, localTaxNote: "No state income tax; some boroughs levy property taxes only." },
  { code: "AZ", name: "Arizona", kind: "flat", flatRate: 0.025, colIndex: 99 },
  { code: "AR", name: "Arkansas", kind: "brackets", colIndex: 82, brackets: [b(4500, .02), b(9200, .04), b(13700, .06), b(22000, .073), b(Infinity, .077)] },
  { code: "CA", name: "California", kind: "brackets", colIndex: 137, brackets: [b(11079, .01), b(26264, .02), b(41452, .04), b(57542, .06), b(72724, .08), b(371479, .093), b(445771, .103), b(721314, .113), b(Infinity, .123)] },
  { code: "CO", name: "Colorado", kind: "flat", flatRate: 0.044, colIndex: 103 },
  { code: "CT", name: "Connecticut", kind: "brackets", colIndex: 108, brackets: [b(10000, .02), b(50000, .045), b(100000, .055), b(200000, .06), b(250000, .065), b(500000, .069), b(1000000, .0699), b(Infinity, .0699)] },
  { code: "DE", name: "Delaware", kind: "brackets", colIndex: 103, brackets: [b(2000, .022), b(5000, .039), b(10000, .048), b(20000, .052), b(25000, .0555), b(60000, .066), b(Infinity, .066)] },
  { code: "DC", name: "District of Columbia", kind: "brackets", colIndex: 115, brackets: [b(10000, .04), b(40000, .06), b(60000, .065), b(250000, .085), b(500000, .0925), b(1000000, .0975), b(Infinity, .1075)] },
  { code: "FL", name: "Florida", kind: "none", colIndex: 97, localTaxNote: "No state income tax; some municipalities levy local sales/use taxes." },
  { code: "GA", name: "Georgia", kind: "progressive", colIndex: 93, brackets: [b(750, 0), b(2250, .01), b(3750, .02), b(5250, .03), b(7000, .04), b(Infinity, .0539)] },
  { code: "HI", name: "Hawaii", kind: "brackets", colIndex: 142, brackets: [b(9600, .014), b(14400, .032), b(19200, .055), b(24000, .064), b(36000, .068), b(48000, .072), b(125000, .076), b(175000, .079), b(225000, .0825), b(Infinity, .11)] },
  { code: "ID", name: "Idaho", kind: "flat", flatRate: 0.058, colIndex: 94 },
  { code: "IL", name: "Illinois", kind: "flat", flatRate: 0.0495, colIndex: 92, localTaxNote: "Chicago levies an additional ~4.5% flat tax on wages above $20k." },
  { code: "IN", name: "Indiana", kind: "flat", flatRate: 0.0305, colIndex: 90 },
  { code: "IA", name: "Iowa", kind: "flat", flatRate: 0.038, colIndex: 91 },
  { code: "KS", name: "Kansas", kind: "brackets", colIndex: 88, brackets: [b(15000, .052), b(30000, .058), b(Infinity, .062)] },
  { code: "KY", name: "Kentucky", kind: "flat", flatRate: 0.04, colIndex: 85, localTaxNote: "Many cities levy 1–3.5% local occupational taxes on top." },
  { code: "LA", name: "Louisiana", kind: "flat", flatRate: 0.03, colIndex: 91, localTaxNote: "Orleans Parish and other parishes levy local income taxes." },
  { code: "ME", name: "Maine", kind: "brackets", colIndex: 101, brackets: [b(24000, .058), b(58000, .0675), b(Infinity, .0715)] },
  { code: "MD", name: "Maryland", kind: "brackets", colIndex: 113, brackets: [b(1000, .02), b(2000, .03), b(3000, .04), b(100000, .0475), b(125000, .05), b(150000, .0525), b(250000, .055), b(500000, .0575), b(1000000, .0625), b(1250000, .065), b(Infinity, .0675)], localTaxNote: "Counties levy an additional 2.25–3.3% local income tax not included here." },
  { code: "MA", name: "Massachusetts", kind: "flat", flatRate: 0.05, colIndex: 122, localTaxNote: "Most municipalities add ~0.75% local income tax (not included)." },
  { code: "MI", name: "Michigan", kind: "flat", flatRate: 0.0425, colIndex: 90 },
  { code: "MN", name: "Minnesota", kind: "brackets", colIndex: 95, brackets: [b(30870, .0535), b(99230, .068), b(183340, .0785), b(Infinity, .0985)] },
  { code: "MS", name: "Mississippi", kind: "brackets", colIndex: 85, brackets: [b(10000, .0), b(30000, .04), b(40000, .045), b(60000, .05), b(Infinity, .05)] },
  { code: "MO", name: "Missouri", kind: "brackets", colIndex: 89, brackets: [b(1242, .015), b(2484, .02), b(3726, .025), b(4969, .03), b(6211, .035), b(7453, .04), b(8696, .045), b(9938, .05), b(11841, .055), b(Infinity, .048)] },
  { code: "MT", name: "Montana", kind: "brackets", colIndex: 99, brackets: [b(21000, .047), b(32000, .051), b(Infinity, .059)] },
  { code: "NE", name: "Nebraska", kind: "brackets", colIndex: 90, brackets: [b(3730, .0246), b(22490, .0351), b(37730, .0501), b(Infinity, .0584)] },
  { code: "NV", name: "Nevada", kind: "none", colIndex: 98, localTaxNote: "No state income tax; gross receipts tax may indirectly raise prices." },
  { code: "NH", name: "New Hampshire", kind: "none", colIndex: 108, localTaxNote: "No wage income tax; interest & dividends taxed at 4% (excluded here)." },
  { code: "NJ", name: "New Jersey", kind: "brackets", colIndex: 112, brackets: [b(20000, .014), b(35000, .0175), b(40000, .035), b(75000, .05525), b(500000, .0637), b(1000000, .0897), b(Infinity, .1075)] },
  { code: "NM", name: "New Mexico", kind: "brackets", colIndex: 89, brackets: [b(5500, .015), b(11000, .032), b(16000, .043), b(21000, .047), b(32000, .049), b(56000, .059), b(Infinity, .059)] },
  { code: "NY", name: "New York", kind: "brackets", colIndex: 118, brackets: [b(8500, .04), b(11700, .045), b(13900, .0525), b(80650, .055), b(215400, .06), b(1077550, .0685), b(5000000, .0965), b(25000000, .103), b(Infinity, .109)] },
  { code: "NC", name: "North Carolina", kind: "flat", flatRate: 0.0349, colIndex: 93 },
  { code: "ND", name: "North Dakota", kind: "flat", flatRate: 0.0195, colIndex: 89 },
  { code: "OH", name: "Ohio", kind: "brackets", colIndex: 88, brackets: [b(26050, .0), b(100000, .0275), b(115300, .0325), b(231350, .0365), b(403100, .0399), b(Infinity, .0435)] },
  { code: "OK", name: "Oklahoma", kind: "brackets", colIndex: 85, brackets: [b(1000, .0025), b(2500, .0075), b(3750, .0175), b(4900, .0275), b(7200, .0375), b(9200, .0475), b(Infinity, .0475)] },
  { code: "OR", name: "Oregon", kind: "brackets", colIndex: 113, brackets: [b(4350, .0475), b(10875, .0675), b(125000, .0875), b(Infinity, .099)] },
  { code: "PA", name: "Pennsylvania", kind: "flat", flatRate: 0.0307, colIndex: 103, localTaxNote: "Most municipalities levy 1–3.88% local EIT not included here." },
  { code: "RI", name: "Rhode Island", kind: "brackets", colIndex: 107, brackets: [b(83300, .0375), b(166700, .0475), b(333350, .0599), b(Infinity, .0599)] },
  { code: "SC", name: "South Carolina", kind: "brackets", colIndex: 90, brackets: [b(3170, .0), b(6340, .03), b(9520, .06), b(Infinity, .064)] },
  { code: "SD", name: "South Dakota", kind: "none", colIndex: 91, localTaxNote: "No state income tax." },
  { code: "TN", name: "Tennessee", kind: "none", colIndex: 87, localTaxNote: "No wage income tax (Hall tax on interest/dividends was fully repealed in 2021)." },
  { code: "TX", name: "Texas", kind: "none", colIndex: 92, localTaxNote: "No state income tax; high property taxes instead." },
  { code: "UT", name: "Utah", kind: "flat", flatRate: 0.0455, colIndex: 97 },
  { code: "VT", name: "Vermont", kind: "brackets", colIndex: 107, brackets: [b(48200, .0335), b(110450, .066), b(229550, .076), b(Infinity, .0875)] },
  { code: "VA", name: "Virginia", kind: "brackets", colIndex: 106, brackets: [b(3000, .02), b(5000, .03), b(17000, .05), b(Infinity, .0575)] },
  { code: "WA", name: "Washington", kind: "none", colIndex: 120, localTaxNote: "No wage income tax; 7% long-term capital gains tax excluded here." },
  { code: "WV", name: "West Virginia", kind: "brackets", colIndex: 85, brackets: [b(10000, .0222), b(25000, .0296), b(40000, .0333), b(60000, .0444), b(Infinity, .0482)] },
  { code: "WI", name: "Wisconsin", kind: "brackets", colIndex: 94, brackets: [b(14220, .0354), b(28440, .0465), b(42660, .053), b(Infinity, .0765)] },
  { code: "WY", name: "Wyoming", kind: "none", colIndex: 91, localTaxNote: "No state income tax." },
];

export const stateByCode = (code: string): StateInfo =>
  STATES.find((s) => s.code === code) ?? STATES[0];

export const STATE_CODES = STATES.map((s) => s.code);
