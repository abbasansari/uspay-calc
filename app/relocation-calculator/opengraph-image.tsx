export const runtime = "edge";
import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/components/og/ogCard";

export const alt = "State Relocation Calculator — USPayCalc";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({
    kicker: "Cost of Living & Relocation",
    title: "State-to-State Take-Home Calculator",
    subtitle:
      "Compare income tax, net pay, and purchasing power between any two US states — with rent overrides. 2026 estimates.",
    bars: [90, 170, 150, 230],
  });
}
