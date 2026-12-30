export const runtime = "edge";
import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/components/og/ogCard";

export const alt = "Contact USPayCalc";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({
    kicker: "We'd love to hear from you",
    title: "Report a bug or request a feature.",
    subtitle:
      "Calculation issues, UI glitches, new states, or calculator ideas — reach the USPayCalc team by email, WhatsApp, or the contact form.",
    bars: [120, 150, 190, 220],
  });
}
