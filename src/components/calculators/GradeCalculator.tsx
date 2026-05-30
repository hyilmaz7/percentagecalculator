"use client";

import { useState, useRef, useEffect } from "react";
import { Copy, Check, Plus, Trash2, ArrowRight, AlertTriangle } from "lucide-react";
import { scoreToPercent, weightedAverage, formatNumber } from "@/lib/calculations";
import AdBanner from "@/components/AdBanner";

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

type ScoreTabResult =
  | { status: "empty" }
  | { status: "error"; message: string }
  | {
      status: "ok";
      percent: number;
      letterGrade: string;
      gpaPoints: number;
      motivation: string;
      copyText: string;
    };

type WeightedTabResult =
  | { status: "empty" }
  | {
      status: "ok";
      percent: number;
      letterGrade: string;
      gpaPoints: number;
      motivation: string;
      weightSum: number;
      validCount: number;
      copyText: string;
    };

interface GradeEntry {
  id: string;
  name: string;
  score: string;
  weight: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Grade scale — mirrors calculations.ts thresholds; used here for UI only
// (colors, next-grade motivation). Math stays in calculations.ts.
// ─────────────────────────────────────────────────────────────────────────────

const GRADE_SCALE = [
  { min: 97, label: "A+" },
  { min: 93, label: "A" },
  { min: 90, label: "A-" },
  { min: 87, label: "B+" },
  { min: 83, label: "B" },
  { min: 80, label: "B-" },
  { min: 77, label: "C+" },
  { min: 73, label: "C" },
  { min: 70, label: "C-" },
  { min: 60, label: "D" },
  { min:  0, label: "F" },
] as const;

function getNextGrade(letter: string): { label: string; min: number } | null {
  const idx = GRADE_SCALE.findIndex((g) => g.label === letter);
  return idx > 0 ? GRADE_SCALE[idx - 1] : null;
}

function gradeColorClasses(letter: string): string {
  switch (letter[0]) {
    case "A": return "bg-green-100 text-green-800 border-green-300";
    case "B": return "bg-blue-100  text-blue-800  border-blue-300";
    case "C": return "bg-yellow-100 text-yellow-800 border-yellow-300";
    case "D": return "bg-orange-100 text-orange-800 border-orange-300";
    case "F": return "bg-red-100   text-red-800   border-red-300";
    default:  return "bg-slate-100  text-slate-800  border-slate-300";
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Default weighted entries (weights sum to 100%)
// ─────────────────────────────────────────────────────────────────────────────

const INITIAL_ENTRIES: GradeEntry[] = [
  { id: "1", name: "Midterm Exam",  score: "78", weight: "30" },
  { id: "2", name: "Final Exam",    score: "85", weight: "40" },
  { id: "3", name: "Homework",      score: "95", weight: "30" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Compute functions
// ─────────────────────────────────────────────────────────────────────────────

function computeScoreToGrade(scoreStr: string, outOfStr: string): ScoreTabResult {
  if (!scoreStr.trim() || !outOfStr.trim()) return { status: "empty" };

  const score = parseFloat(scoreStr);
  const outOf = parseFloat(outOfStr);

  if (Number.isNaN(score) || Number.isNaN(outOf)) {
    return { status: "error", message: "Please enter valid numbers" };
  }
  if (outOf <= 0) return { status: "error", message: "\"Out of\" must be greater than 0" };
  if (score < 0) return { status: "error", message: "Score cannot be negative" };
  if (score > outOf) return { status: "error", message: "Score cannot exceed the total points" };

  const { percent, letterGrade, gpaPoints } = scoreToPercent(score, outOf);

  const next = getNextGrade(letterGrade);
  let motivation: string;

  if (!next) {
    motivation = "Perfect — you've reached the highest grade!";
  } else {
    const rawPoints = (next.min / 100) * outOf - score;
    const pts = Math.ceil(rawPoints);
    motivation =
      pts <= 0
        ? `You're right at the ${letterGrade} threshold!`
        : `Need ${pts} more point${pts === 1 ? "" : "s"} to reach ${next.label} (${next.min}%)`;
  }

  return {
    status: "ok",
    percent,
    letterGrade,
    gpaPoints,
    motivation,
    copyText: `Score: ${formatNumber(score)}/${formatNumber(outOf)} = ${formatNumber(percent, 1)}% — ${letterGrade} (GPA ${formatNumber(gpaPoints, 1)})`,
  };
}

function computeWeightedAvg(entries: GradeEntry[]): WeightedTabResult {
  const valid = entries.filter((e) => {
    const s = parseFloat(e.score);
    const w = parseFloat(e.weight);
    return !Number.isNaN(s) && !Number.isNaN(w) && s >= 0 && s <= 100 && w > 0;
  });

  if (valid.length === 0) return { status: "empty" };

  const avg = weightedAverage(
    valid.map((e) => ({ score: parseFloat(e.score), weight: parseFloat(e.weight) }))
  );

  // scoreToPercent(x, 100) maps a 0-100 percentage directly to grade + GPA
  const { letterGrade, gpaPoints } = scoreToPercent(avg, 100);

  const weightSum = entries.reduce((sum, e) => {
    const w = parseFloat(e.weight);
    return sum + (Number.isNaN(w) || w < 0 ? 0 : w);
  }, 0);

  const next = getNextGrade(letterGrade);
  let motivation: string;

  if (!next) {
    motivation = "Outstanding — you've reached the highest grade!";
  } else {
    const gap = Math.ceil((next.min - avg) * 10) / 10;
    motivation =
      gap <= 0
        ? `You're right at the ${letterGrade} threshold!`
        : `Raise your average by ${formatNumber(gap, 1)} percentage point${gap === 1 ? "" : "s"} to reach ${next.label}`;
  }

  return {
    status: "ok",
    percent: avg,
    letterGrade,
    gpaPoints,
    motivation,
    weightSum,
    validCount: valid.length,
    copyText: `Weighted average: ${formatNumber(avg, 1)}% — ${letterGrade} (GPA ${formatNumber(gpaPoints, 1)}) based on ${valid.length} assignment${valid.length === 1 ? "" : "s"}`,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// LetterBadge
// ─────────────────────────────────────────────────────────────────────────────

function LetterBadge({ letter }: { letter: string }) {
  return (
    <div
      className={`inline-flex items-center justify-center w-20 h-20 rounded-2xl border-2 text-3xl font-black shrink-0 ${gradeColorClasses(letter)}`}
      aria-label={`Letter grade: ${letter}`}
    >
      {letter}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GradeResultCard — shared display for both tabs
// ─────────────────────────────────────────────────────────────────────────────

function GradeResultCard({
  percent,
  letterGrade,
  gpaPoints,
  motivation,
  extra,
}: {
  percent: number;
  letterGrade: string;
  gpaPoints: number;
  motivation: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 mb-4">
        <LetterBadge letter={letterGrade} />
        <div className="text-center sm:text-left">
          <p className="text-5xl font-black text-slate-900 leading-none tabular-nums">
            {formatNumber(percent, 1)}%
          </p>
          <p className="text-base text-slate-500 mt-2">
            GPA:{" "}
            <strong className="text-slate-800">{formatNumber(gpaPoints, 1)}</strong>
          </p>
        </div>
      </div>

      {extra}

      <div className="flex items-start gap-2.5 bg-white rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600 mt-3">
        <ArrowRight
          className="h-4 w-4 text-blue-500 mt-0.5 shrink-0"
          aria-hidden="true"
        />
        <span>{motivation}</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Row validation helpers
// ─────────────────────────────────────────────────────────────────────────────

function fieldError(val: string, min = 0, max = 100): boolean {
  if (!val.trim()) return false;
  const n = parseFloat(val);
  return Number.isNaN(n) || n < min || n > max;
}


// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

const TABS = [
  { label: "Score to Grade", shortLabel: "Score" },
  { label: "Weighted Average", shortLabel: "Weighted" },
] as const;

export default function GradeCalculator() {
  const [activeTab, setActiveTab] = useState(0);

  // Tab 1 — Score to Grade
  const [score, setScore] = useState("");
  const [outOf, setOutOf] = useState("100");

  // Tab 2 — Weighted Average
  const [entries, setEntries] = useState<GradeEntry[]>(INITIAL_ENTRIES);
  const nextId = useRef(INITIAL_ENTRIES.length + 1);

  // Copy state
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (copyTimer.current) clearTimeout(copyTimer.current); }, []);

  // Results
  const scoreResult = computeScoreToGrade(score, outOf);
  const weightedResult = computeWeightedAvg(entries);
  const activeResult = activeTab === 0 ? scoreResult : weightedResult;

  function handleCopy() {
    if (activeResult.status !== "ok") return;
    navigator.clipboard.writeText(activeResult.copyText).then(() => {
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    });
  }

  function addEntry() {
    setEntries((prev) => [
      ...prev,
      { id: String(nextId.current++), name: "", score: "", weight: "" },
    ]);
  }

  function removeEntry(id: string) {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  function updateEntry(id: string, field: keyof Omit<GradeEntry, "id">, value: string) {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  }

  return (
    <section id="grade" aria-labelledby="grade-heading">
      <div className="calculator-card">
        {/* Header */}
        <h2 id="grade-heading" className="text-2xl font-bold text-slate-900 mb-1">
          Grade Calculator
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          Convert scores to letter grades, or calculate a weighted course average.
        </p>

        {/* Tab bar */}
        <div
          role="tablist"
          aria-label="Grade calculator mode"
          className="flex border-b border-slate-200 mb-6 -mx-6 px-6 overflow-x-auto"
        >
          {TABS.map((tab, i) => (
            <button
              key={i}
              role="tab"
              id={`grade-tab-${i}`}
              aria-selected={activeTab === i}
              aria-controls={`grade-panel-${i}`}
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

        {/* ═══ TAB 1: SCORE TO GRADE ═══ */}
        {activeTab === 0 && (
          <div role="tabpanel" id="grade-panel-0" aria-labelledby="grade-tab-0">
            <div className="flex flex-col sm:flex-row sm:items-end gap-3 mb-6">
              <div className="flex-1">
                <label
                  htmlFor="g-score"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Score
                </label>
                <input
                  id="g-score"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  min="0"
                  className="input-field"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  placeholder="e.g. 87"
                  aria-label="Score achieved"
                />
              </div>
              <span
                className="hidden sm:flex items-center pb-3 text-slate-400 font-medium select-none"
                aria-hidden="true"
              >
                out of
              </span>
              <div className="flex-1">
                <label
                  htmlFor="g-outof"
                  className="block text-sm font-semibold text-slate-700 mb-1"
                >
                  Out of
                </label>
                <input
                  id="g-outof"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  min="0.01"
                  className="input-field"
                  value={outOf}
                  onChange={(e) => setOutOf(e.target.value)}
                  placeholder="e.g. 100"
                  aria-label="Total points possible"
                />
              </div>
            </div>

            <div aria-live="polite" aria-atomic="true">
              {scoreResult.status === "error" && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-r-xl text-sm font-medium text-red-600">
                  {scoreResult.message}
                </div>
              )}
              {scoreResult.status === "empty" && (
                <div className="bg-slate-50 border-l-4 border-slate-200 p-4 rounded-r-xl text-slate-400">
                  Enter a score to see your grade
                </div>
              )}
              {scoreResult.status === "ok" && (
                <GradeResultCard
                  percent={scoreResult.percent}
                  letterGrade={scoreResult.letterGrade}
                  gpaPoints={scoreResult.gpaPoints}
                  motivation={scoreResult.motivation}
                />
              )}
            </div>
          </div>
        )}

        {/* ═══ TAB 2: WEIGHTED AVERAGE ═══ */}
        {activeTab === 1 && (
          <div role="tabpanel" id="grade-panel-1" aria-labelledby="grade-tab-1">
            {/* Column headers — desktop only */}
            <div className="hidden sm:grid sm:grid-cols-[minmax(0,2fr)_96px_96px_40px] gap-2 px-0.5 mb-1.5">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                Assignment
              </span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide text-center">
                Score %
              </span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide text-center">
                Weight %
              </span>
              <span />
            </div>

            {/* Entry rows */}
            <div className="space-y-2 mb-4" role="list" aria-label="Grade entries">
              {entries.map((entry, idx) => {
                const scoreErr = fieldError(entry.score);
                const weightErr = fieldError(entry.weight);
                const isDimmed = entry.score === "" && entry.weight === "" && entry.name === "";

                return (
                  <div
                    key={entry.id}
                    role="listitem"
                    className={[
                      "grid grid-cols-[minmax(0,1fr)_72px_72px_36px] sm:grid-cols-[minmax(0,2fr)_96px_96px_40px] gap-2 items-center",
                      isDimmed ? "opacity-50" : "",
                    ].join(" ")}
                  >
                    {/* Name */}
                    <input
                      type="text"
                      className="input-field text-sm"
                      value={entry.name}
                      onChange={(e) => updateEntry(entry.id, "name", e.target.value)}
                      placeholder={`Assignment ${idx + 1}`}
                      aria-label={`Assignment ${idx + 1} name`}
                    />

                    {/* Score */}
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        inputMode="decimal"
                        min="0"
                        max="100"
                        className={[
                          "input-field px-2 pr-5 text-sm text-center tabular-nums",
                          scoreErr ? "border-red-400 focus:ring-red-400" : "",
                        ].join(" ")}
                        value={entry.score}
                        onChange={(e) => updateEntry(entry.id, "score", e.target.value)}
                        placeholder="—"
                        aria-label={`Score for assignment ${idx + 1}, 0 to 100`}
                        aria-invalid={scoreErr}
                      />
                      <span
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none"
                        aria-hidden="true"
                      >
                        %
                      </span>
                    </div>

                    {/* Weight */}
                    <div className="relative">
                      <input
                        type="number"
                        step="any"
                        inputMode="decimal"
                        min="0"
                        max="100"
                        className={[
                          "input-field px-2 pr-5 text-sm text-center tabular-nums",
                          weightErr ? "border-red-400 focus:ring-red-400" : "",
                        ].join(" ")}
                        value={entry.weight}
                        onChange={(e) => updateEntry(entry.id, "weight", e.target.value)}
                        placeholder="—"
                        aria-label={`Weight for assignment ${idx + 1}, 0 to 100`}
                        aria-invalid={weightErr}
                      />
                      <span
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none"
                        aria-hidden="true"
                      >
                        %
                      </span>
                    </div>

                    {/* Remove */}
                    <button
                      type="button"
                      onClick={() => removeEntry(entry.id)}
                      disabled={entries.length === 1}
                      aria-label={`Remove ${entry.name || `assignment ${idx + 1}`}`}
                      className="flex items-center justify-center h-10 w-10 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Footer: Add button + weight sum */}
            <div className="flex items-center justify-between mb-5">
              <button
                type="button"
                onClick={addEntry}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold text-blue-600 hover:bg-blue-50 transition-colors"
                aria-label="Add a new assignment row"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add assignment
              </button>

              {/* Weight sum indicator */}
              {weightedResult.status === "ok" && (
                <div
                  className={[
                    "flex items-center gap-1.5 text-sm font-medium",
                    Math.abs(weightedResult.weightSum - 100) < 0.01
                      ? "text-green-600"
                      : "text-amber-600",
                  ].join(" ")}
                >
                  {Math.abs(weightedResult.weightSum - 100) >= 0.01 && (
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  )}
                  Weights: {formatNumber(weightedResult.weightSum, 1)}%
                </div>
              )}
            </div>

            {/* Weight warning */}
            {weightedResult.status === "ok" &&
              Math.abs(weightedResult.weightSum - 100) >= 0.01 && (
                <div className="mb-4 flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700">
                  <AlertTriangle
                    className="h-4 w-4 mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    Weights add up to{" "}
                    <strong>{formatNumber(weightedResult.weightSum, 1)}%</strong>, not
                    100%. The result is still calculated proportionally, but double-check
                    your weights for accuracy.
                  </span>
                </div>
              )}

            {/* Result */}
            <div aria-live="polite" aria-atomic="true">
              {weightedResult.status === "empty" && (
                <div className="bg-slate-50 border-l-4 border-slate-200 p-4 rounded-r-xl text-slate-400">
                  Fill in at least one assignment with a valid score and weight
                </div>
              )}
              {weightedResult.status === "ok" && (
                <GradeResultCard
                  percent={weightedResult.percent}
                  letterGrade={weightedResult.letterGrade}
                  gpaPoints={weightedResult.gpaPoints}
                  motivation={weightedResult.motivation}
                  extra={
                    <p className="text-xs text-slate-400 mb-1">
                      Based on {weightedResult.validCount} assignment
                      {weightedResult.validCount === 1 ? "" : "s"}
                    </p>
                  }
                />
              )}
            </div>
          </div>
        )}

        {/* Copy button */}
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
          <AdBanner slot="5544332211" format="auto" />
        </div>
      </div>
    </section>
  );
}
