export const runtime = "edge";
import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/components/og/ogCard";

export const alt = "About USPayCalc";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({
    kicker: "Our Mission",
    title: "Fast, free, privacy-first tax math.",
    subtitle:
      "Every calculation runs 100% in your browser — no accounts, no tracking, no data stored. Built on published 2026 US tax constants.",
    bars: [100, 130, 180, 240],
  });
}
