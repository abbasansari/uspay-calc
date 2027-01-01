import type { Metadata } from "next";
import { Suspense } from "react";
import QuarterlyTaxCalculator from "@/components/calculators/QuarterlyTaxCalculator";
import CalculatorSkeleton from "@/components/ui/CalculatorSkeleton";
import { JsonLd, faqPageJsonLd, webApplicationJsonLd } from "@/lib/jsonLd";
import { QUARTERLY_FAQS } from "@/data/faqs";

export const metadata: Metadata = {
  title: "Quarterly Estimated Tax Calculator — 1099 & Self-Employment",
  description:
    "Calculate quarterly estimated tax payments on self-employment income. See self-employment tax, federal & state income tax, per-quarter amounts, and 2026 due dates. Free and private.",
  alternates: {
    canonical: "/quarterly-tax-calculator",
  },
  openGraph: {
    siteName: "USPayCalc",
    type: "website",
    locale: "en_US",
    url: "/quarterly-tax-calculator",
    title: "Quarterly Estimated Tax Calculator — 1099 & Self-Employment",
    description:
      "Estimate SE tax, federal and state income tax on 1099 income, and see exactly how much to pay each quarter to avoid IRS penalties. Free and instant.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Quarterly Estimated Tax Calculator — 1099 & Self-Employment",
    description:
      "Estimate SE tax, federal and state income tax on 1099 income, and see exactly how much to pay each quarter to avoid IRS penalties.",
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={webApplicationJsonLd({
          path: "/quarterly-tax-calculator",
          name: "Quarterly Estimated Tax Calculator",
          description:
            "Estimate self-employment tax, federal and state income tax on 1099 income, and per-quarter Form 1040-ES payment amounts with due dates.",
        })}
      />
      <JsonLd data={faqPageJsonLd(QUARTERLY_FAQS)} />
      <Suspense fallback={<CalculatorSkeleton variant="quarterly" />}>
        <QuarterlyTaxCalculator />
      </Suspense>
    </>
  );
}
