"use client";

import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";

interface MobileSummaryBarProps {
  label: string;
  value: React.ReactNode;
  valueClassName?: string;
  targetId?: string;
}

// Compact sticky bottom bar visible only on small screens (< lg).
export default function MobileSummaryBar({
  label,
  value,
  valueClassName = "text-navy-900",
  targetId = "calc-results",
}: MobileSummaryBarProps) {
  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1], delay: 0.2 }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-card/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md print:hidden lg:hidden"
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium uppercase tracking-wide text-navy-400">
            {label}
          </p>
          <div className={`tnum truncate text-lg font-semibold ${valueClassName}`}>{value}</div>
        </div>
        <button
          type="button"
          onClick={() =>
            document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
          className="flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-indigo px-4 text-sm font-medium text-white transition-all duration-200 hover:bg-indigo-600 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo"
        >
          Breakdown
          <ArrowDown className="h-4 w-4" aria-hidden />
        </button>
      </div>
    </motion.div>
  );
}
