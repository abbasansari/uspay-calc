import type { Metadata } from "next";
import { Suspense } from "react";
import RsuCalculator from "@/components/calculators/RsuCalculator";
import CalculatorSkeleton from "@/components/ui/CalculatorSkeleton";
import { JsonLd, faqPageJsonLd, webApplicationJsonLd } from "@/lib/jsonLd";
import { RSU_FAQS } from "@/data/faqs";

export const metadata: Metadata = {
  title: "RSU Tax Calculator — Equity Compensation & AMT Estimator",
  description:
    "Estimate federal, state, and FICA taxes on RSU vests and ISO exercises. See your supplemental withholding gap and AMT exposure instantly. Free 2026 brackets.",
  alternates: {
    canonical: "/rsu-calculator",
  },
  openGraph: {
    siteName: "USPayCalc",
    type: "website",
    locale: "en_US",
    url: "/rsu-calculator",
    title: "RSU Tax Calculator — Equity Compensation & AMT Estimator",
    description:
      "Estimate the real tax on your RSU vests, spot withholding gaps, and check ISO AMT exposure. Free and instant.",
  },
  twitter: {
    card: "summary_large_image",
    title: "RSU Tax Calculator — Equity Compensation & AMT Estimator",
    description:
      "Estimate federal, state, and FICA taxes on RSU vests and ISO exercises. See your withholding gap and AMT exposure instantly.",
  },
};

export default function Page() {
  return (
    <>
      <JsonLd
        data={webApplicationJsonLd({
          path: "/rsu-calculator",
          name: "RSU Tax Calculator — Equity Compensation & AMT Estimator",
          description:
            "Estimate federal, state, and FICA taxes on RSU vests and ISO exercises, including supplemental withholding gaps and AMT exposure.",
        })}
      />
      <JsonLd data={faqPageJsonLd(RSU_FAQS)} />
      <Suspense fallback={<CalculatorSkeleton variant="rsu" />}>
        <RsuCalculator />
      </Suspense>
    </>
  );
}
