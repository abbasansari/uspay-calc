import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

interface OgCardProps {
  /** Small eyebrow text above the title */
  kicker?: string;
  title: string;
  subtitle?: string;
  /** Right-side decorative bars heights (px) */
  bars?: number[];
}

// Shared 1200x630 social card. Uses only system fonts & inline styles so it
// renders deterministically during `next build` with no network fetches.
export function ogCard({ kicker, title, subtitle, bars = [90, 150, 210, 260] }: OgCardProps) {
  const barColors = ["#6366F1", "#10B981", "#10B981", "#F43F5E"];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #0F172A 0%, #1E293B 55%, #0F172A 100%)",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        {/* Brand row */}
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: "#0F172A",
              border: "2px solid #1E293B",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              gap: 5,
              paddingBottom: 12,
            }}
          >
            <div style={{ width: 7, height: 16, borderRadius: 2, background: "#6366F1" }} />
            <div style={{ width: 7, height: 26, borderRadius: 2, background: "#10B981" }} />
            <div style={{ width: 7, height: 36, borderRadius: 2, background: "#10B981", opacity: 0.55 }} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 700, color: "#F8FAFC", letterSpacing: -0.5 }}>
            USPayCalc
          </div>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {kicker && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 22,
                fontWeight: 600,
                color: "#10B981",
                letterSpacing: 1.5,
                textTransform: "uppercase",
              }}
            >
              <div style={{ width: 28, height: 3, borderRadius: 2, background: "#10B981" }} />
              {kicker}
            </div>
          )}
          <div
            style={{
              fontSize: title.length > 40 ? 58 : 68,
              fontWeight: 800,
              color: "#F8FAFC",
              letterSpacing: -1.5,
              lineHeight: 1.08,
              maxWidth: 780,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div style={{ fontSize: 26, color: "#94A3B8", maxWidth: 720, lineHeight: 1.35 }}>
              {subtitle}
            </div>
          )}
        </div>

        {/* Decorative bar chart */}
        <div style={{ position: "absolute", right: 80, bottom: 90, display: "flex", alignItems: "flex-end", gap: 14, height: 280 }}>
          {bars.map((h, i) => (
            <div
              key={i}
              style={{
                width: 34,
                height: h,
                borderRadius: "8px 8px 4px 4px",
                background: barColors[i % barColors.length],
                opacity: 0.9 - i * 0.12,
              }}
            />
          ))}
        </div>

        {/* Footer strip */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #1E293B",
            paddingTop: 24,
          }}
        >
          <div style={{ fontSize: 20, color: "#64748B" }}>uspaycalc.online</div>
          <div style={{ fontSize: 20, color: "#64748B" }}>2026 US Tax Estimates · Free · Private</div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
