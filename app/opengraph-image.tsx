export const runtime = "edge";
import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/components/og/ogCard";

export const alt = "USPayCalc — Free US Tax & Pay Calculators";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({
    kicker: "Free · Private · Instant",
    title: "USPayCalc — 2026 US Tax & Relocation Calculators",
    subtitle: "RSU/Equity • 1099 vs. W-2 S-Corp • State Relocation",
    bars: [80, 140, 200, 270],
  });
}
