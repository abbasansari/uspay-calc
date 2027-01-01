import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import ThemeProvider from "@/components/ThemeProvider";
import { SITE_URL } from "@/lib/site";
import { JsonLd, organizationJsonLd, webSiteJsonLd } from "@/lib/jsonLd";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "USPayCalc — Free US Tax & Pay Calculators",
    template: "%s | USPayCalc",
  },
  description:
    "Free, instant US personal finance calculators: RSU & equity compensation tax, 1099 vs W-2 / S-Corp savings, and state-to-state relocation take-home pay comparisons. No signup required.",
  keywords: [
    "tax calculator",
    "RSU calculator",
    "S-Corp calculator",
    "1099 vs W-2",
    "cost of living calculator",
    "take home pay",
    "AMT calculator",
    "quarterly estimated tax calculator",
    "freelance hourly rate calculator",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    siteName: "USPayCalc",
    type: "website",
    locale: "en_US",
    url: "/",
    title: "USPayCalc — Free US Tax & Pay Calculators",
    description:
      "Instant estimates for RSU taxes, S-Corp savings, and state relocation take-home pay. Free, private, no signup.",
  },
  twitter: {
    card: "summary_large_image",
    title: "USPayCalc — Free US Tax & Pay Calculators",
    description:
      "Instant estimates for RSU taxes, S-Corp savings, and state relocation take-home pay. Free, private, no signup.",
  },
};

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const IS_PROD = process.env.NODE_ENV === "production";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jetbrains.variable} scroll-smooth`}>
      <body className="min-h-screen">
        {/* AdSense site-verification loader as a literal tag so it appears in
            the initial SSR HTML for Google's crawler. Actual ad slots stay
            disabled until NEXT_PUBLIC_ADS_ENABLED=true (see lib/ads.ts). */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7446415833404911"
          crossOrigin="anonymous"
        />
        <ThemeProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </ThemeProvider>
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={webSiteJsonLd()} />
        {IS_PROD && GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}

function Footer() {
  return (
    <footer className="border-t border-hairline bg-card transition-colors duration-200">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <span className="inline-flex items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/uspaycalc-logo.svg"
            alt="USPayCalc"
            width={280}
            height={64}
            className="h-6 w-auto object-contain dark:hidden"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/uspaycalc-logo-dark.svg"
            alt="USPayCalc"
            width={280}
            height={64}
            className="hidden h-6 w-auto object-contain dark:block"
          />
        </span>
        <div className="my-5 border-t border-hairline" aria-hidden="true" />
        <nav aria-label="Footer" className="my-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/about" className="text-navy-500 transition-colors hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo">
            About
          </Link>
          <Link href="/contact" className="text-navy-500 transition-colors hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo">
            Contact
          </Link>
          <Link href="/privacy" className="text-navy-500 transition-colors hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo">
            Privacy Policy
          </Link>
        </nav>
        <p className="max-w-3xl text-[13px] leading-relaxed text-navy-500">
          <strong className="font-semibold text-navy-700">Disclaimer:</strong> USPayCalc
          provides estimates for general educational and financial-planning purposes only.
          Results are approximations based on 2026 federal constants and simplified state tax
          models — they are not tax, legal, or accounting advice, and do not account for every
          deduction, credit, or local tax. Consult a qualified CPA or tax professional before
          making financial decisions.
        </p>
        <p className="mt-4 text-xs leading-relaxed text-navy-400">
          © {new Date().getFullYear()} USPayCalc. All calculations run 100% in your browser.
        </p>
      </div>
    </footer>
  );
}
