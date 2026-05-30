/**
 * calculations.ts
 * Pure math functions for all percentage calculators.
 * No React, no side effects — safe to unit-test in isolation.
 */

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type Direction = "increase" | "decrease" | "no change";

export interface PercentChangeResult {
  /** Signed percentage change: positive = increase, negative = decrease */
  change: number;
  direction: Direction;
}

export interface DiscountPriceResult {
  salePrice: number;
  savings: number;
}

export interface TipResult {
  tipTotal: number;
  tipPerPerson: number;
  totalPerPerson: number;
  grandTotal: number;
}

export interface TaxResult {
  taxAmount: number;
  totalPrice: number;
}

export interface RemoveTaxResult {
  originalPrice: number;
  taxAmount: number;
}

export interface ScoreResult {
  percent: number;
  letterGrade: string;
  gpaPoints: number;
}

export interface WeightedGrade {
  /** Numeric score (0–100 scale) */
  score: number;
  /** Relative weight; values need not sum to 100 */
  weight: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Formatting helper
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Formats a number with thousands separators and up to `decimals` significant
 * decimal places, stripping unnecessary trailing zeros.
 *
 * - `Infinity`, `-Infinity`, and `NaN` all return `"—"`.
 * - Negative values are prefixed with `−` (minus sign).
 *
 * @example
 * formatNumber(1234.5)       // "1,234.5"
 * formatNumber(0.1 + 0.2)    // "0.3"
 * formatNumber(Infinity)     // "—"
 * formatNumber(1000, 0)      // "1,000"
 */
export function formatNumber(n: number, decimals = 2): string {
  if (!Number.isFinite(n) || Number.isNaN(n)) return "—";

  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  }).format(n);
}

// ─────────────────────────────────────────────────────────────────────────────
// Internal helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Grade thresholds: [minPercent, letterGrade, gpaPoints] */
const GRADE_THRESHOLDS: [number, string, number][] = [
  [97, "A+", 4.0],
  [93, "A", 4.0],
  [90, "A-", 3.7],
  [87, "B+", 3.3],
  [83, "B", 3.0],
  [80, "B-", 2.7],
  [77, "C+", 2.3],
  [73, "C", 2.0],
  [70, "C-", 1.7],
  [60, "D", 1.0],
  [0, "F", 0.0],
];

function getLetterGrade(percent: number): { letterGrade: string; gpaPoints: number } {
  for (const [threshold, letter, gpa] of GRADE_THRESHOLDS) {
    if (percent >= threshold) return { letterGrade: letter, gpaPoints: gpa };
  }
  return { letterGrade: "F", gpaPoints: 0.0 };
}

// ─────────────────────────────────────────────────────────────────────────────
// Basic Percentage
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Answers "What is X% of Y?"
 *
 * @example percentOf(20, 150) → 30
 * @example percentOf(8.5, 200) → 17
 */
export function percentOf(percent: number, value: number): number {
  return (percent / 100) * value;
}

/**
 * Answers "X is what percent of Y?"
 * Returns `NaN` when `total` is 0 (undefined operation).
 *
 * @example whatPercent(30, 150) → 20
 * @example whatPercent(1, 4)    → 25
 */
export function whatPercent(part: number, total: number): number {
  if (total === 0) return NaN;
  return (part / total) * 100;
}

/**
 * Calculates the percentage change from `from` to `to`.
 * Returns `Infinity` when `from` is 0 and `to` is non-zero.
 *
 * @example percentChange(100, 150) → { change: 50, direction: 'increase' }
 * @example percentChange(200, 150) → { change: -25, direction: 'decrease' }
 * @example percentChange(50, 50)   → { change: 0, direction: 'no change' }
 */
export function percentChange(from: number, to: number): PercentChangeResult {
  let change: number;

  if (from === 0) {
    change = to === 0 ? 0 : to > 0 ? Infinity : -Infinity;
  } else {
    change = ((to - from) / Math.abs(from)) * 100;
  }

  const direction: Direction =
    change > 0 ? "increase" : change < 0 ? "decrease" : "no change";

  return { change, direction };
}

/**
 * Increases or decreases `value` by `percent` percent.
 *
 * @example applyPercent(200, 10, 'add')      → 220
 * @example applyPercent(200, 10, 'subtract') → 180
 */
export function applyPercent(
  value: number,
  percent: number,
  operation: "add" | "subtract"
): number {
  const delta = (percent / 100) * value;
  return operation === "add" ? value + delta : value - delta;
}

// ─────────────────────────────────────────────────────────────────────────────
// Discount
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Calculates the sale price and savings for a given discount.
 *
 * @example discountPrice(80, 25) → { salePrice: 60, savings: 20 }
 */
export function discountPrice(
  originalPrice: number,
  discountPercent: number
): DiscountPriceResult {
  const savings = (discountPercent / 100) * originalPrice;
  const salePrice = originalPrice - savings;
  return { salePrice, savings };
}

/**
 * Determines what percentage off a sale price represents versus the original.
 * Returns `NaN` when `originalPrice` is 0.
 *
 * @example discountPercent(80, 60) → 25
 */
export function discountPercent(
  originalPrice: number,
  salePrice: number
): number {
  if (originalPrice === 0) return NaN;
  return ((originalPrice - salePrice) / originalPrice) * 100;
}

/**
 * Recovers the original price from a sale price and the discount percentage.
 * Returns `NaN` when `discountPercent` is 100 (would require division by 0).
 *
 * @example originalPrice(60, 25) → 80
 */
