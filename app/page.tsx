import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";

export const metadata: Metadata = {
  title: "Free US Tax Calculators — RSU, S-Corp, Quarterly Tax & Hourly Rate",
  description:
    "Compare take-home pay across filing statuses, estimate RSU withholding gaps and AMT exposure, model S-Corp savings vs 1099, calculate quarterly estimated taxes, find your freelance hourly rate, and see how moving states changes your paycheck. Free, instant, private.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    siteName: "USPayCalc",
    type: "website",
    locale: "en_US",
    url: "/",
    title: "Free US Tax Calculators — RSU, S-Corp, Quarterly Tax & Hourly Rate",
    description:
      "RSU tax estimates, S-Corp savings modeling, quarterly estimated tax payments, freelance hourly rates, and state relocation take-home comparisons. Free, instant, private.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free US Tax Calculators — RSU, S-Corp, Quarterly Tax & Hourly Rate",
    description:
      "RSU tax estimates, S-Corp savings modeling, quarterly estimated tax payments, freelance hourly rates, and state relocation take-home comparisons. Free, instant, private.",
  },
};

export default function HomePage() {
  return <HomeClient />;
}
