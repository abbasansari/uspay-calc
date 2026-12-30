export const runtime = "edge";
import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/components/og/ogCard";

export const alt = "1099 vs W-2 / S-Corp Tax Calculator — USPayCalc";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({
    kicker: "Self-Employment & Entity Choice",
    title: "1099 vs W-2 / S-Corp Calculator",
    subtitle:
      "Compare sole prop, employee, and S-Corp take-home side by side — including reasonable salary and payroll costs. 2026 estimates.",
    bars: [110, 160, 210, 240],
  });
}
