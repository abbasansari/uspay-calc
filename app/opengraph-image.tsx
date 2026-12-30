export const runtime = "edge";
import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/components/og/ogCard";

export const alt = "USPayCalc — Free US Tax & Pay Calculators";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({
    kicker: "Free · Private · Instant",
    title: "Know exactly what your paycheck is worth.",
    subtitle:
      "RSU & equity tax, 1099 vs W-2 / S-Corp savings, and state relocation take-home — real 2026 brackets, zero signup.",
    bars: [80, 140, 200, 270],
  });
}
