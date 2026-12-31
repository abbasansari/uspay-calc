import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy — USPayCalc",
  description:
    "USPayCalc privacy policy: all calculations run 100% in your browser. No accounts, no data collection of your inputs, and clear disclosure of cookies and third-party advertising.",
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
      "All USPayCalc calculations run 100% in your browser. No accounts, no data collection of your inputs.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy — USPayCalc",
    description:
      "All USPayCalc calculations run 100% in your browser. No accounts, no data collection of your inputs.",
  },
};

const linkCls =
  "font-medium text-indigo underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo rounded-sm";

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 pb-16 sm:px-6">
      <h1 className="text-3xl font-semibold tracking-tight text-navy-900 sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-4 text-sm text-navy-400">Effective date: December 2026 · Last updated: December 30, 2026</p>

      <div className="mt-8 space-y-8">
        <section>
          <h2 className="text-base font-semibold text-navy-900">100% client-side calculations</h2>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">
            Every calculator on USPayCalc — RSU &amp; equity taxes, 1099 vs W-2 / S-Corp
            comparisons, and state relocation estimates — runs entirely in your browser using
            JavaScript and published tax constants. The numbers you type (income, equity grants,
            filing status, states, and any other inputs) are processed locally on your device.
            They are <strong className="font-semibold text-navy-800">never transmitted to, or
            stored on, USPayCalc servers</strong>, and we have no backend that could receive them.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-navy-900">Shareable links (URL parameters)</h2>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">
            If you copy or share a calculator URL, your input values are encoded into the page
            query string so the recipient sees the same scenario. This encoding happens entirely
            in your browser for sharing convenience — USPayCalc does not log these URLs
            server-side, and the values are only visible to whoever you choose to share the link
            with. Treat a shared link like any other message containing financial figures.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-navy-900">No accounts, no sign-up</h2>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">
            USPayCalc does not require an account and does not ask for your name, email address,
            or any other personal information to use the calculators. There is nothing to sign
            into and nothing to delete.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-navy-900">Cookies &amp; third-party advertising</h2>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">
            USPayCalc itself does not set tracking cookies or collect personal data through its
            calculators. However, to keep the site free, we may display advertisements served by
            third-party advertising networks, including <strong className="font-semibold text-navy-800">Google AdSense</strong>.
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-navy-600">
            <li>
              Third-party vendors, including Google, use cookies to serve ads based on your prior
              visits to this website or other websites.
            </li>
            <li>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads
              to you based on your visit to this site and/or other sites on the Internet.
            </li>
            <li>
              You may opt out of personalized advertising by visiting{" "}
              <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className={linkCls}>
                Google Ads Settings
              </a>{" "}
              or{" "}
              <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className={linkCls}>
                aboutads.info/choices
              </a>
              . You can also disable cookies entirely in your browser settings.
            </li>
            <li>
              For more information on how Google uses data when you use its partners&apos; sites
              or apps, see{" "}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className={linkCls}>
                Google&apos;s partner-sites policy
              </a>
              .
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-navy-900">Analytics &amp; server logs</h2>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">
            In production, we use <strong className="font-semibold text-navy-800">Google
            Analytics 4 (GA4)</strong> to understand which calculators are popular and to keep
            the site reliable. GA4 sets cookies such as <code>_ga</code> and{" "}
            <code>_ga_*</code> that collect anonymized usage data (pages visited, approximate
            region, device type) — they do not include your calculator inputs, which never leave
            your browser. You can opt out of GA4 measurement by installing the{" "}
            <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className={linkCls}>
              Google Analytics Opt-out Browser Add-on
            </a>{" "}
            or by disabling cookies in your browser settings. Like nearly all websites, our
            hosting provider may also keep standard, anonymous server logs (such as IP address,
            browser type, and pages requested) for security, debugging, and traffic statistics.
            These logs are not linked to your calculator inputs and are retained only as long as
            needed for those purposes.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-navy-900">Disclaimer</h2>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">
            All outputs on USPayCalc are estimates for general educational and financial-planning
            purposes only. They are approximations based on published 2026 federal constants and
            simplified state tax models, and do not account for every deduction, credit, or local
            tax. Results are <strong className="font-semibold text-navy-800">not tax, legal, or
            financial advice</strong>. Consult a qualified CPA or tax professional before making
            financial decisions.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-navy-900">Updates &amp; contact</h2>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">
            We may update this policy from time to time; the effective date above will reflect the
            latest revision. Questions about this policy or your privacy? Reach us through the{" "}
            <Link href="/contact" className={linkCls}>contact page</Link> and we&apos;ll be
            happy to help.
          </p>
        </section>
      </div>
    </div>
  );
}
