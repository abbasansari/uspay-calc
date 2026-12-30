// Ad slot configuration — resolved entirely from NEXT_PUBLIC_* env vars,
// which Next.js inlines at build time, so this works in both server and
// client components.
//
// A slot renders only when ALL of the following are set:
//   NEXT_PUBLIC_ADS_ENABLED=true
//   NEXT_PUBLIC_ADS_CLIENT=ca-pub-XXXXXXXXXXXXXXXX   (ad network publisher id)
//   NEXT_PUBLIC_AD_<SLOT>_ID=<ad unit id>             (per-slot unit id)
//
// Per-slot env vars:
//   NEXT_PUBLIC_AD_LEADERBOARD_ID      (home page leaderboard banner)
//   NEXT_PUBLIC_AD_MOBILE_BANNER_ID    (home page mobile banner)
//   NEXT_PUBLIC_AD_SIDEBAR_ID          (calculator sidebar 300x250)
//
// With none of these set, every AdSlot returns null and no placeholder
// markup reaches the page.

export type AdSlotKey = "leaderboard" | "mobile-banner" | "sidebar";

export interface AdConfig {
  client: string;
  unitId: string;
}

const SLOT_ENV_VARS: Record<AdSlotKey, string> = {
  leaderboard: "NEXT_PUBLIC_AD_LEADERBOARD_ID",
  "mobile-banner": "NEXT_PUBLIC_AD_MOBILE_BANNER_ID",
  sidebar: "NEXT_PUBLIC_AD_SIDEBAR_ID",
};

export function getAdConfig(slot: AdSlotKey): AdConfig | null {
  if (process.env.NEXT_PUBLIC_ADS_ENABLED !== "true") return null;
  const client = process.env.NEXT_PUBLIC_ADS_CLIENT?.trim();
  const unitId = process.env[SLOT_ENV_VARS[slot]]?.trim();
  if (!client || !unitId) return null;
  return { client, unitId };
}
