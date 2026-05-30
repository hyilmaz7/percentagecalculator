"use client";

import { useEffect } from "react";

interface AdBannerProps {
  slot: string;
  format?: "auto" | "rectangle" | "leaderboard";
}

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

const MIN_HEIGHT: Record<NonNullable<AdBannerProps["format"]>, number> = {
  auto: 100,
  rectangle: 250,
  leaderboard: 90,
};

export default function AdBanner({ slot, format = "auto" }: AdBannerProps) {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense script not loaded (dev environment or blocked by ad-blocker)
    }
  }, []);

  if (process.env.NODE_ENV === "development") {
    return (
      <div
        className="w-full bg-slate-100 rounded-lg flex items-center justify-center
                   text-slate-400 text-xs font-medium border border-dashed border-slate-300"
        style={{ minHeight: MIN_HEIGHT[format] }}
        aria-hidden="true"
      >
        Ad slot: {slot} ({format})
      </div>
    );
  }

  const publisherId = process.env.NEXT_PUBLIC_ADSENSE_ID;
  if (!publisherId) return null;

  return (
    <div className="w-full overflow-hidden" aria-label="Advertisement">
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={publisherId}
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
