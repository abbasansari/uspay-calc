import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "USPayCalc — Free US Tax & Pay Calculators",
    short_name: "USPayCalc",
    description:
      "Free, instant US personal finance calculators: RSU & equity tax, 1099 vs W-2 / S-Corp savings, and state relocation take-home pay.",
    start_url: "/",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#0F172A",
    icons: [
      {
        src: "/uspaycalc-logo.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
