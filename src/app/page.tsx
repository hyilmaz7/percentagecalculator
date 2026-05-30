"use client";

import { useState, useEffect, useRef } from "react";
import {
  ChevronDown,
  Percent,
  Tag,
  DollarSign,
  GraduationCap,
  TrendingUp,
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AdBanner from "@/components/AdBanner";
import BasicPercentage from "@/components/calculators/BasicPercentage";
import DiscountCalculator from "@/components/calculators/DiscountCalculator";
import TipTaxCalculator from "@/components/calculators/TipTaxCalculator";
import GradeCalculator from "@/components/calculators/GradeCalculator";
import MarkupCalculator from "@/components/calculators/MarkupCalculator";

// ─────────────────────────────────────────────────────────────────────────────
// Types & constants
// ─────────────────────────────────────────────────────────────────────────────

type CalcId = "basic" | "discount" | "tip-tax" | "grade" | "markup";

const CALC_TABS: { id: CalcId; label: string; Icon: React.FC<{ className?: string; "aria-hidden"?: boolean }> }[] = [
  { id: "basic",    label: "Basic %",   Icon: Percent       },
  { id: "discount", label: "Discounts", Icon: Tag           },
  { id: "tip-tax",  label: "Tip & Tax", Icon: DollarSign    },
  { id: "grade",    label: "Grades",    Icon: GraduationCap },
  { id: "markup",   label: "Markup",    Icon: TrendingUp    },
];

const VALID_IDS = CALC_TABS.map((t) => t.id);

function hashToCalcId(hash: string): CalcId {
  const id = hash.replace("#", "") as CalcId;
  return VALID_IDS.includes(id) ? id : "basic";
}

// ─────────────────────────────────────────────────────────────────────────────
// JSON-LD schemas (still rendered as static script tags on first paint)
// ─────────────────────────────────────────────────────────────────────────────

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is a percentage?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A percentage is a number expressed as a fraction of 100, represented by the symbol %. For example, 75% means 75 out of every 100, or three-quarters. To convert a decimal to a percentage, multiply by 100 (e.g., 0.75 × 100 = 75%). Percentages are used everywhere — from sale discounts and tax rates to test scores and interest rates.",
      },
    },
    {
      "@type": "Question",
      name: "How do I calculate X% of a number?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "To find X% of a number Y, use the formula: Result = (X ÷ 100) × Y. For example, to find 15% of 200: Step 1: Convert 15% to a decimal — 15 ÷ 100 = 0.15. Step 2: Multiply — 0.15 × 200 = 30. So 15% of 200 is 30.",
      },
    },
    {
      "@type": "Question",
      name: "How do I find the percentage change between two numbers?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Percentage change = ((New Value − Old Value) ÷ |Old Value|) × 100. If positive, it's an increase; if negative, it's a decrease. Example: a price rises from $50 to $65. Difference: $65 − $50 = $15. Divide by original: $15 ÷ $50 = 0.30. Multiply by 100: 0.30 × 100 = 30% increase.",
      },
    },
    {
      "@type": "Question",
      name: "What is the difference between markup and gross margin?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Both measure profit, but they use different denominators. Markup compares profit to cost: Markup % = (Profit ÷ Cost) × 100. Gross margin compares profit to revenue: Margin % = (Profit ÷ Revenue) × 100. A product costing $40 and selling for $60 has a 50% markup but only a 33.3% gross margin. Retailers typically discuss margin; manufacturers often use markup.",
      },
    },
  ],
};

const webAppSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Percentage Calculator",
  url: "https://percentagecalculator.net",
  description:
    "Free online percentage calculator for discounts, tips, taxes, grades, and markups.",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Web",
  browserRequirements: "Requires JavaScript",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  featureList: [
    "Basic percentage calculator",
    "Discount and sale price calculator",
    "Tip and tax calculator",
    "Grade and GPA calculator",
    "Markup and gross margin calculator",
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// FAQ accordion data
// ─────────────────────────────────────────────────────────────────────────────

const FAQ_ITEMS = [
  {
    question: "What is a percentage?",
    answer: (
      <>
        <p>
          A <strong>percentage</strong> is a number expressed as a fraction of
          100, represented by the symbol <strong>%</strong>. For example, 75%
          means 75 out of every 100, or three-quarters of a whole.
        </p>
        <p className="mt-2">
          To convert a decimal to a percentage, multiply by 100 (e.g., 0.75 ×
          100 = 75%). Percentages appear everywhere — sale discounts, tax rates,
          exam scores, and interest rates all use them.
        </p>
        <p className="mt-2 font-mono text-sm bg-slate-100 rounded-lg px-3 py-2 text-slate-700 inline-block">
          Percentage formula: (Part ÷ Whole) × 100
        </p>
      </>
    ),
  },
  {
    question: "How do I calculate X% of a number?",
    answer: (
      <>
        <p>
          To find <strong>X% of a number Y</strong>, convert the percentage to
          a decimal and multiply:
        </p>
        <p className="mt-2 font-mono text-sm bg-slate-100 rounded-lg px-3 py-2 text-slate-700 inline-block">
          Result = (X ÷ 100) × Y
        </p>
        <p className="mt-3 font-semibold text-slate-700">
          Example: What is 15% of 200?
        </p>
        <ol className="mt-1.5 space-y-1 text-sm list-decimal list-inside">
          <li>Convert to decimal: 15 ÷ 100 = 0.15</li>
          <li>
            Multiply: 0.15 × 200 = <strong>30</strong>
          </li>
        </ol>
        <p className="mt-2 text-slate-500 text-sm">
          Use the{" "}
          <button
            onClick={() => {
              /* handled by parent via hash */
              window.location.hash = "basic";
            }}
            className="text-blue-600 hover:underline"
          >
            Basic % Calculator
          </button>{" "}
          above to do this instantly.
        </p>
      </>
    ),
  },
  {
    question: "How do I find the percentage change between two numbers?",
    answer: (
      <>
        <p>
          The <strong>percentage change formula</strong> measures how much a
          value increased or decreased relative to its original amount:
        </p>
        <p className="mt-2 font-mono text-sm bg-slate-100 rounded-lg px-3 py-2 text-slate-700 inline-block">
          % Change = ((New − Old) ÷ |Old|) × 100
        </p>
        <p className="mt-3 font-semibold text-slate-700">
          Example: A price rises from $50 to $65
        </p>
        <ol className="mt-1.5 space-y-1 text-sm list-decimal list-inside">
          <li>Find the difference: $65 − $50 = $15</li>
          <li>Divide by the original: $15 ÷ $50 = 0.30</li>
          <li>
            Multiply by 100: 0.30 × 100 = <strong>30% increase</strong>
          </li>
        </ol>
      </>
    ),
  },
  {
    question: "What is the difference between markup and gross margin?",
    answer: (
      <>
        <p>
          Both <strong>markup</strong> and <strong>gross margin</strong> express
          profit as a percentage, but they use different baselines:
        </p>
        <div className="mt-3 grid sm:grid-cols-2 gap-3">
          <div className="bg-slate-100 rounded-xl p-3 text-sm">
            <p className="font-semibold text-slate-800 mb-1">Markup</p>
            <p className="font-mono text-slate-700">Profit ÷ Cost × 100</p>
            <p className="text-slate-500 mt-1">Measured against what you paid</p>
          </div>
          <div className="bg-slate-100 rounded-xl p-3 text-sm">
            <p className="font-semibold text-slate-800 mb-1">Gross Margin</p>
            <p className="font-mono text-slate-700">Profit ÷ Revenue × 100</p>
            <p className="text-slate-500 mt-1">
              Measured against what you charged
            </p>
          </div>
        </div>
        <p className="mt-3 text-sm">
          A product costing <strong>$40</strong> that sells for{" "}
          <strong>$60</strong> has a <strong>50% markup</strong> but only a{" "}
          <strong>33.3% gross margin</strong> — the same $20 profit expressed
          two different ways.
        </p>
      </>
    ),
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [activeCalc, setActiveCalc] = useState<CalcId>("basic");
  // Tracks whether we've already skipped the first hash write (mount)
  const skipFirstHashWrite = useRef(true);

  // Restore from hash on mount; stay in sync with back/forward navigation
  useEffect(() => {
    const sync = () => setActiveCalc(hashToCalcId(window.location.hash));
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  // Write hash whenever the active tab changes — but skip the initial mount
  // so we never overwrite a bookmark URL the user arrived with
  useEffect(() => {
    if (skipFirstHashWrite.current) {
      skipFirstHashWrite.current = false;
      return;
    }
    window.location.hash = activeCalc;
  }, [activeCalc]);

  function switchCalc(id: CalcId) {
    setActiveCalc(id); // hash is updated by the effect above
  }

  return (
    <>
      <Header />

      <main className="flex-1">
        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <div className="bg-gradient-to-b from-slate-50 to-white border-b border-slate-100">
          <div className="max-w-5xl mx-auto px-4 pt-10 sm:pt-14 pb-6 text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight mb-4 leading-tight">
              Percentage{" "}
              <span className="text-blue-600">Calculator</span>
            </h1>
            <p className="text-lg sm:text-xl font-medium text-slate-600 mb-3">
              Fast, free percentage calculators for everyday math
            </p>
            <p className="text-sm sm:text-base text-slate-500 max-w-2xl mx-auto leading-relaxed">
              From finding sale discounts and splitting restaurant bills to
              calculating exam grades and pricing products — instant, accurate
              answers with step-by-step explanations.
            </p>
          </div>
          {/* Leaderboard ad — desktop only */}
          <div className="hidden md:block max-w-5xl mx-auto px-4 pb-6">
            <AdBanner slot="hero-leaderboard" format="leaderboard" />
          </div>
        </div>

        {/* ── Sticky tab bar ───────────────────────────────────────────────── */}
        <div className="sticky top-16 z-40 bg-white border-b border-slate-200 shadow-sm">
          <nav
            className="max-w-5xl mx-auto px-4 py-3 flex gap-2 overflow-x-auto no-scrollbar"
            aria-label="Select calculator"
            role="tablist"
          >
            {CALC_TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                role="tab"
                aria-selected={activeCalc === id}
                onClick={() => switchCalc(id)}
                className={[
                  "shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                  activeCalc === id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700",
                ].join(" ")}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden={true} />
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* ── Active calculator ────────────────────────────────────────────── */}
        <div className="max-w-5xl mx-auto px-4 pt-8 pb-4">
          {/* key causes remount on switch → triggers .calc-enter animation and resets inputs */}
          <div key={activeCalc} className="calc-enter">
            {activeCalc === "basic"    && <BasicPercentage />}
            {activeCalc === "discount" && <DiscountCalculator />}
            {activeCalc === "tip-tax"  && <TipTaxCalculator />}
            {activeCalc === "grade"    && <GradeCalculator />}
            {activeCalc === "markup"   && <MarkupCalculator />}
          </div>

          {/* Single ad unit below whichever calculator is active */}
          <div className="mt-6">
            <AdBanner slot="below-calc" format="auto" />
          </div>

          {/* ── FAQ / SEO section ─────────────────────────────────────────── */}
          <section
            id="faq"
            aria-labelledby="faq-heading"
            className="mt-12 pt-8 border-t border-slate-200"
          >
            <h2
              id="faq-heading"
              className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2"
            >
              How to Calculate Percentages
            </h2>
            <p className="text-slate-500 mb-8 text-sm sm:text-base">
              Common percentage questions — with formulas and worked examples.
            </p>

            <div className="space-y-3">
              {FAQ_ITEMS.map((item) => (
                <details
                  key={item.question}
                  className="group border border-slate-200 rounded-xl overflow-hidden bg-white"
                >
                  <summary className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-slate-50 transition-colors select-none">
                    <span className="font-semibold text-slate-900 text-sm sm:text-base pr-4">
                      {item.question}
                    </span>
                    <ChevronDown
                      className="h-5 w-5 text-slate-400 shrink-0 transition-transform duration-200 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="px-5 pb-5 pt-1 text-sm sm:text-base text-slate-600 leading-relaxed border-t border-slate-100">
                    {item.answer}
                  </div>
                </details>
              ))}
            </div>
          </section>

          <div className="mt-10">
            <AdBanner slot="bottom-leaderboard" format="leaderboard" />
          </div>
        </div>
      </main>

      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />
    </>
  );
}
