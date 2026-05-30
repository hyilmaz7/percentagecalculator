"use client";

import { useState, useRef, useEffect } from "react";
import { Copy, Check } from "lucide-react";
import {
  percentOf,
  whatPercent,
  percentChange,
  formatNumber,
} from "@/lib/calculations";
import AdBanner from "@/components/AdBanner";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type TabResult =
  | { status: "empty" }
  | { status: "error"; message: string }
  | { status: "ok"; headline: string; steps: string[]; copyText: string };

// ─────────────────────────────────────────────────────────────────────────────
// Pure compute functions (no React, called on every render)
// ─────────────────────────────────────────────────────────────────────────────

function parseField(s: string): number {
  return parseFloat(s.trim());
}

function computePercentOf(pStr: string, vStr: string): TabResult {
  if (pStr.trim() === "" || vStr.trim() === "") return { status: "empty" };

  const p = parseField(pStr);
  const v = parseField(vStr);
  if (Number.isNaN(p) || Number.isNaN(v)) {
    return { status: "error", message: "Please enter valid numbers" };
  }

  const result = percentOf(p, v);
  const decimal = p / 100;
  const headline = `${formatNumber(p)}% of ${formatNumber(v)} = ${formatNumber(result)}`;

  return {
    status: "ok",
    headline,
    copyText: headline,
    steps: [
      `Step 1: Convert percent to decimal: ${formatNumber(p)} ÷ 100 = ${formatNumber(decimal, 4)}`,
      `Step 2: Multiply: ${formatNumber(decimal, 4)} × ${formatNumber(v)} = ${formatNumber(result)}`,
    ],
  };
}

function computeWhatPercent(partStr: string, totalStr: string): TabResult {
  if (partStr.trim() === "" || totalStr.trim() === "") return { status: "empty" };

  const part = parseField(partStr);
  const total = parseField(totalStr);
  if (Number.isNaN(part) || Number.isNaN(total)) {
    return { status: "error", message: "Please enter valid numbers" };
  }
  if (total === 0) {
    return { status: "error", message: "Total cannot be zero" };
  }

  const result = whatPercent(part, total);
  const decimal = part / total;
  const headline = `${formatNumber(part)} is ${formatNumber(result)}% of ${formatNumber(total)}`;

  return {
    status: "ok",
    headline,
    copyText: headline,
    steps: [
      `Step 1: Divide part by total: ${formatNumber(part)} ÷ ${formatNumber(total)} = ${formatNumber(decimal, 4)}`,
      `Step 2: Multiply by 100: ${formatNumber(decimal, 4)} × 100 = ${formatNumber(result)}%`,
    ],
  };
}

