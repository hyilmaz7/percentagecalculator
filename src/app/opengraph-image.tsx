import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "#0F172A",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "60px 80px",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        {/* % symbol */}
        <div
          style={{
            fontSize: 100,
            fontWeight: 900,
            color: "#3B82F6",
            lineHeight: 1,
            marginBottom: 24,
          }}
        >
          %
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: "#F8FAFC",
            textAlign: "center",
            lineHeight: 1.1,
            marginBottom: 20,
          }}
        >
          Percentage Calculator
        </div>

        {/* Subtitle */}
        <div
          style={{
            fontSize: 30,
            fontWeight: 400,
            color: "#94A3B8",
            textAlign: "center",
            marginBottom: 48,
          }}
        >
          Fast, free percentage calculators for everyday math
        </div>

        {/* Feature pills */}
        <div style={{ display: "flex", gap: 16 }}>
          {["Discounts", "Tip & Tax", "Grades", "Markup & Margin"].map(
            (label) => (
              <div
                key={label}
                style={{
                  background: "rgba(59,130,246,0.15)",
                  border: "2px solid rgba(59,130,246,0.35)",
                  borderRadius: 100,
                  padding: "10px 24px",
                  color: "#93C5FD",
                  fontSize: 22,
                  fontWeight: 600,
                }}
              >
                {label}
              </div>
            )
          )}
        </div>

        {/* URL badge */}
        <div
          style={{
            position: "absolute",
            bottom: 44,
            right: 60,
            fontSize: 20,
            color: "#475569",
            fontWeight: 500,
          }}
        >
          percentagecalculator.net
        </div>
      </div>
    ),
    { ...size }
  );
}
