"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// Persists calculator inputs in the URL search params for shareability.
export function useUrlParams<T extends Record<string, string>>(initial: T) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState<T>(initial);

  useEffect(() => {
    setMounted(true);
    const fromUrl = { ...initial };
    let changed = false;
    (Object.keys(initial) as (keyof T & string)[]).forEach((k) => {
      const v = searchParams.get(k);
      if (v !== null) {
        (fromUrl as Record<string, string>)[k] = v;
        changed = true;
      }
    });
    if (changed) setState(fromUrl as T);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const setParam = useCallback(
    (key: keyof T & string, value: string) => {
      setState((s) => ({ ...s, [key]: value }));
      const params = new URLSearchParams(searchParams.toString());
      params.set(key, value);
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  const setMany = useCallback(
    (updates: Partial<Record<keyof T & string, string>>) => {
      setState((s) => ({ ...s, ...updates }));
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v === undefined || v === "") params.delete(k);
        else params.set(k, v);
      });
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  return { params: state, setParam, setMany, mounted };
}
