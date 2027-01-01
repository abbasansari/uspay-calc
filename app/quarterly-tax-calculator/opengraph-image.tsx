export const runtime = "edge";
import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/components/og/ogCard";

export const alt = "Quarterly Estimated Tax Calculator — USPayCalc";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({
    kicker: "1099 & Self-Employment",
    title: "Quarterly Estimated Tax Calculator",
    subtitle:
      "Estimate SE tax, federal & state income tax, and your per-quarter Form 1040-ES payment — with due dates. 2026 estimates.",
    bars: [120, 170, 200, 240],
  });
}
