"use client";

import { useEffect, useRef, useState } from "react";
import { getAdConfig, type AdSlotKey } from "@/lib/ads";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

const ADSENSE_SRC = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";
const FILL_TIMEOUT_MS = 5000;

// Renders a real ad unit only when the slot is enabled and fully configured
// via NEXT_PUBLIC_* env vars (see lib/ads.ts). Returns null otherwise, and
// self-hides if the ad network reports the slot unfilled/collapsed, so empty
// containers never leave blank vertical gaps.
export default function AdSlot({ slot, className = "" }: { slot: AdSlotKey; className?: string }) {
  const config = getAdConfig(slot);
  const [visible, setVisible] = useState(true);
  const insRef = useRef<HTMLModElement>(null);

  useEffect(() => {
    if (!config) return;

    if (!document.querySelector(`script[src^="${ADSENSE_SRC}"]`)) {
      const script = document.createElement("script");
      script.async = true;
      script.crossOrigin = "anonymous";
      script.src = `${ADSENSE_SRC}?client=${encodeURIComponent(config.client)}`;
      document.head.appendChild(script);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ad blockers or a failed push — the slot will hide below.
    }

    const el = insRef.current;
    let filled = el?.dataset.adStatus === "filled";
    let observer: MutationObserver | null = null;
    if (el && typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(() => {
        if (el.dataset.adStatus === "filled") {
          filled = true;
          observer?.disconnect();
        }
      });
      observer.observe(el, { attributes: true, attributeFilter: ["data-ad-status"] });
    }

    const timer = window.setTimeout(() => {
      if (!filled && el?.dataset.adStatus !== "filled") setVisible(false);
      observer?.disconnect();
    }, FILL_TIMEOUT_MS);

    return () => {
      observer?.disconnect();
      window.clearTimeout(timer);
    };
  }, [config]);

  if (!config || !visible) return null;

  return (
    <div className={`print:hidden ${className}`} role="complementary" aria-label="Advertisement">
      <ins
        ref={insRef}
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={config.client}
        data-ad-slot={config.unitId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
