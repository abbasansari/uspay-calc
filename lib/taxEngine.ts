import {
  FilingStatus,
  FEDERAL_BRACKETS,
  STANDARD_DEDUCTION_2026,
  SS_WAGE_BASE_2026,
  SS_RATE,
  MEDICARE_RATE,
  ADDL_MEDICARE_RATE,
  ADDL_MEDICARE_THRESHOLD,
  SE_RATE_COMBINED,
  SE_NET_FACTOR,
  AMT_EXEMPTION,
  AMT_RATE_LOW,
  AMT_RATE_HIGH,
  AMT_PHASEOUT_START,
  AMT_PHASEOUT_RATE,
  AMT_KNEE_SINGLE,
  AMT_KNEE_MARRIED,
  EMPLOYER_PAYROLL_RATE,
  StateInfo,
} from "@/data/taxData2026";

export interface BracketSlice {
  rate: number;
  amount: number; // income in this slice
  tax: number;
}

function applyBrackets(taxable: number, brackets: { upTo: number; rate: number }[]): number {
  let tax = 0;
  let prev = 0;
  for (const br of brackets) {
    if (taxable <= prev) break;
    const slice = Math.min(taxable, br.upTo) - prev;
    if (slice > 0) tax += slice * br.rate;
    prev = br.upTo;
  }
  return tax;
}

export function bracketBreakdown(
  taxable: number,
  brackets: { upTo: number; rate: number }[],
): BracketSlice[] {
  const out: BracketSlice[] = [];
  let prev = 0;
  for (const br of brackets) {
    if (taxable <= prev) break;
    const amount = Math.min(taxable, br.upTo) - prev;
    if (amount > 0) out.push({ rate: br.rate, amount, tax: amount * br.rate });
    prev = br.upTo;
  }
  return out;
}

// ---------- Federal income tax ----------

export interface FederalResult {
  grossIncome: number;
  standardDeduction: number;
  taxableIncome: number;
  federalTax: number;
  breakdown: BracketSlice[];
  effectiveRate: number; // on gross
  marginalRate: number;
}

export function calcFederal(income: number, status: FilingStatus): FederalResult {
  const standardDeduction = STANDARD_DEDUCTION_2026[status];
  const taxable = Math.max(0, income - standardDeduction);
  const brackets = FEDERAL_BRACKETS[status];
  const federalTax = applyBrackets(taxable, brackets);
  const breakdown = bracketBreakdown(taxable, brackets);
  const marginalRate =
    breakdown.length === 0 ? 0 : breakdown[breakdown.length - 1].rate;
  return {
    grossIncome: income,
    standardDeduction,
    taxableIncome: taxable,
    federalTax,
    breakdown,
    effectiveRate: income > 0 ? federalTax / income : 0,
    marginalRate,
  };
}

// ---------- FICA (employee side) ----------

export interface FicaResult {
  socialSecurity: number;
  medicare: number;
  additionalMedicare: number;
  total: number;
}

export function calcFica(wageIncome: number, status: FilingStatus): FicaResult {
  const ss = Math.min(wageIncome, SS_WAGE_BASE_2026) * SS_RATE;
  const medicare = wageIncome * MEDICARE_RATE;
  const addlMedicare =
    Math.max(0, wageIncome - ADDL_MEDICARE_THRESHOLD[status]) * ADDL_MEDICARE_RATE;
  return {
    socialSecurity: ss,
    medicare,
    additionalMedicare: addlMedicare,
    total: ss + medicare + addlMedicare,
  };
}

// ---------- State income tax ----------

export interface StateResult {
  stateCode: string;
  stateTax: number;
  effectiveRate: number;
  breakdown: BracketSlice[];
}

// Simplified: state taxable income = federal taxable income * 0.9 allowance
// (many states have their own deductions; we approximate with a 10% allowance).
export function calcState(state: StateInfo, income: number, status: FilingStatus): StateResult {
  const allowance = STANDARD_DEDUCTION_2026[status] * 0.5; // rough state deduction
  const taxable = Math.max(0, income - allowance);
  let tax = 0;
  let breakdown: BracketSlice[] = [];

  if (state.kind === "none") {
    return { stateCode: state.code, stateTax: 0, effectiveRate: 0, breakdown };
  } else if (state.kind === "flat") {
    tax = taxable * (state.flatRate ?? 0);
  } else {
    const brackets = state.brackets ?? [];
    tax = applyBrackets(taxable, brackets);
    breakdown = bracketBreakdown(taxable, brackets);
  }
  return {
    stateCode: state.code,
    stateTax: tax,
    effectiveRate: income > 0 ? tax / income : 0,
    breakdown,
  };
}

