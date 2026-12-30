import type { Metadata } from "next";
import AboutClient from "@/components/AboutClient";

export const metadata: Metadata = {
  title: "About USPayCalc — Free, Private Tax Calculators",
  description:
    "USPayCalc builds fast, free, privacy-first US personal finance calculators. Learn how our 2026 tax estimates work and why your data never leaves your browser.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    siteName: "USPayCalc",
    type: "website",
    locale: "en_US",
    url: "/about",
    title: "About USPayCalc",
    description:
      "Fast, free, privacy-first US tax calculators — RSU equity, 1099 vs S-Corp, and state relocation. 100% client-side.",
  },
  twitter: {
    card: "summary_large_image",
    title: "About USPayCalc",
    description:
      "Fast, free, privacy-first US tax calculators. Every calculation runs 100% in your browser.",
  },
};

export default function AboutPage() {
  return <AboutClient />;
}
