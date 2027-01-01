export const runtime = "edge";
import { ogCard, OG_SIZE, OG_CONTENT_TYPE } from "@/components/og/ogCard";

export const alt = "Freelance Hourly Rate Calculator — USPayCalc";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return ogCard({
    kicker: "Freelancers & Solo Business",
    title: "Freelance Hourly Rate Calculator",
    subtitle:
      "Find the minimum hourly, day, and monthly retainer rate that covers taxes, expenses, benefits, and unpaid time off. Free and instant.",
    bars: [140, 190, 230, 270],
  });
}
