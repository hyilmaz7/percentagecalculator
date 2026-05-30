import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const viewport: Viewport = {
  themeColor: "#0F172A",
  width: "device-width",
  initialScale: 1,
};

// TODO: Set NEXT_PUBLIC_SITE_URL in .env.local (e.g. https://percentagecalculator.net)
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://percentagecalculator.net";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "Percentage Calculator – Free Online % Calculator",
    template: "%s | Percentage Calculator",
  },
  description:
    "Calculate percentages instantly. Find discounts, tips, grades, markups and more with our free percentage calculator tool.",

  keywords: [
    "percentage calculator",
    "percent calculator",
    "how to calculate percentage",
    "discount calculator",
    "tip calculator",
    "tax calculator",
    "grade calculator",
    "markup calculator",
    "margin calculator",
    "percentage change calculator",
    "percentage of a number",
  ],

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "Percentage Calculator – Free Online % Calculator",
    description:
      "Calculate percentages instantly. Find discounts, tips, grades, markups and more with our free percentage calculator.",
    type: "website",
    locale: "en_US",
    siteName: "Percentage Calculator",
    url: SITE_URL,
  },

  twitter: {
    card: "summary_large_image",
    title: "Percentage Calculator – Free Online % Calculator",
    description:
      "Calculate percentages instantly. Find discounts, tips, grades, markups and more.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

// TODO: Replace placeholder IDs in .env.local
// NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
// NEXT_PUBLIC_ADSENSE_ID=ca-pub-XXXXXXXXXX
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-XXXXXXXXXX";
const ADSENSE_ID = process.env.NEXT_PUBLIC_ADSENSE_ID ?? "ca-pub-XXXXXXXXXX";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col bg-white text-slate-900 font-sans antialiased">
        {children}
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_ID}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </body>
      <GoogleAnalytics gaId={GA_ID} />
    </html>
  );
}
