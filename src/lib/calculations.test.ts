/**
 * calculations.test.ts
 * Jest test suite for src/lib/calculations.ts
 * Run with: npx jest src/lib/calculations.test.ts
 */

import {
  formatNumber,
  percentOf,
  whatPercent,
  percentChange,
  applyPercent,
  discountPrice,
  discountPercent,
  originalPrice,
  calculateTip,
  addTax,
  removeTax,
  scoreToPercent,
  weightedAverage,
  markupPercent,
  markupPrice,
  grossMargin,
  costFromMargin,
} from "./calculations";

// ─────────────────────────────────────────────────────────────────────────────
// formatNumber
// ─────────────────────────────────────────────────────────────────────────────

describe("formatNumber", () => {
  it("formats an integer with no unnecessary decimals", () => {
    expect(formatNumber(1000)).toBe("1,000");
  });

  it("formats a decimal, stripping trailing zeros", () => {
    expect(formatNumber(1.5)).toBe("1.5");
  });

  it("respects the decimals argument", () => {
    expect(formatNumber(3.14159, 4)).toBe("3.1416");
  });

  it("returns — for NaN", () => {
    expect(formatNumber(NaN)).toBe("—");
  });

  it("returns — for Infinity", () => {
    expect(formatNumber(Infinity)).toBe("—");
  });

  it("returns — for -Infinity", () => {
    expect(formatNumber(-Infinity)).toBe("—");
  });

  it("adds thousands separator for large numbers", () => {
    expect(formatNumber(1234567.89)).toBe("1,234,567.89");
  });

  it("formats zero correctly", () => {
    expect(formatNumber(0)).toBe("0");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Basic Percentage
// ─────────────────────────────────────────────────────────────────────────────

describe("percentOf", () => {
  it("computes 20% of 150 → 30", () => {
    expect(percentOf(20, 150)).toBe(30);
  });

  it("computes 100% of any value → that value", () => {
    expect(percentOf(100, 75)).toBe(75);
  });

  it("computes 0% of any value → 0", () => {
    expect(percentOf(0, 500)).toBe(0);
  });

  it("handles decimal percentages", () => {
    expect(percentOf(8.5, 200)).toBeCloseTo(17);
  });

  it("handles 50% of 0 → 0", () => {
    expect(percentOf(50, 0)).toBe(0);
  });
});

describe("whatPercent", () => {
  it("30 is 20% of 150", () => {
    expect(whatPercent(30, 150)).toBe(20);
  });

  it("1 is 25% of 4", () => {
    expect(whatPercent(1, 4)).toBe(25);
  });

  it("returns 100 when part equals total", () => {
    expect(whatPercent(50, 50)).toBe(100);
  });

  it("returns NaN when total is 0", () => {
    expect(whatPercent(5, 0)).toBeNaN();
  });

  it("handles part greater than total (over 100%)", () => {
    expect(whatPercent(150, 100)).toBe(150);
  });
});

describe("percentChange", () => {
  it("100 → 150 is a 50% increase", () => {
    const result = percentChange(100, 150);
    expect(result.change).toBe(50);
    expect(result.direction).toBe("increase");
  });

  it("200 → 150 is a -25% decrease", () => {
    const result = percentChange(200, 150);
    expect(result.change).toBe(-25);
    expect(result.direction).toBe("decrease");
  });

  it("50 → 50 is no change", () => {
    const result = percentChange(50, 50);
    expect(result.change).toBe(0);
    expect(result.direction).toBe("no change");
  });

  it("handles negative starting value (e.g. -50 → 50)", () => {
    const result = percentChange(-50, 50);
    expect(result.change).toBe(200);
    expect(result.direction).toBe("increase");
  });

  it("from 0 to non-zero returns Infinity increase", () => {
    const result = percentChange(0, 100);
    expect(result.change).toBe(Infinity);
    expect(result.direction).toBe("increase");
  });

  it("from 0 to 0 is no change", () => {
    const result = percentChange(0, 0);
    expect(result.change).toBe(0);
    expect(result.direction).toBe("no change");
  });
});

describe("applyPercent", () => {
  it("increases 200 by 10% → 220", () => {
    expect(applyPercent(200, 10, "add")).toBe(220);
  });

  it("decreases 200 by 10% → 180", () => {
    expect(applyPercent(200, 10, "subtract")).toBe(180);
  });

  it("add 0% leaves value unchanged", () => {
    expect(applyPercent(99, 0, "add")).toBe(99);
  });

  it("subtract 100% results in 0", () => {
    expect(applyPercent(500, 100, "subtract")).toBe(0);
  });

  it("handles decimal percent", () => {
    expect(applyPercent(1000, 1.5, "add")).toBeCloseTo(1015);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Discount
// ─────────────────────────────────────────────────────────────────────────────

describe("discountPrice", () => {
  it("25% off $80 → salePrice $60, savings $20", () => {
    const result = discountPrice(80, 25);
    expect(result.salePrice).toBe(60);
    expect(result.savings).toBe(20);
  });

  it("0% discount leaves price unchanged", () => {
    const result = discountPrice(100, 0);
    expect(result.salePrice).toBe(100);
    expect(result.savings).toBe(0);
  });

  it("100% discount → salePrice 0, savings = originalPrice", () => {
    const result = discountPrice(150, 100);
    expect(result.salePrice).toBe(0);
    expect(result.savings).toBe(150);
  });

  it("handles decimal discount percent", () => {
    const result = discountPrice(200, 12.5);
    expect(result.salePrice).toBeCloseTo(175);
    expect(result.savings).toBeCloseTo(25);
  });
});

describe("discountPercent", () => {
  it("$80 original, $60 sale → 25% off", () => {
    expect(discountPercent(80, 60)).toBe(25);
  });

  it("no discount → 0%", () => {
    expect(discountPercent(100, 100)).toBe(0);
  });

  it("fully discounted → 100%", () => {
    expect(discountPercent(100, 0)).toBe(100);
  });

  it("returns NaN when originalPrice is 0", () => {
    expect(discountPercent(0, 0)).toBeNaN();
  });
});

describe("originalPrice", () => {
  it("salePrice $60, 25% off → original $80", () => {
    expect(originalPrice(60, 25)).toBeCloseTo(80);
  });

  it("0% discount → original equals sale price", () => {
    expect(originalPrice(100, 0)).toBe(100);
  });

  it("50% off, salePrice $50 → original $100", () => {
    expect(originalPrice(50, 50)).toBeCloseTo(100);
  });

  it("returns NaN when discountPercent is 100", () => {
    expect(originalPrice(0, 100)).toBeNaN();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Tip & Tax
// ─────────────────────────────────────────────────────────────────────────────

describe("calculateTip", () => {
  it("18% tip on $100 bill for 2 people", () => {
    const r = calculateTip(100, 18, 2);
    expect(r.tipTotal).toBe(18);
    expect(r.tipPerPerson).toBe(9);
    expect(r.grandTotal).toBe(118);
    expect(r.totalPerPerson).toBe(59);
  });

  it("0% tip → tip is 0, grandTotal equals billAmount", () => {
    const r = calculateTip(80, 0, 1);
    expect(r.tipTotal).toBe(0);
    expect(r.grandTotal).toBe(80);
  });

  it("splits correctly for 4 people", () => {
    const r = calculateTip(200, 20, 4);
    expect(r.tipPerPerson).toBe(10);
    expect(r.totalPerPerson).toBe(60);
  });

  it("treats numPeople ≤ 0 as 1 person", () => {
    const r1 = calculateTip(100, 10, 0);
    const r2 = calculateTip(100, 10, -3);
    expect(r1.totalPerPerson).toBe(110);
    expect(r2.totalPerPerson).toBe(110);
  });
});

describe("addTax", () => {
  it("8.5% tax on $100 → taxAmount $8.50, total $108.50", () => {
    const r = addTax(100, 8.5);
    expect(r.taxAmount).toBeCloseTo(8.5);
    expect(r.totalPrice).toBeCloseTo(108.5);
  });

  it("0% tax → no change", () => {
    const r = addTax(200, 0);
    expect(r.taxAmount).toBe(0);
    expect(r.totalPrice).toBe(200);
  });

  it("10% tax on $50 → taxAmount $5, total $55", () => {
    const r = addTax(50, 10);
    expect(r.taxAmount).toBe(5);
    expect(r.totalPrice).toBe(55);
  });
});

describe("removeTax", () => {
  it("extracts 8.5% tax from $108.50 → pre-tax $100", () => {
    const r = removeTax(108.5, 8.5);
    expect(r.originalPrice).toBeCloseTo(100);
    expect(r.taxAmount).toBeCloseTo(8.5);
  });

  it("0% tax → original equals total, taxAmount is 0", () => {
    const r = removeTax(100, 0);
    expect(r.originalPrice).toBe(100);
    expect(r.taxAmount).toBe(0);
  });

  it("round-trips correctly with addTax", () => {
    const { totalPrice } = addTax(75, 7);
    const { originalPrice: recovered } = removeTax(totalPrice, 7);
    expect(recovered).toBeCloseTo(75);
  });

  it("returns NaN fields when taxPercent is -100", () => {
    const r = removeTax(100, -100);
    expect(r.originalPrice).toBeNaN();
    expect(r.taxAmount).toBeNaN();
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Grade / GPA
// ─────────────────────────────────────────────────────────────────────────────

describe("scoreToPercent", () => {
  it("85/100 → 85%, B, 3.0 GPA", () => {
    const r = scoreToPercent(85, 100);
    expect(r.percent).toBe(85);
    expect(r.letterGrade).toBe("B");
    expect(r.gpaPoints).toBe(3.0);
  });

  it("97/100 → A+, 4.0", () => {
    const r = scoreToPercent(97, 100);
    expect(r.letterGrade).toBe("A+");
    expect(r.gpaPoints).toBe(4.0);
  });

  it("55/100 → F, 0.0", () => {
    const r = scoreToPercent(55, 100);
    expect(r.letterGrade).toBe("F");
    expect(r.gpaPoints).toBe(0.0);
  });

  it("43/50 → 86%, B", () => {
    const r = scoreToPercent(43, 50);
    expect(r.percent).toBeCloseTo(86);
    expect(r.letterGrade).toBe("B");
  });

  it("returns NaN percent when outOf is 0", () => {
    const r = scoreToPercent(0, 0);
    expect(r.percent).toBeNaN();
    expect(r.letterGrade).toBe("—");
  });

  it("boundary: 90% → A-", () => {
    expect(scoreToPercent(90, 100).letterGrade).toBe("A-");
  });

  it("boundary: 93% → A", () => {
    expect(scoreToPercent(93, 100).letterGrade).toBe("A");
  });
});

describe("weightedAverage", () => {
  it("computes basic weighted average", () => {
    const result = weightedAverage([
      { score: 90, weight: 40 },
      { score: 80, weight: 60 },
    ]);
    expect(result).toBeCloseTo(84);
  });

  it("equal weights behave like a plain average", () => {
    const result = weightedAverage([
      { score: 70, weight: 1 },
      { score: 90, weight: 1 },
    ]);
    expect(result).toBeCloseTo(80);
  });

  it("returns 0 for an empty array", () => {
    expect(weightedAverage([])).toBe(0);
  });

  it("single item returns that score", () => {
    expect(weightedAverage([{ score: 95, weight: 100 }])).toBe(95);
  });

  it("weights need not sum to 100 — normalisation is applied", () => {
    const r1 = weightedAverage([
      { score: 80, weight: 1 },
      { score: 60, weight: 3 },
    ]);
    const r2 = weightedAverage([
      { score: 80, weight: 25 },
      { score: 60, weight: 75 },
    ]);
    expect(r1).toBeCloseTo(r2);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Markup & Margin
// ─────────────────────────────────────────────────────────────────────────────

describe("markupPercent", () => {
  it("cost $40, sell $60 → 50% markup", () => {
    expect(markupPercent(40, 60)).toBe(50);
  });

  it("sell equals cost → 0% markup", () => {
    expect(markupPercent(100, 100)).toBe(0);
  });

  it("returns NaN when cost is 0", () => {
    expect(markupPercent(0, 50)).toBeNaN();
  });

  it("handles negative profit (selling below cost)", () => {
    expect(markupPercent(100, 80)).toBe(-20);
  });
});

describe("markupPrice", () => {
  it("cost $40, 50% markup → $60 sell price", () => {
    expect(markupPrice(40, 50)).toBe(60);
  });

  it("0% markup → sell price equals cost", () => {
    expect(markupPrice(75, 0)).toBe(75);
  });

  it("100% markup → sell price is double cost", () => {
    expect(markupPrice(50, 100)).toBe(100);
  });

  it("handles decimal markup", () => {
    expect(markupPrice(200, 12.5)).toBeCloseTo(225);
  });
});

describe("grossMargin", () => {
  it("cost $40, sell $60 → 33.33% margin", () => {
    expect(grossMargin(40, 60)).toBeCloseTo(33.333, 2);
  });

  it("returns 0 when cost equals sell price", () => {
    expect(grossMargin(50, 50)).toBe(0);
  });

  it("returns NaN when sellPrice is 0", () => {
    expect(grossMargin(40, 0)).toBeNaN();
  });

  it("markup and margin differ for same cost/sell", () => {
    // cost $40 sell $60: markup = 50%, margin ≈ 33.3%
    expect(markupPercent(40, 60)).not.toBeCloseTo(grossMargin(40, 60));
  });
});

describe("costFromMargin", () => {
  it("sell $60, 33.33% margin → cost ≈ $40", () => {
    expect(costFromMargin(60, 100 / 3)).toBeCloseTo(40, 1);
  });

  it("0% margin → cost equals sell price", () => {
    expect(costFromMargin(100, 0)).toBe(100);
  });

  it("returns NaN when marginPercent is 100", () => {
    expect(costFromMargin(100, 100)).toBeNaN();
  });

  it("round-trips with grossMargin", () => {
    const sell = 80;
    const cost = 50;
    const margin = grossMargin(cost, sell);
    expect(costFromMargin(sell, margin)).toBeCloseTo(cost);
  });
});
