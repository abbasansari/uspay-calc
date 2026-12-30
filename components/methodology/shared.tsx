import { Info } from "lucide-react";

/** Bullet list with slate markers, used inside methodology panels. */
export function MList({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2">
          <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-navy-400" aria-hidden />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

/** Monospace formula box — tabular figures for rates and thresholds. */
export function Formula({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-hairline bg-muted px-3.5 py-2.5">
      <code className="tnum whitespace-nowrap font-mono text-[13px] leading-relaxed text-navy-800 dark:text-navy-100">
        {children}
      </code>
    </div>
  );
}

/** Neutral "Key Assumptions & What's Excluded" callout. */
export function AssumptionsBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-hairline bg-muted/70 px-4 py-3">
      <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy-600">
        <Info className="h-3.5 w-3.5" aria-hidden />
        Key Assumptions &amp; What&apos;s Excluded
      </p>
      <MList items={Array.isArray(children) ? children : [children]} />
    </div>
  );
}

/** Sources + disclaimer footer rendered at the bottom of each methodology. */
export function SourcesNote({ children }: { children?: React.ReactNode }) {
  return (
    <p className="border-t border-hairline/70 pt-3 text-xs leading-relaxed text-navy-500">
      {children ?? (
        <>
          Based on published IRS guidance —{" "}
          <a
            href="https://www.irs.gov/publications/p15t"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-indigo underline-offset-2 hover:underline"
          >
            Publication 15-T
          </a>{" "}
          (federal withholding), IRS inflation-adjusted 2026 tax brackets and standard deductions,
          and SSA-published Social Security wage-base limits. All calculations are estimates for{" "}
          <strong className="font-semibold text-navy-700">educational and planning purposes only</strong> —
          they are not formal tax, legal, or accounting advice.
        </>
      )}
    </p>
  );
}
