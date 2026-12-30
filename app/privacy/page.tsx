import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — USPayCalc",
  description:
    "USPayCalc privacy policy: all calculations run 100% in your browser. No accounts, no data collection, no tracking of your inputs.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    siteName: "USPayCalc",
    type: "website",
    locale: "en_US",
    url: "/privacy",
    title: "Privacy Policy — USPayCalc",
    description:
      "All USPayCalc calculations run 100% in your browser. No accounts, no data collection, no tracking.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy — USPayCalc",
    description:
      "All USPayCalc calculations run 100% in your browser. No accounts, no data collection, no tracking.",
  },
};

const SECTIONS = [
  {
    h: "Calculations happen in your browser",
    body: "Every calculator on USPayCalc runs entirely client-side. The numbers you type — income, equity grants, states, filing status — are processed by JavaScript in your own browser and are never transmitted to our servers.",
  },
  {
    h: "No accounts, no sign-up",
    body: "USPayCalc does not require an account and does not ask for your name, email, or any personal information to use the calculators.",
  },
  {
    h: "Shareable links",
    body: "Calculator inputs are encoded into the page URL so you can share or bookmark your scenario. These URLs are generated locally in your browser; we do not log them.",
  },
  {
    h: "Analytics and cookies",
    body: "We may use privacy-respecting, aggregated analytics to understand which calculators are popular. We do not use advertising trackers or sell your data. If advertising is enabled in the future, it will be served by a third-party network (e.g., Google AdSense) subject to that network's own policies.",
  },
  {
    h: "Contact",
    body: "Questions about this policy? Reach us via the Contact page or at abbasaliabid777@gmail.com.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-navy-900 sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-4 text-sm text-navy-400">Last updated: December 30, 2026</p>
      <div className="mt-8 space-y-6">
        {SECTIONS.map((s) => (
          <section key={s.h}>
            <h2 className="text-base font-semibold text-navy-900">{s.h}</h2>
            <p className="mt-2 text-sm leading-relaxed text-navy-600">{s.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
