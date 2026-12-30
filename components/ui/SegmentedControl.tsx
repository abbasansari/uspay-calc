"use client";

import { motion } from "framer-motion";

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
  size?: "sm" | "md";
}

// Pill-style segmented control with a sliding layoutId indicator.
export default function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = "md",
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="inline-flex items-center gap-1 rounded-full border border-hairline bg-navy-100/60 p-1"
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.id)}
            className={`relative flex min-h-[44px] items-center rounded-full px-3.5 font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo sm:min-h-0 sm:py-1.5 ${
              size === "sm" ? "text-xs" : "text-sm"
            } ${active ? "text-white" : "text-navy-600 hover:text-navy-900"}`}
          >
            {active && (
              <motion.span
                layoutId={`seg-${ariaLabel}`}
                className="pointer-events-none absolute inset-0 rounded-full bg-indigo"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
