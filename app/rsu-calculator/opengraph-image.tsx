export const runtime = "edge";
import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/components/og/ogCard";

export const alt = "RSU Tax Calculator — USPayCalc";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({
    kicker: "RSU & Equity Compensation",
    title: "RSU Tax & AMT Calculator",
    subtitle:
      "Federal, state, and FICA tax on every vest — plus your supplemental withholding gap and ISO AMT exposure. 2026 estimates.",
    bars: [70, 130, 190, 250],
  });
}