function computePercentChange(fromStr: string, toStr: string): TabResult {
  if (fromStr.trim() === "" || toStr.trim() === "") return { status: "empty" };

  const from = parseField(fromStr);
  const to = parseField(toStr);
  if (Number.isNaN(from) || Number.isNaN(to)) {
    return { status: "error", message: "Please enter valid numbers" };
  }
  if (from === 0 && to === 0) {
    const headline = "No change — both values are 0";
    return {
      status: "ok",
      headline,
      copyText: headline,
      steps: ["Step 1: Find difference: 0 - 0 = 0", "Step 2: No change (0%)"],
    };
  }
  if (from === 0) {
    return {
      status: "error",
      message: "Starting value cannot be 0 (cannot divide by zero)",
    };
  }

  const { change, direction } = percentChange(from, to);
  const diff = to - from;
  const decimal = diff / Math.abs(from);
  const absChange = Math.abs(change);

  let headline: string;
  if (direction === "no change") {
    headline = `No change — both values equal ${formatNumber(from)}`;
  } else if (direction === "increase") {
    headline = `Increased by ${formatNumber(absChange)}% (from ${formatNumber(from)} to ${formatNumber(to)})`;
  } else {
    headline = `Decreased by ${formatNumber(absChange)}% (from ${formatNumber(from)} to ${formatNumber(to)})`;
  }

  const steps =
    direction === "no change"
      ? [
          `Step 1: Find difference: ${formatNumber(to)} - ${formatNumber(from)} = 0`,
          "Step 2: No change (0%)",
        ]
      : [
          `Step 1: Find difference: ${formatNumber(to)} - ${formatNumber(from)} = ${formatNumber(diff)}`,
          `Step 2: Divide by original: ${formatNumber(diff)} ÷ ${formatNumber(Math.abs(from))} = ${formatNumber(decimal, 4)}`,
          `Step 3: Multiply by 100: ${formatNumber(decimal, 4)} × 100 = ${formatNumber(absChange)}% ${direction}`,
        ];

  return { status: "ok", headline, copyText: headline, steps };
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab definitions
// ─────────────────────────────────────────────────────────────────────────────

const TABS = [
  { label: "X% of Y", shortLabel: "X% of Y" },
  { label: "X is what % of Y", shortLabel: "What %" },
  { label: "% Change", shortLabel: "% Change" },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function BasicPercentage() {
  const [activeTab, setActiveTab] = useState(0);

  // Tab 1 — "X% of Y"
  const [pctP, setPctP] = useState("");
  const [pctV, setPctV] = useState("");

  // Tab 2 — "X is what % of Y"
  const [wpPart, setWpPart] = useState("");
  const [wpTotal, setWpTotal] = useState("");

  // Tab 3 — "% Change"
  const [pcFrom, setPcFrom] = useState("");
  const [pcTo, setPcTo] = useState("");

  // Copy-to-clipboard
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  // Derive result synchronously — no useEffect needed
  const result: TabResult =
    activeTab === 0 ? computePercentOf(pctP, pctV) :
    activeTab === 1 ? computeWhatPercent(wpPart, wpTotal) :
    computePercentChange(pcFrom, pcTo);

  function handleCopy() {
    if (result.status !== "ok") return;
    navigator.clipboard.writeText(result.copyText).then(() => {
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <section id="basic" aria-labelledby="basic-heading">
      <div className="calculator-card">
        {/* Header */}
        <h2
          id="basic-heading"
          className="text-2xl font-bold text-slate-900 mb-1"
        >
          Basic Percentage Calculator
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          Three common percentage calculations in one place.
        </p>

        {/* Tab bar */}
        <div
          role="tablist"
          aria-label="Calculator type"
          className="flex border-b border-slate-200 mb-6 -mx-6 px-6 overflow-x-auto"
        >
          {TABS.map((tab, i) => (
            <button
              key={i}
              role="tab"
              id={`basic-tab-${i}`}
              aria-selected={activeTab === i}
              aria-controls={`basic-panel-${i}`}
              onClick={() => setActiveTab(i)}
              className={[
                "shrink-0 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors",
                activeTab === i
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300",
              ].join(" ")}
            >
              {/* Shorter label on small screens */}
              <span className="sm:hidden">{tab.shortLabel}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab panels */}
        <div
          role="tabpanel"
          id={`basic-panel-${activeTab}`}
          aria-labelledby={`basic-tab-${activeTab}`}
        >
          {/* ── Tab 1: X% of Y ── */}
          {activeTab === 0 && (
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 mb-6">
              <div className="flex-1">
                <label
                  htmlFor="pct-percent"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Percent (%)
                </label>
                <input
                  id="pct-percent"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  className="input-field"
                  value={pctP}
                  onChange={(e) => setPctP(e.target.value)}
                  placeholder="e.g. 15"
                  aria-label="Percentage, e.g. 15 for 15%"
                />
              </div>
              <span
                className="hidden sm:flex items-center pb-3 text-slate-400 font-medium select-none"
                aria-hidden="true"
              >
                of
              </span>
              <div className="flex-1">
                <label
                  htmlFor="pct-value"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Number
                </label>
                <input
                  id="pct-value"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  className="input-field"
                  value={pctV}
                  onChange={(e) => setPctV(e.target.value)}
                  placeholder="e.g. 200"
                  aria-label="Number to find the percentage of"
                />
              </div>
            </div>
          )}

          {/* ── Tab 2: X is what % of Y ── */}
          {activeTab === 1 && (
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 mb-6">
              <div className="flex-1">
                <label
                  htmlFor="wp-part"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Part
                </label>
                <input
                  id="wp-part"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  className="input-field"
                  value={wpPart}
                  onChange={(e) => setWpPart(e.target.value)}
                  placeholder="e.g. 30"
                  aria-label="Part value, e.g. 30"
                />
              </div>
              <span
                className="hidden sm:flex items-center pb-3 text-slate-400 font-medium select-none"
                aria-hidden="true"
              >
                is what % of
              </span>
              <div className="flex-1">
                <label
                  htmlFor="wp-total"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Total
                </label>
                <input
                  id="wp-total"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  className="input-field"
                  value={wpTotal}
                  onChange={(e) => setWpTotal(e.target.value)}
                  placeholder="e.g. 200"
                  aria-label="Total value, e.g. 200"
                />
              </div>
            </div>
          )}

          {/* ── Tab 3: % Change ── */}
          {activeTab === 2 && (
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 mb-6">
              <div className="flex-1">
                <label
                  htmlFor="pc-from"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  From
                </label>
                <input
                  id="pc-from"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  className="input-field"
                  value={pcFrom}
                  onChange={(e) => setPcFrom(e.target.value)}
                  placeholder="e.g. 200"
                  aria-label="Starting value for percentage change"
                />
              </div>
              <span
                className="hidden sm:flex items-center pb-3 text-slate-400 font-medium select-none"
                aria-hidden="true"
              >
                →
              </span>
              <div className="flex-1">
                <label
                  htmlFor="pc-to"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  To
                </label>
                <input
                  id="pc-to"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  className="input-field"
                  value={pcTo}
                  onChange={(e) => setPcTo(e.target.value)}
                  placeholder="e.g. 230"
                  aria-label="Ending value for percentage change"
                />
              </div>
            </div>
          )}

          {/* ── Result display ── */}
          <div aria-live="polite" aria-atomic="true">
            {result.status === "ok" && (
              <div className="result-display">{result.headline}</div>
            )}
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
          </div>

          {/* ── Step-by-step explanation ── */}
          {result.status === "ok" && (
            <div className="mt-4 bg-slate-50 rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                Step-by-step
              </p>
              {result.steps.map((step, i) => (
                <p key={i} className="text-sm font-mono text-slate-600">
                  {step}
                </p>
              ))}
            </div>
          )}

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
        </div>

        {/* Ad */}
        <div className="mt-8">
          <AdBanner slot="1234567890" format="auto" />
        </div>
      </div>
    </section>
  );
}
