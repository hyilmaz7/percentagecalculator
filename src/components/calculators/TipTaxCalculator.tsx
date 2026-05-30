"use client";

import { useState, useRef, useEffect } from "react";
import { Copy, Check, Minus, Plus } from "lucide-react";
import {
  calculateTip,
  addTax,
  removeTax,
  formatNumber,
} from "@/lib/calculations";
import AdBanner from "@/components/AdBanner";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type TipResult =
  | { status: "empty" }
  | { status: "error"; message: string }
  | {
      status: "ok";
      billAmount: number;
      tipPercent: number;
      tipTotal: number;
      tipPerPerson: number;
      billPerPerson: number;
      grandTotal: number;
      totalPerPerson: number;
      numPeople: number;
      copyText: string;
    };

type TaxResult =
  | { status: "empty" }
  | { status: "error"; message: string }
  | {
      status: "ok";
      inputLabel: string;
      inputValue: number;
      taxPercent: number;
      taxAmount: number;
      resultLabel: string;
      resultValue: number;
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
// Quick-select presets
// ─────────────────────────────────────────────────────────────────────────────

const TIP_PRESETS = ["10", "15", "18", "20", "25"] as const;
const TAX_PRESETS = ["0", "5", "6", "8", "10"] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Compute functions
// ─────────────────────────────────────────────────────────────────────────────

function computeTip(
  billStr: string,
  tipStr: string,
  peopleStr: string
): TipResult {
  if (!billStr.trim() || !tipStr.trim()) return { status: "empty" };

  const bill = parseField(billStr);
  const tip = parseField(tipStr);
  const people = Math.max(1, parseInt(peopleStr) || 1);

  if (Number.isNaN(bill) || Number.isNaN(tip)) {
    return { status: "error", message: "Please enter valid numbers" };
  }
  if (bill < 0) return { status: "error", message: "Bill amount cannot be negative" };
  if (tip < 0) return { status: "error", message: "Tip percentage cannot be negative" };

  const { tipTotal, tipPerPerson, totalPerPerson, grandTotal } = calculateTip(
    bill,
    tip,
    people
  );
  const billPerPerson = bill / people;

  const copyText =
    people > 1
      ? `Tip (${formatNumber(tip)}%): ${formatDollars(tipTotal)} | Grand total: ${formatDollars(grandTotal)} | Each of ${people} people pays ${formatDollars(totalPerPerson)}`
      : `Tip (${formatNumber(tip)}%): ${formatDollars(tipTotal)} | Grand total: ${formatDollars(grandTotal)}`;

  return {
    status: "ok",
    billAmount: bill,
    tipPercent: tip,
    tipTotal,
    tipPerPerson,
    billPerPerson,
    grandTotal,
    totalPerPerson,
    numPeople: people,
    copyText,
  };
}

function computeTax(
  priceStr: string,
  taxStr: string,
  op: "add" | "remove"
): TaxResult {
  if (!priceStr.trim() || !taxStr.trim()) return { status: "empty" };

  const price = parseField(priceStr);
  const tax = parseField(taxStr);

  if (Number.isNaN(price) || Number.isNaN(tax)) {
    return { status: "error", message: "Please enter valid numbers" };
  }
  if (price < 0) return { status: "error", message: "Price cannot be negative" };
  if (tax < 0) return { status: "error", message: "Tax rate cannot be negative" };

  if (op === "add") {
    const { taxAmount, totalPrice } = addTax(price, tax);
    return {
      status: "ok",
      inputLabel: "Pre-tax price",
      inputValue: price,
      taxPercent: tax,
      taxAmount,
      resultLabel: "Total with Tax",
      resultValue: totalPrice,
      copyText: `Total with ${formatNumber(tax)}% tax: ${formatDollars(totalPrice)} (tax: ${formatDollars(taxAmount)}, pre-tax: ${formatDollars(price)})`,
    };
  } else {
    const { originalPrice: preTax, taxAmount } = removeTax(price, tax);
    if (!Number.isFinite(preTax) || Number.isNaN(preTax)) {
      return { status: "error", message: "Invalid tax rate — cannot divide by zero" };
    }
    return {
      status: "ok",
      inputLabel: "Total with tax",
      inputValue: price,
      taxPercent: tax,
      taxAmount,
      resultLabel: "Pre-tax Price",
      resultValue: preTax,
      copyText: `Pre-tax price: ${formatDollars(preTax)} (tax ${formatNumber(tax)}%: ${formatDollars(taxAmount)}, total: ${formatDollars(price)})`,
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// QuickSelect — shared between tip and tax
// ─────────────────────────────────────────────────────────────────────────────

const BTN_BASE =
  "px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500";
const BTN_ACTIVE = "bg-blue-600 text-white";
const BTN_INACTIVE = "bg-slate-100 text-slate-600 hover:bg-slate-200";

function QuickSelect({
  presets,
  mode,
  onMode,
  customValue,
  onCustomValue,
  customPlaceholder,
  inputId,
}: {
  presets: readonly string[];
  mode: string;
  onMode: (m: string) => void;
  customValue: string;
  onCustomValue: (v: string) => void;
  customPlaceholder: string;
  inputId: string;
}) {
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Quick-select percentage">
        {presets.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onMode(p)}
            aria-pressed={mode === p}
            className={`${BTN_BASE} ${mode === p ? BTN_ACTIVE : BTN_INACTIVE}`}
          >
            {p}%
          </button>
        ))}
        <button
          type="button"
          onClick={() => onMode("custom")}
          aria-pressed={mode === "custom"}
          className={`${BTN_BASE} ${mode === "custom" ? BTN_ACTIVE : BTN_INACTIVE}`}
        >
          Custom
        </button>
      </div>
      {mode === "custom" && (
        <div className="relative mt-3 w-36">
          <input
            id={inputId}
            type="number"
            step="any"
            inputMode="decimal"
            min="0"
            className="input-field pr-8"
            value={customValue}
            onChange={(e) => onCustomValue(e.target.value)}
            placeholder={customPlaceholder}
            aria-label="Custom percentage value"
            autoFocus
          />
          <span
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium pointer-events-none"
            aria-hidden="true"
          >
            %
          </span>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ReceiptTable — tip summary output
// ─────────────────────────────────────────────────────────────────────────────

function ReceiptTable({ r }: { r: Extract<TipResult, { status: "ok" }> }) {
  const showPerPerson = r.numPeople > 1;

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200">
      <table className="w-full text-sm" aria-label="Tip calculation summary">
        <thead>
          <tr className="bg-slate-800 text-slate-200">
            <th className="text-left px-4 py-2.5 font-semibold text-xs uppercase tracking-wide">
              Item
            </th>
            <th className="text-right px-4 py-2.5 font-semibold text-xs uppercase tracking-wide">
              Total
            </th>
            {showPerPerson && (
              <th className="text-right px-4 py-2.5 font-semibold text-xs uppercase tracking-wide">
                Per Person
              </th>
            )}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-slate-100">
          <tr>
            <td className="px-4 py-3 text-slate-600">
              Tip ({formatNumber(r.tipPercent)}%)
            </td>
            <td className="px-4 py-3 text-right font-mono text-slate-800">
              {formatDollars(r.tipTotal)}
            </td>
            {showPerPerson && (
              <td className="px-4 py-3 text-right font-mono text-slate-800">
                {formatDollars(r.tipPerPerson)}
              </td>
            )}
          </tr>
          <tr>
            <td className="px-4 py-3 text-slate-600">Bill</td>
            <td className="px-4 py-3 text-right font-mono text-slate-800">
              {formatDollars(r.billAmount)}
            </td>
            {showPerPerson && (
              <td className="px-4 py-3 text-right font-mono text-slate-800">
                {formatDollars(r.billPerPerson)}
              </td>
            )}
          </tr>
        </tbody>
        <tfoot>
          <tr className="bg-slate-50 border-t-2 border-slate-300">
            <td className="px-4 py-3 font-bold text-slate-900">Grand Total</td>
            <td className="px-4 py-3 text-right font-bold font-mono text-slate-900 text-base">
              {formatDollars(r.grandTotal)}
            </td>
            {showPerPerson && (
              <td className="px-4 py-3 text-right font-bold font-mono text-slate-900 text-base">
                {formatDollars(r.totalPerPerson)}
              </td>
            )}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TaxResultCard
// ─────────────────────────────────────────────────────────────────────────────

function TaxResultCard({ r }: { r: Extract<TaxResult, { status: "ok" }> }) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
        {r.resultLabel}
      </p>
      <p className="text-4xl font-bold font-mono text-slate-900 mb-4">
        {formatDollars(r.resultValue)}
      </p>
      <div className="border-t border-slate-200 pt-3 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">{r.inputLabel}</span>
          <span className="font-mono font-medium text-slate-800">
            {formatDollars(r.inputValue)}
          </span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Tax ({formatNumber(r.taxPercent)}%)</span>
          <span className="font-mono font-medium text-slate-800">
            {formatDollars(r.taxAmount)}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Tab definitions
// ─────────────────────────────────────────────────────────────────────────────

const TABS = [
  { label: "Tip Calculator", shortLabel: "Tip" },
  { label: "Tax Calculator", shortLabel: "Tax" },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function TipTaxCalculator() {
  const [activeTab, setActiveTab] = useState(0);

  // Tip inputs
  const [bill, setBill] = useState("");
  const [tipMode, setTipMode] = useState("15");
  const [customTip, setCustomTip] = useState("");
  const [people, setPeople] = useState("1");

  // Tax inputs
  const [price, setPrice] = useState("");
  const [taxMode, setTaxMode] = useState("8");
  const [customTax, setCustomTax] = useState("");
  const [taxOp, setTaxOp] = useState<"add" | "remove">("add");

  // Copy state
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  // Effective percentages
  const effectiveTip = tipMode === "custom" ? customTip : tipMode;
  const effectiveTax = taxMode === "custom" ? customTax : taxMode;

  // Results
  const tipResult = computeTip(bill, effectiveTip, people);
  const taxResult = computeTax(price, effectiveTax, taxOp);
  const activeResult = activeTab === 0 ? tipResult : taxResult;

  function handleCopy() {
    if (activeResult.status !== "ok") return;
    navigator.clipboard.writeText(activeResult.copyText).then(() => {
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    });
  }

  function adjustPeople(delta: number) {
    const current = Math.max(1, parseInt(people) || 1);
    setPeople(Math.min(99, Math.max(1, current + delta)).toString());
  }

  return (
    <section id="tip-tax" aria-labelledby="tiptax-heading">
      <div className="calculator-card">
        {/* Header */}
        <h2
          id="tiptax-heading"
          className="text-2xl font-bold text-slate-900 mb-1"
        >
          Tip &amp; Tax Calculator
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          Split bills and calculate tax forwards or backwards.
        </p>

        {/* Tab bar */}
        <div
          role="tablist"
          aria-label="Calculator mode"
          className="flex border-b border-slate-200 mb-6 -mx-6 px-6"
        >
          {TABS.map((tab, i) => (
            <button
              key={i}
              role="tab"
              id={`tiptax-tab-${i}`}
              aria-selected={activeTab === i}
              aria-controls={`tiptax-panel-${i}`}
              onClick={() => setActiveTab(i)}
              className={[
                "shrink-0 px-5 py-3 text-sm font-medium border-b-2 -mb-px transition-colors",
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

        {/* ═══ TAB 1: TIP CALCULATOR ═══ */}
        {activeTab === 0 && (
          <div
            role="tabpanel"
            id="tiptax-panel-0"
            aria-labelledby="tiptax-tab-0"
          >
            {/* Bill amount */}
            <div className="mb-5">
              <label
                htmlFor="tip-bill"
                className="block text-sm font-semibold text-slate-700 mb-1"
              >
                Bill Amount
              </label>
              <div className="relative w-full sm:w-56">
                <span
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium pointer-events-none"
                  aria-hidden="true"
                >
                  $
                </span>
                <input
                  id="tip-bill"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  min="0"
                  className="input-field pl-7"
                  value={bill}
                  onChange={(e) => setBill(e.target.value)}
                  placeholder="e.g. 85.00"
                  aria-label="Bill amount in dollars"
                />
              </div>
            </div>

            {/* Tip % quick-select */}
            <div className="mb-5">
              <p className="text-sm font-semibold text-slate-700 mb-2">
                Tip Percentage
              </p>
              <QuickSelect
                presets={TIP_PRESETS}
                mode={tipMode}
                onMode={setTipMode}
                customValue={customTip}
                onCustomValue={setCustomTip}
                customPlaceholder="e.g. 22"
                inputId="tip-custom"
              />
            </div>

            {/* Number of people */}
            <div className="mb-6">
              <p className="text-sm font-semibold text-slate-700 mb-2">
                Splitting Between
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => adjustPeople(-1)}
                  disabled={parseInt(people) <= 1}
                  aria-label="Decrease number of people"
                  className="h-10 w-10 flex items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="1"
                    max="99"
                    inputMode="numeric"
                    className="w-14 text-center border border-slate-300 rounded-lg px-2 py-2 text-lg font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={people}
                    onChange={(e) => setPeople(e.target.value)}
                    aria-label="Number of people splitting the bill"
                  />
                  <span className="text-sm text-slate-500">
                    {parseInt(people) === 1 ? "person" : "people"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => adjustPeople(1)}
                  disabled={parseInt(people) >= 99}
                  aria-label="Increase number of people"
                  className="h-10 w-10 flex items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Result */}
            <div aria-live="polite" aria-atomic="true">
              {tipResult.status === "error" && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-xl text-sm font-medium text-red-600">
                  {tipResult.message}
                </div>
              )}
              {tipResult.status === "empty" && (
                <div className="bg-slate-50 border-l-4 border-slate-200 p-4 rounded-r-xl text-slate-400">
                  Enter a bill amount to see the breakdown
                </div>
              )}
              {tipResult.status === "ok" && <ReceiptTable r={tipResult} />}
            </div>
          </div>
        )}

        {/* ═══ TAB 2: TAX CALCULATOR ═══ */}
        {activeTab === 1 && (
          <div
            role="tabpanel"
            id="tiptax-panel-1"
            aria-labelledby="tiptax-tab-1"
          >
            {/* Add / Remove toggle */}
            <div className="mb-5">
              <p className="text-sm font-semibold text-slate-700 mb-2">Mode</p>
              <div
                className="inline-flex rounded-lg bg-slate-100 p-1 gap-1"
                role="group"
                aria-label="Tax calculation mode"
              >
                <button
                  type="button"
                  onClick={() => setTaxOp("add")}
                  aria-pressed={taxOp === "add"}
                  className={[
                    "px-4 py-2 rounded-md text-sm font-semibold transition-all",
                    taxOp === "add"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-500 hover:text-slate-700",
                  ].join(" ")}
                >
                  Add tax
                </button>
                <button
                  type="button"
                  onClick={() => setTaxOp("remove")}
                  aria-pressed={taxOp === "remove"}
                  className={[
                    "px-4 py-2 rounded-md text-sm font-semibold transition-all",
                    taxOp === "remove"
                      ? "bg-white text-blue-600 shadow-sm"
                      : "text-slate-500 hover:text-slate-700",
                  ].join(" ")}
                >
                  Remove tax
                </button>
              </div>
            </div>

            {/* Price input — label changes with mode */}
            <div className="mb-5">
              <label
                htmlFor="tax-price"
                className="block text-sm font-semibold text-slate-700 mb-1"
              >
                {taxOp === "add" ? "Price (before tax)" : "Total (with tax)"}
              </label>
              <div className="relative w-full sm:w-56">
                <span
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium pointer-events-none"
                  aria-hidden="true"
                >
                  $
                </span>
                <input
                  id="tax-price"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  min="0"
                  className="input-field pl-7"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 100.00"
                  aria-label={
                    taxOp === "add"
                      ? "Price in dollars before tax"
                      : "Total price in dollars including tax"
                  }
                />
              </div>
            </div>

            {/* Tax rate quick-select */}
            <div className="mb-6">
              <p className="text-sm font-semibold text-slate-700 mb-2">
                Tax Rate
              </p>
              <QuickSelect
                presets={TAX_PRESETS}
                mode={taxMode}
                onMode={setTaxMode}
                customValue={customTax}
                onCustomValue={setCustomTax}
                customPlaceholder="e.g. 7.25"
                inputId="tax-custom"
              />
            </div>

            {/* Result */}
            <div aria-live="polite" aria-atomic="true">
              {taxResult.status === "error" && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-xl text-sm font-medium text-red-600">
                  {taxResult.message}
                </div>
              )}
              {taxResult.status === "empty" && (
                <div className="bg-slate-50 border-l-4 border-slate-200 p-4 rounded-r-xl text-slate-400">
                  Enter a price to see the tax breakdown
                </div>
              )}
              {taxResult.status === "ok" && <TaxResultCard r={taxResult} />}
            </div>
          </div>
        )}

        {/* Copy button — shown for whichever tab is active */}
        {activeResult.status === "ok" && (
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

        {/* Ad */}
        <div className="mt-8">
          <AdBanner slot="1122334455" format="auto" />
        </div>
      </div>
    </section>
  );
}
