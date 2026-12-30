"use client";

import { useEffect, useState } from "react";
import { useSpring, useTransform, useMotionValueEvent } from "framer-motion";
import { fmtUSD, fmtPct } from "@/lib/taxEngine";

interface AnimatedNumberProps {
  value: number;
  format?: "usd" | "pct" | "raw";
  className?: string;
  prefix?: string;
  suffix?: string;
}

// Smoothly interpolates toward `value` and renders with tabular numerals.
export default function AnimatedNumber({
  value,
  format = "usd",
  className = "",
  prefix = "",
  suffix = "",
}: AnimatedNumberProps) {
  const spring = useSpring(value, { stiffness: 120, damping: 22, mass: 0.6 });
  const display = useTransform(spring, (v) => {
    if (format === "usd") return fmtUSD(v);
    if (format === "pct") return fmtPct(v);
    return v.toFixed(0);
  });
  const [text, setText] = useState(() => display.get());

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useMotionValueEvent(display, "change", (v) => setText(v));

  return (
    <span className={`tnum ${className}`}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}
