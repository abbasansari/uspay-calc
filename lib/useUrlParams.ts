"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Validates a raw query-param value, returning the canonical string to store
// in state. Returning the field's default keeps the param out of the URL.
export type ParamSanitizer = (raw: string | null) => string;

// Numeric param: clamps to [min, max] and falls back to `fallback` for
// missing/non-finite input.
export function numParam(
  fallback: number,
  opts: { min?: number; max?: number } = {},
): ParamSanitizer {
  const { min = 0, max = Number.POSITIVE_INFINITY } = opts;
  return (raw) => {
    if (raw === null || raw === "") return String(fallback);
    const n = Number(raw);
    if (!Number.isFinite(n)) return String(fallback);
    return String(Math.min(max, Math.max(min, n)));
  };
}

// Optional numeric param: "" (unset) stays "", positive values are clamped.
export function optionalNumParam(max = 100_000): ParamSanitizer {
  return (raw) => {
    if (raw === null || raw === "") return "";
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? String(Math.min(max, n)) : "";
  };
}

// Enum param: falls back unless the raw value is one of `allowed`.
export function enumParam(allowed: readonly string[], fallback: string): ParamSanitizer {
  return (raw) => (raw !== null && allowed.includes(raw) ? raw : fallback);
}

const SYNC_DEBOUNCE_MS = 280;

// Persists calculator inputs in the URL search params for shareability.
// - Hydrates state from the URL once on mount, sanitizing every value.
// - Writes state back via window.history.replaceState (debounced), omitting
//   params that equal their defaults so links stay concise.
// - Returns `shareUrl`, a canonical absolute URL built from live state.
export function useUrlParams<T extends Record<string, string>>(
  defaults: T,
  sanitize: { [K in keyof T]: ParamSanitizer },
) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Defaults and sanitizers are static per calculator — capture once.
  const defaultsRef = useRef(defaults);
  const sanitizeRef = useRef(sanitize);
  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState<T>(defaultsRef.current);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Hydrate from URL on mount.
  useEffect(() => {
    setMounted(true);
    const d = defaultsRef.current;
    const s = sanitizeRef.current;
    const fromUrl = { ...d };
    let changed = false;
    (Object.keys(d) as (keyof T & string)[]).forEach((k) => {
      const v = s[k](searchParams.get(k));
      if (v !== d[k]) changed = true;
      (fromUrl as Record<string, string>)[k] = v;
    });
    if (changed) setState(fromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced sync of non-default values back into the URL.
  useEffect(() => {
    if (!mounted) return;
    const t = window.setTimeout(() => {
      const d = defaultsRef.current;
      const p = new URLSearchParams();
      (Object.keys(d) as (keyof T & string)[]).forEach((k) => {
        const v = stateRef.current[k];
        if (v !== "" && v !== d[k]) p.set(k, v);
      });
      const qs = p.toString();
      window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
    }, SYNC_DEBOUNCE_MS);
    return () => window.clearTimeout(t);
  }, [state, mounted, pathname]);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const d = defaultsRef.current;
    const p = new URLSearchParams();
    (Object.keys(d) as (keyof T & string)[]).forEach((k) => {
      const v = state[k];
      if (v !== "" && v !== d[k]) p.set(k, v);
    });
    const qs = p.toString();
    return `${window.location.origin}${pathname}${qs ? `?${qs}` : ""}`;
  }, [state, pathname]);

  const setParam = useCallback((key: keyof T & string, value: string) => {
    setState((s) => ({ ...s, [key]: value }));
  }, []);

  const setMany = useCallback((updates: Partial<Record<keyof T & string, string>>) => {
    setState((s) => ({ ...s, ...updates }));
  }, []);

  return { params: state, setParam, setMany, mounted, shareUrl };
}