export function originalPrice(
  salePrice: number,
  discountPercent: number
): number {
  const divisor = 1 - discountPercent / 100;
  if (divisor === 0) return NaN;
  return salePrice / divisor;
}

// ─────────────────────────────────────────────────────────────────────────────
// Tip & Tax
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Calculates tip amounts and per-person totals.
 * `numPeople` must be ≥ 1; negative or zero values fall back to 1.
 *
 * @example
 * calculateTip(100, 18, 2)
 * // { tipTotal: 18, tipPerPerson: 9, totalPerPerson: 59, grandTotal: 118 }
 */
export function calculateTip(
  billAmount: number,
  tipPercent: number,
  numPeople: number
): TipResult {
  const people = Math.max(1, numPeople);
  const tipTotal = (tipPercent / 100) * billAmount;
  const grandTotal = billAmount + tipTotal;
  return {
    tipTotal,
    tipPerPerson: tipTotal / people,
    totalPerPerson: grandTotal / people,
    grandTotal,
  };
}

/**
 * Adds tax to a pre-tax price.
 *
 * @example addTax(100, 8.5) → { taxAmount: 8.5, totalPrice: 108.5 }
 */
export function addTax(price: number, taxPercent: number): TaxResult {
  const taxAmount = (taxPercent / 100) * price;
  return { taxAmount, totalPrice: price + taxAmount };
}

/**
 * Strips tax out of an already-taxed total to recover the pre-tax price.
 * Returns `NaN` fields when `taxPercent` is -100 (division by 0).
 *
 * @example removeTax(108.5, 8.5) → { originalPrice: 100, taxAmount: 8.5 }
 */
export function removeTax(
  totalWithTax: number,
  taxPercent: number
): RemoveTaxResult {
  const divisor = 1 + taxPercent / 100;
  if (divisor === 0) return { originalPrice: NaN, taxAmount: NaN };
  const op = totalWithTax / divisor;
  return { originalPrice: op, taxAmount: totalWithTax - op };
}

// ─────────────────────────────────────────────────────────────────────────────
// Grade / GPA
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Converts a raw score to a percentage grade, letter grade, and GPA points.
 * Returns `NaN` percent when `outOf` is 0.
 *
 * Letter grade thresholds:
 * A+ ≥97 | A ≥93 | A- ≥90 | B+ ≥87 | B ≥83 | B- ≥80 |
 * C+ ≥77 | C ≥73 | C- ≥70 | D ≥60 | F <60
 *
 * @example scoreToPercent(85, 100) → { percent: 85, letterGrade: 'B', gpaPoints: 3.0 }
 * @example scoreToPercent(43, 50)  → { percent: 86, letterGrade: 'B', gpaPoints: 3.0 }
 */
export function scoreToPercent(scored: number, outOf: number): ScoreResult {
  if (outOf === 0) {
    return { percent: NaN, letterGrade: "—", gpaPoints: NaN };
  }
  const percent = (scored / outOf) * 100;
  const { letterGrade, gpaPoints } = getLetterGrade(percent);
  return { percent, letterGrade, gpaPoints };
}

/**
 * Computes a weighted average of grades.
 * Weights need not sum to 100 — they are normalised internally.
 * Returns 0 for an empty array or when total weight is 0.
 *
 * @example
 * weightedAverage([
 *   { score: 90, weight: 40 },  // 40% of grade
 *   { score: 80, weight: 60 },  // 60% of grade
 * ])
 * // → 84
 */
export function weightedAverage(grades: WeightedGrade[]): number {
  if (grades.length === 0) return 0;
  const totalWeight = grades.reduce((sum, g) => sum + g.weight, 0);
  if (totalWeight === 0) return 0;
  const weightedSum = grades.reduce((sum, g) => sum + g.score * g.weight, 0);
  return weightedSum / totalWeight;
}

// ─────────────────────────────────────────────────────────────────────────────
// Markup & Margin
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Calculates the markup percentage: how much above cost the selling price is.
 * Returns `NaN` when `cost` is 0.
 *
 * Markup is measured relative to **cost** (differs from margin, which uses sell price).
 *
 * @example markupPercent(40, 60) → 50   (sold for 50% more than it cost)
 */
export function markupPercent(cost: number, sellPrice: number): number {
  if (cost === 0) return NaN;
  return ((sellPrice - cost) / cost) * 100;
}

/**
 * Calculates the selling price from a cost and desired markup percentage.
 *
 * @example markupPrice(40, 50) → 60
 */
export function markupPrice(cost: number, markupPct: number): number {
  return cost * (1 + markupPct / 100);
}

/**
 * Calculates gross margin: profit as a percentage of the **selling price**.
 * Returns `NaN` when `sellPrice` is 0.
 *
 * Margin differs from markup: margin = profit / sell, markup = profit / cost.
 *
 * @example grossMargin(40, 60) → 33.33…  (one-third of revenue is profit)
 */
export function grossMargin(cost: number, sellPrice: number): number {
  if (sellPrice === 0) return NaN;
  return ((sellPrice - cost) / sellPrice) * 100;
}

/**
 * Recovers cost price from a selling price and target gross margin percentage.
 * Returns `NaN` when `marginPercent` is 100 (implies zero cost — undefined).
 *
 * @example costFromMargin(60, 33.33) → ~40
 */
export function costFromMargin(
  sellPrice: number,
  marginPercent: number
): number {
  if (marginPercent === 100) return NaN;
  return sellPrice * (1 - marginPercent / 100);
}
