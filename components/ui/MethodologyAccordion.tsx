"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpenText, ChevronDown } from "lucide-react";

export interface MethodologyItem {
  id: string;
  title: string;
  children: React.ReactNode;
}

interface MethodologyAccordionProps {
  /** Section heading, e.g. "How We Calculate This" */
  title?: string;
  /** Badge-like subtitle, e.g. "2026 Methodology" */
  period?: string;
  items: MethodologyItem[];
  /** Indexes of items expanded on first render. Defaults to the first item. */
  defaultOpen?: number[];
}

export default function MethodologyAccordion({
  title = "How We Calculate This",
  period = "2026 Methodology",
  items,
  defaultOpen = [0],
}: MethodologyAccordionProps) {
  const [open, setOpen] = useState<Set<number>>(() => new Set(defaultOpen));
  const uid = useId();

  const toggle = (i: number) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  return (
    <section id="methodology" className="mt-10 scroll-mt-24" aria-labelledby={`${uid}-heading`}>
      <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_0_0_1px_rgba(15,23,42,0.02),0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:shadow-none">
        <header className="flex items-center gap-3 border-b border-hairline/70 bg-muted/60 px-5 py-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-card">
            <BookOpenText className="h-5 w-5 text-indigo" aria-hidden />
          </span>
          <div>
            <h2 id={`${uid}-heading`} className="text-sm font-semibold text-navy-900">
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-navy-500">{period}</p>
          </div>
        </header>

        <div className="divide-y divide-hairline/70">
          {items.map((item, i) => {
            const isOpen = open.has(i);
            const panelId = `${uid}-panel-${i}`;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  id={`${uid}-btn-${i}`}
                  onClick={() => toggle(i)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-200 hover:bg-navy-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo"
                >
                  <span className="text-sm font-medium text-navy-900">{item.title}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                    className="flex shrink-0"
                  >
                    <ChevronDown className="h-4 w-4 text-navy-400" aria-hidden />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={`${uid}-btn-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-3 px-5 pb-5 pt-1 text-sm leading-relaxed text-navy-700">
                        {item.children}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
