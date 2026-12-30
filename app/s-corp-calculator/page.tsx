import type { Metadata } from "next";
import { Suspense } from "react";
import SCorpCalculator from "@/components/calculators/SCorpCalculator";
import CalculatorSkeleton from "@/components/ui/CalculatorSkeleton";
import { JsonLd, faqPageJsonLd, webApplicationJsonLd } from "@/lib/jsonLd";
import { SCORP_FAQS } from "@/data/faqs";

export const metadata: Metadata = {
  title: "1099 vs W-2 / S-Corp Tax Calculator — Self-Employment Savings",
  description:
    "Compare W-2 employee, sole proprietor, and S-Corp structures side by side. See exact self-employment tax vs. reasonable salary savings with 2026 federal brackets.",
  alternates: {
    canonical: "/s-corp-calculator",
  },
  openGraph: {
    siteName: "USPayCalc",
    type: "website",
    locale: "en_US",
    url: "/s-corp-calculator",
    title: "1099 vs W-2 / S-Corp Tax Calculator",
    description:
      "Model your business income as W-2, 1099 sole prop, or S-Corp and see your real annual tax savings. Free and instant.",
  },
  twitter: {
    card: "summary_large_image",
    title: "1099 vs W-2 / S-Corp Tax Calculator",
    description:
      "Compare W-2, sole proprietor, and S-Corp structures side by side. See exact self-employment tax vs. reasonable salary savings.",
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={webApplicationJsonLd({
          path: "/s-corp-calculator",
          name: "1099 vs W-2 / S-Corp Tax Calculator",
          description:
            "Compare W-2, sole proprietor, and S-Corp structures side by side to see exact self-employment tax vs. reasonable salary savings.",
        })}
      />
      <JsonLd data={faqPageJsonLd(SCORP_FAQS)} />
      <Suspense fallback={<CalculatorSkeleton variant="scorp" />}>
        <SCorpCalculator />
      </Suspense>
    </>
  );
}
