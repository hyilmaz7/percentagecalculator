"use client";

import { useState, useRef, useEffect } from "react";
import { Copy, Check, Info, TrendingUp, TrendingDown } from "lucide-react";
import {
  markupPercent,
  markupPrice,
  grossMargin,
  costFromMargin,
  formatNumber,
} from "@/lib/calculations";
import AdBanner from "@/components/AdBanner";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type ModeResult =
  | { status: "empty" }
  | { status: "error"; message: string }
  | {
      status: "ok";
      primaryLabel: string;
      primaryValue: string;
      cost: number;
      sellPrice: number;
      profit: number;
      markupPct: number;
      marginPct: number;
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

function fmtPct(n: number): string {
  return Number.isFinite(n) && !Number.isNaN(n) ? `${formatNumber(n)}%` : "—";
}

function parseField(s: string): number {
  return parseFloat(s.trim());
}

// ─────────────────────────────────────────────────────────────────────────────
// Compute functions — one per mode, all returning ModeResult
// ─────────────────────────────────────────────────────────────────────────────

function computeMarkupPct(costStr: string, sellStr: string): ModeResult {
  if (!costStr.trim() || !sellStr.trim()) return { status: "empty" };
  const cost = parseField(costStr);
  const sell = parseField(sellStr);
  if (Number.isNaN(cost) || Number.isNaN(sell)) {
    return { status: "error", message: "Please enter valid numbers" };
  }
  if (cost <= 0) return { status: "error", message: "Cost must be greater than $0" };
  if (sell < 0) return { status: "error", message: "Sell price cannot be negative" };

  const mu = markupPercent(cost, sell);
  const mg = grossMargin(cost, sell);
  const profit = sell - cost;

  return {
    status: "ok",
    primaryLabel: "Markup",
    primaryValue: fmtPct(mu),
    cost, sellPrice: sell, profit,
    markupPct: mu, marginPct: mg,
    copyText: `Markup: ${fmtPct(mu)} | Gross margin: ${fmtPct(mg)} | Profit: ${formatDollars(profit)} | Sell: ${formatDollars(sell)}`,
  };
}

function computeSellPrice(costStr: string, markupStr: string): ModeResult {
  if (!costStr.trim() || !markupStr.trim()) return { status: "empty" };
  const cost = parseField(costStr);
  const mu = parseField(markupStr);
  if (Number.isNaN(cost) || Number.isNaN(mu)) {
    return { status: "error", message: "Please enter valid numbers" };
  }
  if (cost <= 0) return { status: "error", message: "Cost must be greater than $0" };

  const sell = markupPrice(cost, mu);
  const mg = grossMargin(cost, sell);
  const profit = sell - cost;

  return {
    status: "ok",
    primaryLabel: "Sell Price",
    primaryValue: formatDollars(sell),
    cost, sellPrice: sell, profit,
    markupPct: mu, marginPct: mg,
    copyText: `Sell price: ${formatDollars(sell)} | Markup: ${fmtPct(mu)} | Gross margin: ${fmtPct(mg)} | Profit: ${formatDollars(profit)}`,
  };
}

function computeGrossMarginPct(costStr: string, sellStr: string): ModeResult {
  if (!costStr.trim() || !sellStr.trim()) return { status: "empty" };
  const cost = parseField(costStr);
  const sell = parseField(sellStr);
  if (Number.isNaN(cost) || Number.isNaN(sell)) {
    return { status: "error", message: "Please enter valid numbers" };
  }
  if (sell <= 0) return { status: "error", message: "Sell price must be greater than $0" };
  if (cost < 0) return { status: "error", message: "Cost cannot be negative" };

  const mg = grossMargin(cost, sell);
  const mu = cost > 0 ? markupPercent(cost, sell) : NaN;
  const profit = sell - cost;

  return {
    status: "ok",
    primaryLabel: "Gross Margin",
    primaryValue: fmtPct(mg),
    cost, sellPrice: sell, profit,
    markupPct: mu, marginPct: mg,
    copyText: `Gross margin: ${fmtPct(mg)} | Markup: ${fmtPct(mu)} | Profit: ${formatDollars(profit)} | Sell: ${formatDollars(sell)}`,
  };
}

function computeFindCost(sellStr: string, marginStr: string): ModeResult {
  if (!sellStr.trim() || !marginStr.trim()) return { status: "empty" };
  const sell = parseField(sellStr);
  const mg = parseField(marginStr);
  if (Number.isNaN(sell) || Number.isNaN(mg)) {
    return { status: "error", message: "Please enter valid numbers" };
  }
  if (sell <= 0) return { status: "error", message: "Sell price must be greater than $0" };
  if (mg >= 100) return { status: "error", message: "Gross margin must be less than 100%" };

  const cost = costFromMargin(sell, mg);
  if (!Number.isFinite(cost) || Number.isNaN(cost)) {
    return { status: "error", message: "Cannot compute — check your inputs" };
  }
  const mu = cost > 0 ? markupPercent(cost, sell) : NaN;
  const profit = sell - cost;

  return {
    status: "ok",
    primaryLabel: "Cost",
    primaryValue: formatDollars(cost),
    cost, sellPrice: sell, profit,
    markupPct: mu, marginPct: mg,
    copyText: `Cost: ${formatDollars(cost)} | Markup: ${fmtPct(mu)} | Gross margin: ${fmtPct(mg)} | Profit: ${formatDollars(profit)}`,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// InfoTooltip
// ─────────────────────────────────────────────────────────────────────────────

function InfoTooltip() {
  return (
    <span className="relative inline-flex items-center group">
      <button
        type="button"
        className="flex items-center text-slate-400 hover:text-slate-600 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
        aria-label="Difference between markup and margin"
      >
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
      <span
        role="tooltip"
        className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-60 bg-slate-900 text-white text-xs rounded-xl px-3.5 py-2.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity pointer-events-none z-30 leading-relaxed text-center shadow-lg"
      >
        <strong className="block mb-0.5 text-slate-200">Markup vs Margin</strong>
        Markup is profit ÷ cost. Margin is profit ÷ revenue. Same numbers, different bases.
        <span
          className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-slate-900"
          aria-hidden="true"
        />
      </span>
    </span>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ProfitBar
// ─────────────────────────────────────────────────────────────────────────────

function ProfitBar({ cost, sellPrice }: { cost: number; sellPrice: number }) {
  const profit = sellPrice - cost;
  const isLoss = profit < 0;

  let seg1Pct: number, seg2Pct: number;
  let seg1Label: string, seg2Label: string;

  if (!isLoss && sellPrice > 0) {
    seg1Pct = (cost / sellPrice) * 100;
    seg2Pct = (profit / sellPrice) * 100;
    seg1Label = `Cost ${formatDollars(cost)} (${formatNumber(seg1Pct, 1)}%)`;
    seg2Label = `Profit ${formatDollars(profit)} (${formatNumber(seg2Pct, 1)}%)`;
  } else if (isLoss && cost > 0) {
    seg1Pct = (sellPrice / cost) * 100;
    seg2Pct = (Math.abs(profit) / cost) * 100;
    seg1Label = `Revenue ${formatDollars(sellPrice)} (${formatNumber(seg1Pct, 1)}%)`;
    seg2Label = `Loss ${formatDollars(Math.abs(profit))} (${formatNumber(seg2Pct, 1)}%)`;
  } else {
    return null;
  }

  return (
    <div aria-label="Cost and profit visualisation" className="mt-5">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
        Revenue breakdown
      </p>
      <div className="h-7 rounded-full overflow-hidden flex gap-0.5 bg-slate-100">
        <div
          className="bg-slate-400 transition-all duration-500 ease-out"
          style={{ width: `${seg1Pct}%` }}
        />
        <div
          className={`transition-all duration-500 ease-out ${isLoss ? "bg-red-400" : "bg-green-500"}`}
          style={{ width: `${Math.max(seg2Pct, 0)}%` }}
        />
      </div>
      <div className="flex items-center justify-between mt-2 flex-wrap gap-y-1">
        <span className="flex items-center gap-1.5 text-xs text-slate-500">
          <span className="w-2.5 h-2.5 rounded-sm bg-slate-400 inline-block shrink-0" aria-hidden="true" />
          {seg1Label}
        </span>
        <span
          className={`flex items-center gap-1.5 text-xs font-medium ${isLoss ? "text-red-500" : "text-green-600"}`}
        >
          <span
            className={`w-2.5 h-2.5 rounded-sm inline-block shrink-0 ${isLoss ? "bg-red-400" : "bg-green-500"}`}
            aria-hidden="true"
          />
          {seg2Label}
        </span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ResultCard
// ─────────────────────────────────────────────────────────────────────────────

function ResultCard({ r }: { r: Extract<ModeResult, { status: "ok" }> }) {
  const isLoss = r.profit < 0;

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm">
      {/* Dark header — primary result */}
      <div className="bg-slate-900 px-5 py-4">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">
          {r.primaryLabel}
        </p>
        <p className="text-4xl font-black font-mono text-white tabular-nums leading-none">
          {r.primaryValue}
        </p>
      </div>

      <div className="bg-white px-5 py-5 space-y-4">
        {/* Markup % and Margin % side by side */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 rounded-lg px-3.5 py-3">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">
              Markup %
            </p>
            <p className="text-xl font-bold font-mono text-slate-900 tabular-nums">
              {fmtPct(r.markupPct)}
            </p>
          </div>
          <div className="bg-slate-50 rounded-lg px-3.5 py-3">
            <div className="flex items-center gap-1.5 mb-0.5">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                Margin %
              </p>
              <InfoTooltip />
            </div>
            <p className="text-xl font-bold font-mono text-slate-900 tabular-nums">
              {fmtPct(r.marginPct)}
            </p>
          </div>
        </div>

        {/* Profit row */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">
              {isLoss ? "Loss" : "Profit"}
            </p>
            <p
              className={`text-2xl font-bold font-mono tabular-nums ${isLoss ? "text-red-600" : "text-green-700"}`}
            >
              {formatDollars(Math.abs(r.profit))}
            </p>
          </div>
          <div
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold font-mono ${
              isLoss
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {isLoss ? (
              <TrendingDown className="h-4 w-4" aria-hidden="true" />
            ) : (
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            )}
            {isLoss ? "−" : "+"}
            {formatDollars(Math.abs(r.profit))}
          </div>
        </div>

        {/* Profit bar */}
        <ProfitBar cost={r.cost} sellPrice={r.sellPrice} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Mode definitions
// ─────────────────────────────────────────────────────────────────────────────

const MODES = [
  { label: "Markup %",        desc: "Cost + sell → markup" },
  { label: "Sell Price",      desc: "Cost + markup → price" },
  { label: "Gross Margin %",  desc: "Cost + sell → margin" },
  { label: "Find Cost",       desc: "Sell + margin → cost"  },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Shared DollarInput / PercentInput helpers
// ─────────────────────────────────────────────────────────────────────────────

function DollarInput({
  id, label, ariaLabel, value, onChange, placeholder,
}: {
  id: string; label: string; ariaLabel: string;
  value: string; onChange: (v: string) => void; placeholder: string;
}) {
  return (
    <div className="flex-1">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-1">
        {label}
      </label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium pointer-events-none" aria-hidden="true">$</span>
        <input
          id={id} type="number" step="any" inputMode="decimal" min="0"
          className="input-field pl-7" value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder} aria-label={ariaLabel}
        />
      </div>
    </div>
  );
}

function PercentInput({
  id, label, ariaLabel, value, onChange, placeholder,
}: {
  id: string; label: string; ariaLabel: string;
  value: string; onChange: (v: string) => void; placeholder: string;
}) {
  return (
    <div className="flex-1">
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700 mb-1">
        {label}
      </label>
      <div className="relative">
        <input
          id={id} type="number" step="any" inputMode="decimal"
          className="input-field pr-8" value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder} aria-label={ariaLabel}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium pointer-events-none" aria-hidden="true">%</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function MarkupCalculator() {
  const [activeMode, setActiveMode] = useState(0);

  // Modes 0 & 2 share inputs (cost + sell price)
  const [cs_cost, setCs_cost] = useState("");
  const [cs_sell, setCs_sell] = useState("");

  // Mode 1 — Sell Price
  const [sp_cost,   setSp_cost]   = useState("");
  const [sp_markup, setSp_markup] = useState("");

  // Mode 3 — Find Cost
  const [fc_sell,   setFc_sell]   = useState("");
  const [fc_margin, setFc_margin] = useState("");

  // Copy state
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  const result: ModeResult =
    activeMode === 0 ? computeMarkupPct(cs_cost, cs_sell) :
    activeMode === 1 ? computeSellPrice(sp_cost, sp_markup) :
    activeMode === 2 ? computeGrossMarginPct(cs_cost, cs_sell) :
    computeFindCost(fc_sell, fc_margin);

  function handleCopy() {
    if (result.status !== "ok") return;
    navigator.clipboard.writeText(result.copyText).then(() => {
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <section id="markup" aria-labelledby="markup-heading">
      <div className="calculator-card">
        {/* Header */}
        <h2 id="markup-heading" className="text-2xl font-bold text-slate-900 mb-1">
          Markup &amp; Margin Calculator
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          Price your products confidently — see markup, margin, and profit at a glance.
        </p>

        {/* 2×2 mode grid */}
        <div
          className="grid grid-cols-2 gap-2 mb-6"
          role="group"
          aria-label="Calculator mode"
        >
          {MODES.map((mode, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActiveMode(i)}
              aria-pressed={activeMode === i}
              className={[
                "px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl text-left transition-all border-2",
                activeMode === i
                  ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                  : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50",
              ].join(" ")}
            >
              <span className="block text-sm font-bold leading-tight">{mode.label}</span>
              <span
                className={`hidden sm:block text-xs mt-0.5 ${activeMode === i ? "text-slate-400" : "text-slate-400"}`}
              >
                {mode.desc}
              </span>
            </button>
          ))}
        </div>

        {/* ── Inputs — change based on active mode ── */}
        {(activeMode === 0 || activeMode === 2) && (
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <DollarInput
              id="mu-cost" label="Cost Price"
              ariaLabel="Cost price in dollars"
              value={cs_cost} onChange={setCs_cost} placeholder="e.g. 40.00"
            />
            <DollarInput
              id="mu-sell" label="Sell Price"
              ariaLabel="Sell price in dollars"
              value={cs_sell} onChange={setCs_sell} placeholder="e.g. 60.00"
            />
          </div>
        )}

        {activeMode === 1 && (
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <DollarInput
              id="sp-cost" label="Cost Price"
              ariaLabel="Cost price in dollars"
              value={sp_cost} onChange={setSp_cost} placeholder="e.g. 40.00"
            />
            <PercentInput
              id="sp-markup" label="Markup %"
              ariaLabel="Desired markup percentage, e.g. 50 for 50% markup"
              value={sp_markup} onChange={setSp_markup} placeholder="e.g. 50"
            />
          </div>
        )}

        {activeMode === 3 && (
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <DollarInput
              id="fc-sell" label="Sell Price"
              ariaLabel="Sell price in dollars"
              value={fc_sell} onChange={setFc_sell} placeholder="e.g. 60.00"
            />
            <PercentInput
              id="fc-margin" label="Gross Margin %"
              ariaLabel="Target gross margin percentage, must be less than 100"
              value={fc_margin} onChange={setFc_margin} placeholder="e.g. 33.33"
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
              Enter values above to see pricing analysis
            </div>
          )}
          {result.status === "ok" && <ResultCard r={result} />}
        </div>

        {/* Copy button */}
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
                <><Check className="h-4 w-4" aria-hidden="true" /> Copied!</>
              ) : (
                <><Copy className="h-4 w-4" aria-hidden="true" /> Copy result</>
              )}
            </button>
          </div>
        )}

        {/* Ad */}
        <div className="mt-8">
          <AdBanner slot="6677889900" format="auto" />
        </div>
      </div>
    </section>
  );
}