// ---------- Combined W-2 employee take-home ----------

export interface TakeHomeResult {
  gross: number;
  federal: FederalResult;
  fica: FicaResult;
  state: StateResult;
  totalTax: number;
  net: number;
  takeHomeRate: number;
}

export function calcTakeHome(gross: number, status: FilingStatus, state: StateInfo): TakeHomeResult {
  const federal = calcFederal(gross, status);
  const fica = calcFica(gross, status);
  const stateRes = calcState(state, gross, status);
  const totalTax = federal.federalTax + fica.total + stateRes.stateTax;
  return {
    gross,
    federal,
    fica,
    state: stateRes,
    totalTax,
    net: gross - totalTax,
    takeHomeRate: gross > 0 ? (gross - totalTax) / gross : 0,
  };
}

// ---------- AMT estimation ----------

export interface AmtResult {
  amtExemption: number;
  amtIncome: number; // simplified AMTI
  tentativeMinimumTax: number;
  regularTax: number;
  amtOwed: number;
  triggers: string[];
}

// AMT exemption phases out 25 cents per dollar over the phaseout start.
function amtExemptionFor(status: FilingStatus, amtIncome: number): number {
  const base = AMT_EXEMPTION[status];
  const excess = Math.max(0, amtIncome - AMT_PHASEOUT_START[status]);
  return Math.max(0, base - excess * AMT_PHASEOUT_RATE);
}

// Simplified AMT: ISO bargain element + other income. AMTI ≈ regular taxable
// income + ISO spread (AMT adjustments), taxed at 26%/28% after exemption.
export function calcAmt(
  regularTaxableIncome: number,
  isoSpread: number,
  status: FilingStatus,
): AmtResult {
  const amtIncome = Math.max(0, regularTaxableIncome + isoSpread);
  const exemption = amtExemptionFor(status, amtIncome);
  const amtBase = Math.max(0, amtIncome - exemption);
  const knee = status === "married" ? AMT_KNEE_MARRIED : AMT_KNEE_SINGLE;
  const tentative =
    amtBase <= knee
      ? amtBase * AMT_RATE_LOW
      : knee * AMT_RATE_LOW + (amtBase - knee) * AMT_RATE_HIGH;
  const regularTax = applyBrackets(
    regularTaxableIncome,
    FEDERAL_BRACKETS[status],
  );
  const amtOwed = Math.max(0, tentative - regularTax);
  const triggers: string[] = [];
  if (isoSpread > 0 && amtOwed > 0) triggers.push("ISO bargain element creates AMT preference");
  if (isoSpread > 0 && amtOwed === 0) triggers.push("ISO spread sheltered by AMT exemption");
  if (amtIncome > AMT_PHASEOUT_START[status])
    triggers.push("AMT exemption is phasing out at your income level");
  if (isoSpread > 0 && regularTaxableIncome > STANDARD_DEDUCTION_2026[status] * 3)
    triggers.push("High regular income may crowd out AMT headroom");
  return { amtExemption: exemption, amtIncome, tentativeMinimumTax: tentative, regularTax, amtOwed, triggers };
}

// ---------- 1099 / S-Corp comparison ----------

export interface SelfEmploymentResult {
  profit: number; // revenue - expenses
  seTaxableBase: number;
  seTax: number;
  federal: FederalResult;
  state: StateResult;
  totalTax: number;
  netTakeHome: number;
}

export function calcSelfEmployment(
  revenue: number,
  expenses: number,
  status: FilingStatus,
  state: StateInfo,
): SelfEmploymentResult {
  const profit = Math.max(0, revenue - expenses);
  // SE tax on 92.35% of profit; SS portion capped
  const seBase = profit * SE_NET_FACTOR;
  const ssPortion = Math.min(seBase, SS_WAGE_BASE_2026) * 0.124;
  const medicarePortion = seBase * 0.029;
  const seTax = ssPortion + medicarePortion;
  // SE tax deduction: half of SE tax deductible from income tax
  const taxableIncomeForFed = Math.max(0, profit - seTax / 2);
  const federal = calcFederal(taxableIncomeForFed, status);
  const stateRes = calcState(state, taxableIncomeForFed, status);
  const totalTax = seTax + federal.federalTax + stateRes.stateTax;
  return {
    profit,
    seTaxableBase: seBase,
    seTax,
    federal,
    state: stateRes,
    totalTax,
    netTakeHome: profit - totalTax,
  };
}

export interface SCorpResult {
  salary: number;
  distribution: number;
  ficaEmployee: FicaResult;
  ficaEmployer: number;
  federal: FederalResult;
  state: StateResult;
  payrollCost: number; // annual CPA/payroll admin cost input
  totalCost: number;
  netTakeHome: number;
  savingsVsSoleProp: number;
}

