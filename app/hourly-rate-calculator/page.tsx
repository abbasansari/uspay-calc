import type { Metadata } from "next";
import { Suspense } from "react";
import HourlyRateCalculator from "@/components/calculators/HourlyRateCalculator";
import CalculatorSkeleton from "@/components/ui/CalculatorSkeleton";
import { JsonLd, faqPageJsonLd, webApplicationJsonLd } from "@/lib/jsonLd";
import { HOURLY_FAQS } from "@/data/faqs";

export const metadata: Metadata = {
  title: "Freelance Hourly Rate Calculator — Charge What You're Worth",
  description:
    "Find your minimum freelance hourly, day, and monthly retainer rate after self-employment taxes, business expenses, benefits, and unpaid time off. Free and instant.",
  alternates: {
    canonical: "/hourly-rate-calculator",
  },
  openGraph: {
    siteName: "USPayCalc",
    type: "website",
    locale: "en_US",
    url: "/hourly-rate-calculator",
    title: "Freelance Hourly Rate Calculator — Charge What You're Worth",
    description:
      "Calculate the minimum hourly, day, and monthly retainer rate you need after taxes, expenses, benefits, and unpaid weeks. Free and instant.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Freelance Hourly Rate Calculator — Charge What You're Worth",
    description:
      "Calculate the minimum hourly, day, and monthly retainer rate you need after taxes, expenses, benefits, and unpaid weeks.",
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={webApplicationJsonLd({
          path: "/hourly-rate-calculator",
          name: "Freelance Hourly Rate Calculator",
          description:
            "Calculate the minimum hourly, day, and monthly retainer rate needed to cover take-home pay, taxes, business expenses, benefits, and unpaid time off.",
        })}
      />
      <JsonLd data={faqPageJsonLd(HOURLY_FAQS)} />
      <Suspense fallback={<CalculatorSkeleton variant="hourly" />}>
        <HourlyRateCalculator />
      </Suspense>
    </>
  );
}
