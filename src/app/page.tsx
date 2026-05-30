import { ChevronDown, Percent, Tag, DollarSign, GraduationCap, TrendingUp } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AdBanner from "@/components/AdBanner";
import BasicPercentage from "@/components/calculators/BasicPercentage";
import DiscountCalculator from "@/components/calculators/DiscountCalculator";
import TipTaxCalculator from "@/components/calculators/TipTaxCalculator";
import GradeCalculator from "@/components/calculators/GradeCalculator";
import MarkupCalculator from "@/components/calculators/MarkupCalculator";

// ─────────────────────────────────────────────────────────────────────────────
// JSON-LD Schemas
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
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  featureList: [
    "Basic percentage calculator",
    "Discount and sale price calculator",
    "Tip and tax calculator",
    "Grade and GPA calculator",
    "Markup and gross margin calculator",
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// Jump-to links data
// ─────────────────────────────────────────────────────────────────────────────

const JUMP_LINKS = [
  { href: "#basic",   label: "Basic %",    Icon: Percent       },
  { href: "#discount",label: "Discounts",  Icon: Tag           },
  { href: "#tip-tax", label: "Tip & Tax",  Icon: DollarSign    },
  { href: "#grade",   label: "Grades",     Icon: GraduationCap },
  { href: "#markup",  label: "Markup",     Icon: TrendingUp    },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// FAQ data
// ─────────────────────────────────────────────────────────────────────────────

const FAQ_ITEMS = [
  {
    question: "What is a percentage?",
    answer: (
      <>
        <p>
          A <strong>percentage</strong> is a number expressed as a fraction of 100,
          represented by the symbol <strong>%</strong>. For example, 75% means 75 out
          of every 100, or three-quarters of a whole.
        </p>
        <p className="mt-2">
          To convert a decimal to a percentage, multiply by 100 (e.g., 0.75 × 100 =
          75%). To convert a percentage back to a decimal, divide by 100. Percentages
          appear everywhere — sale discounts, tax rates, exam scores, and interest
          rates all use them.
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
          To find <strong>X% of a number Y</strong>, convert the percentage to a
          decimal and multiply:
        </p>
        <p className="mt-2 font-mono text-sm bg-slate-100 rounded-lg px-3 py-2 text-slate-700 inline-block">
          Result = (X ÷ 100) × Y
        </p>
        <p className="mt-3 font-semibold text-slate-700">
          Example: What is 15% of 200?
        </p>
        <ol className="mt-1.5 space-y-1 text-sm list-decimal list-inside">
          <li>Convert to decimal: 15 ÷ 100 = 0.15</li>
          <li>Multiply: 0.15 × 200 = <strong>30</strong></li>
        </ol>
        <p className="mt-2 text-slate-500 text-sm">
          Use the <a href="#basic" className="text-blue-600 hover:underline">Basic % Calculator</a> above
          to do this instantly.
        </p>
      </>
    ),
  },
  {
    question: "How do I find the percentage change between two numbers?",
    answer: (
      <>
        <p>
          The <strong>percentage change formula</strong> measures how much a value
          increased or decreased relative to its original amount:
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
          <li>Multiply by 100: 0.30 × 100 = <strong>30% increase</strong></li>
        </ol>
        <p className="mt-2 text-slate-500 text-sm">
          A negative result means a decrease. Our{" "}
          <a href="#basic" className="text-blue-600 hover:underline">% Change calculator</a>{" "}
          handles both automatically.
        </p>
      </>
    ),
  },
  {
    question: "What is the difference between markup and gross margin?",
    answer: (
      <>
        <p>
          Both <strong>markup</strong> and <strong>gross margin</strong> express profit
          as a percentage, but they use different baselines:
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
            <p className="text-slate-500 mt-1">Measured against what you charged</p>
          </div>
        </div>
        <p className="mt-3 text-sm">
          A product costing <strong>$40</strong> that sells for <strong>$60</strong> has a{" "}
          <strong>50% markup</strong> but only a <strong>33.3% gross margin</strong> —
          the same $20 profit expressed two different ways. Retailers usually think in
          margin; manufacturers typically use markup.
        </p>
      </>
    ),
  },
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// Page
// ─────────────────────────────────────────────────────────────────────────────

export default function HomePage() {
  return (
    <>
      <Header />

      <main className="flex-1">
        {/* ── Hero ── */}
        <div className="bg-gradient-to-b from-slate-50 to-white border-b border-slate-100">
          <div className="max-w-5xl mx-auto px-4 pt-10 sm:pt-14 pb-6 text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight mb-4 leading-tight">
              Percentage{" "}
              <span className="text-blue-600">Calculator</span>
            </h1>
            <p className="text-lg sm:text-xl font-medium text-slate-600 mb-3">
              Fast, free percentage calculators for everyday math
            </p>
            <p className="text-sm sm:text-base text-slate-500 max-w-2xl mx-auto leading-relaxed mb-8">
              From finding sale discounts and splitting restaurant bills to calculating
              exam grades and pricing products — our free online percentage calculator
              gives you instant, accurate answers with step-by-step explanations.
            </p>

            {/* Jump-to pills */}
            <nav
              className="flex flex-wrap justify-center gap-2 mb-8"
              aria-label="Jump to calculator"
            >
              {JUMP_LINKS.map(({ href, label, Icon }) => (
                <a
                  key={href}
                  href={href}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 shadow-sm text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700 transition-colors"
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {label}
                </a>
              ))}
            </nav>
          </div>

          {/* Leaderboard ad — desktop only */}
          <div className="hidden md:block max-w-5xl mx-auto px-4 pb-8">
            <AdBanner slot="hero-leaderboard" format="leaderboard" />
          </div>
        </div>

        {/* ── Calculators ── */}
        <div className="max-w-5xl mx-auto px-4 py-10 space-y-10">
          <BasicPercentage />

          <AdBanner slot="between-1" format="auto" />

          <DiscountCalculator />

          <AdBanner slot="between-2" format="auto" />

          <TipTaxCalculator />

          <AdBanner slot="between-3" format="auto" />

          <GradeCalculator />

          <AdBanner slot="between-4" format="auto" />

          <MarkupCalculator />

          {/* ── FAQ / SEO section ── */}
          <section
            id="faq"
            aria-labelledby="faq-heading"
            className="pt-6 border-t border-slate-200"
          >
            <h2
              id="faq-heading"
              className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2"
            >
              How to Calculate Percentages
            </h2>
            <p className="text-slate-500 mb-8 text-sm sm:text-base">
              Common percentage questions answered — with formulas and worked examples.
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

          {/* Bottom leaderboard */}
          <AdBanner slot="bottom-leaderboard" format="leaderboard" />
        </div>
      </main>

      <Footer />

      {/* JSON-LD — FAQPage schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {/* JSON-LD — WebApplication schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />
    </>
  );
}