export function calcSCorp(
  revenue: number,
  expenses: number,
  salary: number,
  status: FilingStatus,
  state: StateInfo,
  payrollCost = 0,
): SCorpResult {
  const preSalaryProfit = Math.max(0, revenue - expenses);
  const sal = Math.min(salary, preSalaryProfit);
  const distribution = Math.max(0, preSalaryProfit - sal);

  // Employee FICA on salary
  const ficaEmployee = calcFica(sal, status);
  // Employer FICA share (deductible business expense)
  const ficaEmployer = Math.min(sal, SS_WAGE_BASE_2026) * 0.062 + sal * 0.0145;

  // Taxable income: salary + distribution; employer payroll taxes reduce the
  // business profit available and are deductible. Approximate: tax on
  // (salary + distribution) minus employer FICA deduction already netted
  // out of profit implicitly via reduced distribution.
  const totalOrdinary = sal + distribution;
  const federal = calcFederal(totalOrdinary, status);
  const stateRes = calcState(state, totalOrdinary, status);

  const totalTax =
    ficaEmployee.total + federal.federalTax + stateRes.stateTax + payrollCost;
  // Employer FICA is paid by the business out of profit (already excluded
  // from distribution since sal + distribution = profit and employer share
  // is an additional cost). Model it as a cost too:
  const totalCost = totalTax + ficaEmployer;
  const netTakeHome = totalOrdinary - ficaEmployee.total - federal.federalTax - stateRes.stateTax - payrollCost;

  return {
    salary: sal,
    distribution,
    ficaEmployee,
    ficaEmployer,
    federal,
    state: stateRes,
    payrollCost,
    totalCost,
    netTakeHome,
    savingsVsSoleProp: 0, // filled by caller comparing scenarios
  };
}

// ---------- Relocation / purchasing power ----------

export interface RelocationResult {
  from: TakeHomeResult;
  to: TakeHomeResult;
  taxDelta: number; // positive = tax savings moving to "to" state
  netDelta: number;
  netDeltaPct: number;
  purchasingPowerDelta: number; // net adjusted for cost of living
  purchasingPowerPct: number;
}

export function calcRelocation(
  income: number,
  status: FilingStatus,
  fromState: StateInfo,
  toState: StateInfo,
): RelocationResult {
  const from = calcTakeHome(income, status, fromState);
  const to = calcTakeHome(income, status, toState);
  const taxDelta = from.totalTax - to.totalTax; // + = moving saves tax
  const netDelta = to.net - from.net;
  const netDeltaPct = from.net > 0 ? netDelta / from.net : 0;

  // Purchasing power: real income = nominal net / COL index (US avg = 100)
  const realFrom = from.net / (fromState.colIndex / 100);
  const realTo = to.net / (toState.colIndex / 100);
  const purchasingPowerDelta = realTo - realFrom;
  const purchasingPowerPct = realFrom > 0 ? purchasingPowerDelta / realFrom : 0;

  return { from, to, taxDelta, netDelta, netDeltaPct, purchasingPowerDelta, purchasingPowerPct };
}

// ---------- Formatting helpers ----------

export const fmtUSD = (n: number, opts?: { compact?: boolean }): string =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: opts?.compact ? 1 : 0,
    notation: opts?.compact ? "compact" : "standard",
  }).format(n);

export const fmtPct = (n: number, digits = 1): string =>
  `${(n * 100).toFixed(digits)}%`;

// Round a set of non-negative values to whole dollars so the displayed parts
// sum exactly to the rounded total (largest-remainder allocation). Keeps
// breakdown line items consistent with the displayed total.
export function roundedParts(values: number[], target?: number): number[] {
  const nums = values.map((v) => (Number.isFinite(v) && v > 0 ? v : 0));
  if (nums.length === 0) return [];
  const goal = Math.max(0, Math.round(target ?? nums.reduce((a, b) => a + b, 0)));
  const floors = nums.map((v) => Math.floor(v));
  const out = [...floors];
  let remainder = goal - floors.reduce((a, b) => a + b, 0);
  const order = nums
    .map((v, i) => ({ i, frac: v - floors[i] }))
    .sort((a, b) => b.frac - a.frac);
  let k = 0;
  while (remainder > 0) {
    out[order[k % order.length].i] += 1;
    remainder -= 1;
    k += 1;
  }
  while (remainder < 0) {
    let idx = 0;
    for (let i = 1; i < out.length; i++) if (out[i] > out[idx]) idx = i;
    if (out[idx] <= 0) break;
    out[idx] -= 1;
    remainder += 1;
  }
  return out;
}
