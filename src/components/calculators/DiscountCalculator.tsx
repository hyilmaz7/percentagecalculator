"use client";

import { useState, useRef, useEffect } from "react";
import { Copy, Check, Tag, Lightbulb } from "lucide-react";
import {
  discountPrice,
  discountPercent as calcDiscountPercent,
  originalPrice as calcOriginalPrice,
  formatNumber,
} from "@/lib/calculations";
import AdBanner from "@/components/AdBanner";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type TabResult =
  | { status: "empty" }
  | { status: "error"; message: string }
  | {
      status: "ok";
      mainLabel: string;
      mainValue: string;
      subLine: string;
      savings: number;
      detailLine: string;
      copyText: string;
    };

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function formatDollars(n: number): string {
  if (!Number.isFinite(n) || Number.isNaN(n)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

function parseField(s: string): number {
  return parseFloat(s.trim());
}

// ─────────────────────────────────────────────────────────────────────────────
// "Did you know?" tips
// ─────────────────────────────────────────────────────────────────────────────

const TIPS = [
  "Black Friday deals average 20–30% off — but January clearance often beats them.",
  "The best coupon stacking happens at drugstores like CVS and Walgreens.",
  "A 10% discount on a $1,000 item saves exactly the same as a 20% discount on $500.",
  "Store loyalty programs can layer an extra 5–15% on top of advertised sale prices.",
  "Waiting for end-of-season sales can unlock 40–70% off on clothing and footwear.",
];

// ─────────────────────────────────────────────────────────────────────────────
// Compute functions (pure, called directly in render)
// ─────────────────────────────────────────────────────────────────────────────

function computeFindSalePrice(origStr: string, discStr: string): TabResult {
  if (!origStr.trim() || !discStr.trim()) return { status: "empty" };

  const orig = parseField(origStr);
  const disc = parseField(discStr);
  if (Number.isNaN(orig) || Number.isNaN(disc)) {
    return { status: "error", message: "Please enter valid numbers" };
  }
  if (orig < 0) return { status: "error", message: "Price cannot be negative" };
  if (disc < 0 || disc > 100) {
    return { status: "error", message: "Discount must be between 0% and 100%" };
  }

  const { salePrice, savings } = discountPrice(orig, disc);

  return {
    status: "ok",
    mainLabel: "Sale Price",
    mainValue: formatDollars(salePrice),
    subLine: `Original price: ${formatDollars(orig)}`,
    savings,
    detailLine: `${formatNumber(disc)}% off`,
    copyText: `Sale price: ${formatDollars(salePrice)} — ${formatNumber(disc)}% off ${formatDollars(orig)}, saving ${formatDollars(savings)}`,
  };
}

function computeFindDiscountPercent(origStr: string, saleStr: string): TabResult {
  if (!origStr.trim() || !saleStr.trim()) return { status: "empty" };

  const orig = parseField(origStr);
  const sale = parseField(saleStr);
  if (Number.isNaN(orig) || Number.isNaN(sale)) {
    return { status: "error", message: "Please enter valid numbers" };
  }
  if (orig <= 0) {
    return { status: "error", message: "Original price must be greater than 0" };
  }
  if (sale < 0) {
    return { status: "error", message: "Sale price cannot be negative" };
  }
  if (sale > orig) {
    return { status: "error", message: "Sale price cannot exceed the original price" };
  }

  const disc = calcDiscountPercent(orig, sale);
  const savings = orig - sale;

  return {
    status: "ok",
    mainLabel: "Discount",
    mainValue: `${formatNumber(disc)}%`,
    subLine: `${formatDollars(orig)} → ${formatDollars(sale)}`,
    savings,
    detailLine: `Dollar savings: ${formatDollars(savings)}`,
    copyText: `Discount: ${formatNumber(disc)}% off — save ${formatDollars(savings)} on a ${formatDollars(orig)} item`,
  };
}

function computeFindOriginalPrice(saleStr: string, discStr: string): TabResult {
  if (!saleStr.trim() || !discStr.trim()) return { status: "empty" };

  const sale = parseField(saleStr);
  const disc = parseField(discStr);
  if (Number.isNaN(sale) || Number.isNaN(disc)) {
    return { status: "error", message: "Please enter valid numbers" };
  }
  if (sale < 0) return { status: "error", message: "Price cannot be negative" };
  if (disc < 0 || disc >= 100) {
    return { status: "error", message: "Discount must be between 0% and 99%" };
  }

  const orig = calcOriginalPrice(sale, disc);
  const savings = orig - sale;

  return {
    status: "ok",
    mainLabel: "Original Price",
    mainValue: formatDollars(orig),
    subLine: `Sale price: ${formatDollars(sale)}`,
    savings,
    detailLine: `${formatNumber(disc)}% off`,
    copyText: `Original price: ${formatDollars(orig)} — item at ${formatDollars(sale)} is ${formatNumber(disc)}% off`,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab definitions
// ─────────────────────────────────────────────────────────────────────────────

const TABS = [
  { label: "Find sale price", shortLabel: "Sale Price" },
  { label: "Find discount %", shortLabel: "Discount %" },
  { label: "Find original price", shortLabel: "Original" },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Shared input primitives
// ─────────────────────────────────────────────────────────────────────────────

function DollarInput({
  id,
  label,
  ariaLabel,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  label: string;
  ariaLabel: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="flex-1">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-1">
        {label}
      </label>
      <div className="relative">
        <span
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium pointer-events-none"
          aria-hidden="true"
        >
          $
        </span>
        <input
          id={id}
          type="number"
          step="any"
          inputMode="decimal"
          min="0"
          className="input-field pl-7"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={ariaLabel}
        />
      </div>
    </div>
  );
}

function PercentInput({
  id,
  label,
  ariaLabel,
  value,
  onChange,
  placeholder,
  max = "100",
}: {
  id: string;
  label: string;
  ariaLabel: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  max?: string;
}) {
  return (
    <div className="flex-1">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-1">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type="number"
          step="any"
          inputMode="decimal"
          min="0"
          max={max}
          className="input-field pr-8"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={ariaLabel}
        />
        <span
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium pointer-events-none"
          aria-hidden="true"
        >
          %
        </span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function DiscountCalculator() {
  const [activeTab, setActiveTab] = useState(0);

  // Tab 1 — Find sale price
  const [orig1, setOrig1] = useState("");
  const [disc1, setDisc1] = useState("");

  // Tab 2 — Find discount %
  const [orig2, setOrig2] = useState("");
  const [sale2, setSale2] = useState("");

  // Tab 3 — Find original price
  const [sale3, setSale3] = useState("");
  const [disc3, setDisc3] = useState("");

  // Copy state
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  // Stable tip index — chosen once at mount
  const [tipIndex] = useState(() => Math.floor(Math.random() * TIPS.length));

  const result: TabResult =
    activeTab === 0 ? computeFindSalePrice(orig1, disc1) :
    activeTab === 1 ? computeFindDiscountPercent(orig2, sale2) :
    computeFindOriginalPrice(sale3, disc3);

  function handleCopy() {
    if (result.status !== "ok") return;
    navigator.clipboard.writeText(result.copyText).then(() => {
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <section id="discount" aria-labelledby="discount-heading">
      <div className="calculator-card">
        {/* Header */}
        <h2
          id="discount-heading"
          className="text-2xl font-bold text-slate-900 mb-1"
        >
          Discount Calculator
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          Find sale prices, discount percentages, or recover original prices.
        </p>

        {/* Tab bar */}
        <div
          role="tablist"
          aria-label="Discount calculator mode"
          className="flex border-b border-slate-200 mb-6 -mx-6 px-6 overflow-x-auto"
        >
          {TABS.map((tab, i) => (
            <button
              key={i}
              role="tab"
              id={`discount-tab-${i}`}
              aria-selected={activeTab === i}
              aria-controls={`discount-panel-${i}`}
              onClick={() => setActiveTab(i)}
              className={[
                "shrink-0 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors",
                activeTab === i
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300",
              ].join(" ")}
            >
              <span className="sm:hidden">{tab.shortLabel}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab panel */}
        <div
          role="tabpanel"
          id={`discount-panel-${activeTab}`}
          aria-labelledby={`discount-tab-${activeTab}`}
        >
          {/* ── Inputs ── */}
          {activeTab === 0 && (
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <DollarInput
                id="d1-original"
                label="Original Price"
                ariaLabel="Original price in dollars before discount"
                value={orig1}
                onChange={setOrig1}
                placeholder="e.g. 200.00"
              />
              <PercentInput
                id="d1-discount"
                label="Discount"
                ariaLabel="Discount percentage, e.g. 25 for 25% off"
                value={disc1}
                onChange={setDisc1}
                placeholder="e.g. 25"
              />
            </div>
          )}

          {activeTab === 1 && (
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <DollarInput
                id="d2-original"
                label="Original Price"
                ariaLabel="Original price in dollars before the discount"
                value={orig2}
                onChange={setOrig2}
                placeholder="e.g. 200.00"
              />
              <DollarInput
                id="d2-sale"
                label="Sale Price"
                ariaLabel="Sale price in dollars after the discount"
                value={sale2}
                onChange={setSale2}
                placeholder="e.g. 150.00"
              />
            </div>
          )}

          {activeTab === 2 && (
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <DollarInput
                id="d3-sale"
                label="Sale Price"
                ariaLabel="Current sale price in dollars"
                value={sale3}
                onChange={setSale3}
                placeholder="e.g. 150.00"
              />
              <PercentInput
                id="d3-discount"
                label="Discount"
                ariaLabel="Discount percentage applied, e.g. 25 for 25% off"
                value={disc3}
                onChange={setDisc3}
                placeholder="e.g. 25"
                max="99"
              />
            </div>
          )}

          {/* ── Result ── */}
          <div aria-live="polite" aria-atomic="true">
            {result.status === "error" && (
              <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-xl text-sm font-medium text-red-600">
                {result.message}
              </div>
            )}

            {result.status === "empty" && (
              <div className="bg-slate-50 border-l-4 border-slate-200 p-4 rounded-r-xl text-slate-400">
                Enter values above to see the result
              </div>
            )}

            {result.status === "ok" && (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-5 sm:p-6">
                {/* Main value + savings badge */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-4">
                  <div>
                    <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-1.5">
                      {result.mainLabel}
                    </p>
                    <p className="text-4xl font-bold text-green-700 leading-none">
                      {result.mainValue}
                    </p>
                    <p className="text-sm text-slate-500 mt-2">{result.subLine}</p>
                  </div>

                  {result.savings > 0 && (
                    <span className="inline-flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-full text-base font-bold shadow-sm whitespace-nowrap self-start">
                      <Tag className="h-4 w-4" aria-hidden="true" />
                      Save {formatDollars(result.savings)}
                    </span>
                  )}
                </div>

                {/* Detail line */}
                <div className="border-t border-green-200 pt-3 text-sm font-medium text-green-700">
                  {result.detailLine}
                </div>
              </div>
            )}
          </div>

          {/* ── Copy button ── */}
          {result.status === "ok" && (
            <div className="mt-4 flex justify-end">
              <button
                onClick={handleCopy}
                aria-label="Copy result to clipboard"
                className={[
                  "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors",
                  copied
                    ? "bg-green-100 text-green-700"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200",
                ].join(" ")}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy result
                  </>
                )}
              </button>
            </div>
          )}

          {/* ── Did you know? ── */}
          {result.status === "ok" && (
            <div className="mt-5 bg-blue-50 rounded-xl p-4 flex gap-3 items-start">
              <Lightbulb
                className="h-4 w-4 text-blue-500 mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-semibold text-blue-600 uppercase tracking-wide mb-0.5">
                  Did you know?
                </p>
                <p className="text-sm text-slate-600">{TIPS[tipIndex]}</p>
              </div>
            </div>
          )}
        </div>

        {/* Ad */}
        <div className="mt-8">
          <AdBanner slot="9876543210" format="auto" />
        </div>
      </div>
    </section>
  );
}
