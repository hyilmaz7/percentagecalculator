import type { NextConfig } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://percentagecalculator.net";

const nextConfig: NextConfig = {
  // Gzip/Brotli compression for all responses
  compress: true,

  async headers() {
    return [
      {
        // Apply security headers to every route
        source: "/:path*",
        headers: [
          // Prevent this site from being embedded in iframes on other domains
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          // Prevent MIME-type sniffing
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          // Send full referrer to same-origin, stripped referrer cross-origin
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          // Restrict powerful browser features
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          // Content-Security-Policy:
          // - self for scripts/styles/images
          // - data: for inline images (Tailwind)
          // - googlesyndication + googleadservices for AdSense
          // - google-analytics + googletagmanager for GA4
          // - unsafe-inline for Tailwind's runtime CSS (required by Tailwind v4)
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://pagead2.googlesyndication.com https://adservice.google.com https://www.googletagmanager.com https://www.google-analytics.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: https://*.googlesyndication.com https://*.google.com https://*.googleapis.com https://www.googletagmanager.com",
              "frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com",
              "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://stats.g.doubleclick.net",
              `form-action 'self'`,
              "base-uri 'self'",
            ].join("; "),
          },
        ],
      },
      {
        // Cache OG image for 1 hour (short enough to allow updates)
        source: "/opengraph-image",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

// Suppress unused-variable warning for SITE_URL until it's used elsewhere
void SITE_URL;

export default nextConfig;
