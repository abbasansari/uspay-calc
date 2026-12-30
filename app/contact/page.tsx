import type { Metadata } from "next";
import ContactClient from "@/components/ContactClient";

export const metadata: Metadata = {
  title: "Contact USPayCalc — Bugs, Features & Support",
  description:
    "Report a calculation bug, request a new tax calculator or state, or ask a question. Reach the USPayCalc team by email, WhatsApp, or the contact form.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    siteName: "USPayCalc",
    type: "website",
    locale: "en_US",
    url: "/contact",
    title: "Contact USPayCalc",
    description:
      "Report bugs, request features, or get in touch with the USPayCalc team.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact USPayCalc",
    description:
      "Report a calculation bug, request a new calculator, or reach the USPayCalc team.",
  },
};

export default function ContactPage() {
  return <ContactClient />;
}
