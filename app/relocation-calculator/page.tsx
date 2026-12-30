import type { Metadata } from "next";
import { Suspense } from "react";
import RelocationCalculator from "@/components/calculators/RelocationCalculator";
import CalculatorSkeleton from "@/components/ui/CalculatorSkeleton";

export const metadata: Metadata = {
  title: "State Relocation Calculator — Compare Take-Home Pay by State",
  description:
    "Move between any two US states and instantly compare income tax, take-home pay, cost of living, and purchasing power. Free 2026 state tax data for all 50 states.",
  openGraph: {
    siteName: "USPayCalc",
    type: "website",
    locale: "en_US",
    url: "/relocation-calculator",
    title: "State Relocation Calculator — Take-Home Pay Comparison",
    description:
      "See how moving states changes your paycheck: income tax brackets, local taxes, and cost-of-living adjusted purchasing power.",
  },
  twitter: {
    card: "summary_large_image",
    title: "State Relocation Calculator — Take-Home Pay Comparison",
    description:
      "Compare take-home pay, income tax, and purchasing power between any two US states. Free 2026 state tax data.",
  },
};

export default function Page() {
  return (
    <Suspense fallback={<CalculatorSkeleton variant="relocation" />}>
      <RelocationCalculator />
    </Suspense>
  );
}
