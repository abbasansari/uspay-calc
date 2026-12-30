// Canonical site origin. NEXT_PUBLIC_SITE_URL overrides it at build time
// (e.g. for staging/preview deploys); the fallback is the production domain.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://uspaycalc.online"
).replace(/\/$/, "");

export const SITE_NAME = "USPayCalc";
