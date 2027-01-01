// Shared route-level skeleton for calculator pages.
// Mirrors each calculator's real layout (header → two-column grid → FAQ →
// methodology) so first navigation paints instantly with zero layout shift.
// Pure markup — safe in Server Components (loading.tsx) and client fallbacks.

export type CalculatorVariant = "rsu" | "scorp" | "relocation" | "quarterly" | "hourly";

const VARIANT_LABEL: Record<CalculatorVariant, string> = {
  rsu: "RSU & equity compensation",
  scorp: "1099 vs W-2 / S-Corp",
  relocation: "state relocation",
  quarterly: "quarterly estimated tax",
  hourly: "hourly rate",
};

interface CalculatorSkeletonProps {
  variant: CalculatorVariant;
  className?: string;
}

export default function CalculatorSkeleton({ variant, className = "" }: CalculatorSkeletonProps) {
  return (
    <div
      className={`mx-auto max-w-6xl px-4 pt-8 pb-28 sm:px-6 lg:pb-16 ${className}`}
      aria-busy="true"
    >
      <p className="sr-only" role="status">
        Loading {VARIANT_LABEL[variant]} calculator…
      </p>

      {/* Page header */}
      <div aria-hidden>
        <Bar className="h-8 w-3/4 max-w-sm sm:h-9" />
        <Bar className="mt-3 h-4 w-full max-w-2xl" />
        <Bar className="mt-2 h-4 w-2/3 max-w-xl" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <InputsColumn variant={variant} />
        <ResultsColumn variant={variant} />
      </div>

      {/* Mobile summary bar placeholder (< lg only) */}
      <div
        aria-hidden
        className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-card/95 px-4 py-3 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="space-y-1.5">
            <Bar className="h-2.5 w-28" />
            <Bar className="h-5 w-24" />
          </div>
          <Bar className="h-11 w-28 rounded-full" />
        </div>
      </div>

      <FaqSkeleton />
      <MethodologySkeleton />
    </div>
  );
}

/* ---------- primitives ---------- */

function Bar({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`animate-pulse rounded bg-navy-200 motion-reduce:animate-none ${className}`}
    />
  );
}

/** Inset field well — matches input height (py-3 + text-base ≈ 48px). */
function Well({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`h-12 animate-pulse rounded-lg border border-line bg-navy-100 motion-reduce:animate-none ${className}`}
    />
  );
}

function SkeletonField({
  labelClass = "h-3.5 w-28",
  className = "",
}: {
  labelClass?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <Bar className={`mb-1.5 ${labelClass}`} />
      <Well />
    </div>
  );
}

function SkeletonCard({
  titleClass = "h-4 w-36",
  subtitleClass = "h-3 w-56",
  right,
  children,
  className = "",
  bodyClassName = "px-5 py-4",
}: {
  titleClass?: string;
  subtitleClass?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-line bg-card shadow-[0_0_0_1px_rgba(15,23,42,0.02),0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:shadow-none ${className}`}
    >
      <header className="flex items-start justify-between gap-3 border-b border-hairline/70 px-5 py-4">
        <div className="space-y-1.5">
          <Bar className={titleClass} />
          <Bar className={subtitleClass} />
        </div>
        {right}
      </header>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

function SkeletonSegmented({
  widths = ["w-20", "w-24", "w-16"],
  className = "",
}: {
  widths?: string[];
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={`inline-flex items-center gap-1 rounded-full border border-hairline bg-navy-100/60 p-1 ${className}`}
    >
      {widths.map((w, i) => (
        <div key={i} className={`h-8 animate-pulse rounded-full bg-navy-200/80 motion-reduce:animate-none ${w}`} />
      ))}
    </div>
  );
}

function SkeletonSlider() {
  return (
    <div aria-hidden>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <Bar className="h-3.5 w-44" />
        <Bar className="h-4 w-20" />
      </div>
      <div className="h-1.5 animate-pulse rounded-full bg-navy-200 motion-reduce:animate-none" />
    </div>
  );
}

function SkeletonNote({ lines = 2 }: { lines?: number }) {
  return (
    <div aria-hidden className="space-y-1.5">
      {Array.from({ length: lines }).map((_, i) => (
        <Bar key={i} className={`h-3 ${i === lines - 1 ? "w-2/3" : "w-full"}`} />
      ))}
    </div>
  );
}

function AdSkeleton() {
  return (
    <div
      aria-hidden
      className="flex min-h-[90px] animate-pulse items-center justify-center rounded-xl border border-dashed border-navy-200 bg-navy-50/50 motion-reduce:animate-none"
    >
      <Bar className="h-3 w-44" />
    </div>
  );
}

/** Emerald-tinted takeaway panel used inside hero skeleton cards. */
function TakeawayPanel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      aria-hidden
      className={`rounded-xl border border-accent-100/60 bg-accent-50 px-4 py-4 ${className}`}
    >
      {children}
    </div>
  );
}

function ResultRows({ count, className = "" }: { count: number; className?: string }) {
  return (
    <div aria-hidden className={`mt-2 space-y-0.5 divide-y divide-hairline/60 ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-baseline justify-between gap-3 py-1.5">
          <Bar className={`h-3.5 ${i % 2 ? "w-44" : "w-52"}`} />
          <Bar className="h-4 w-20" />
        </div>
      ))}
    </div>
  );
}

/** Fake bar-chart area. `horizontal` mirrors the RSU stacked-bar card. */
export function ChartSkeleton({
  layout = "vertical",
  className = "",
}: {
  layout?: "vertical" | "horizontal";
  className?: string;
}) {
  if (layout === "horizontal") {
    return (
      <div aria-hidden className={`flex h-full w-full flex-col justify-center gap-5 px-2 ${className}`}>
        {[88, 64, 46].map((w, i) => (
          <div key={i} className="space-y-1.5">
            <div className="h-3 w-24 animate-pulse rounded bg-navy-200 motion-reduce:animate-none" />
            <div
              className="flex h-7 animate-pulse gap-1 rounded-md bg-navy-100 motion-reduce:animate-none"
              style={{ width: `${w}%` }}
            >
              <div className="h-full w-2/5 rounded-l-md bg-navy-200" />
              <div className="h-full w-1/4 bg-navy-200/60" />
              <div className="h-full flex-1 rounded-r-md bg-navy-200/40" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  const heights = [46, 72, 58, 84, 64, 76];
  return (
    <div aria-hidden className={`flex h-full w-full items-end gap-3 px-2 pb-5 pt-6 ${className}`}>
      {heights.map((h, i) => (
        <div
          key={i}
          className="flex-1 animate-pulse rounded-t bg-navy-200 motion-reduce:animate-none"
          style={{ height: `${h}%` }}
        />
      ))}
    </div>
  );
}

/* ---------- per-variant columns ---------- */

function InputsColumn({ variant }: { variant: CalculatorVariant }) {
  if (variant === "rsu") {
    return (
      <div aria-hidden className="space-y-4">
        <SkeletonCard titleClass="h-4 w-40" subtitleClass="h-3 w-52">
          <div className="grid gap-4 sm:grid-cols-2">
            <SkeletonField labelClass="h-3.5 w-32" />
            <SkeletonField labelClass="h-3.5 w-16" />
          </div>
          <div className="mt-4">
            <Bar className="mb-1.5 h-3.5 w-24" />
            <SkeletonSegmented widths={["w-16", "w-20", "w-14"]} />
          </div>
        </SkeletonCard>

        <SkeletonCard titleClass="h-4 w-28" subtitleClass="h-3 w-64">
          <SkeletonSlider />
          <div className="mt-4">
            <Bar className="mb-1.5 h-3.5 w-44" />
            <SkeletonSegmented widths={["w-32", "w-32"]} />
          </div>
        </SkeletonCard>

        <SkeletonCard titleClass="h-4 w-44" subtitleClass="h-3 w-60">
          <div className="grid gap-4 sm:grid-cols-3">
            <SkeletonField labelClass="h-3.5 w-24" />
            <SkeletonField labelClass="h-3.5 w-24" />
            <SkeletonField labelClass="h-3.5 w-24" />
          </div>
        </SkeletonCard>

        <AdSkeleton />
      </div>
    );
  }

  if (variant === "scorp") {
    return (
      <div aria-hidden className="space-y-4">
        <SkeletonCard titleClass="h-4 w-36" subtitleClass="h-3 w-48">
          <div className="space-y-4">
            <SkeletonField labelClass="h-3.5 w-44" />
            <SkeletonField labelClass="h-3.5 w-48" />
            <div className="rounded-lg bg-navy-50 px-3.5 py-2.5">
              <div className="flex items-center justify-between">
                <Bar className="h-3.5 w-40" />
                <Bar className="h-4 w-24" />
              </div>
            </div>
          </div>
        </SkeletonCard>

        <SkeletonCard titleClass="h-4 w-28" subtitleClass="h-3 w-60">
          <div className="space-y-4">
            <div>
              <Bar className="mb-1.5 h-3.5 w-24" />
              <SkeletonSegmented widths={["w-16", "w-20", "w-14"]} />
            </div>
            <SkeletonField labelClass="h-3.5 w-16" />
          </div>
        </SkeletonCard>

        <SkeletonCard titleClass="h-4 w-40" subtitleClass="h-3 w-56">
          <div className="space-y-5">
            <SkeletonSlider />
            <SkeletonField labelClass="h-3.5 w-48" />
            <SkeletonNote lines={2} />
          </div>
        </SkeletonCard>

        <AdSkeleton />
      </div>
    );
  }

  if (variant === "quarterly") {
    return (
      <div aria-hidden className="space-y-4">
        <SkeletonCard titleClass="h-4 w-44" subtitleClass="h-3 w-56">
          <div className="space-y-4">
            <SkeletonField labelClass="h-3.5 w-56" />
            <SkeletonField labelClass="h-3.5 w-40" />
          </div>
        </SkeletonCard>
        <SkeletonCard titleClass="h-4 w-28" subtitleClass="h-3 w-60">
          <div className="space-y-4">
            <div>
              <Bar className="mb-1.5 h-3.5 w-24" />
              <SkeletonSegmented widths={["w-16", "w-20", "w-14"]} />
            </div>
            <SkeletonField labelClass="h-3.5 w-16" />
          </div>
        </SkeletonCard>
        <AdSkeleton />
      </div>
    );
  }

  if (variant === "hourly") {
    return (
      <div aria-hidden className="space-y-4">
        <SkeletonCard titleClass="h-4 w-36" subtitleClass="h-3 w-52">
          <div className="space-y-4">
            <SkeletonField labelClass="h-3.5 w-44" />
            <SkeletonField labelClass="h-3.5 w-48" />
            <SkeletonField labelClass="h-3.5 w-52" />
          </div>
        </SkeletonCard>
        <SkeletonCard titleClass="h-4 w-36" subtitleClass="h-3 w-60">
          <div className="space-y-5">
            <SkeletonSlider />
            <SkeletonSlider />
            <SkeletonSlider />
          </div>
        </SkeletonCard>
        <AdSkeleton />
      </div>
    );
  }

  // relocation
  return (
    <div aria-hidden className="space-y-4">
      <SkeletonCard titleClass="h-4 w-36" subtitleClass="h-3 w-44">
        <SkeletonField labelClass="h-3.5 w-44" />
        <div className="mt-4">
          <Bar className="mb-1.5 h-3.5 w-24" />
          <SkeletonSegmented widths={["w-16", "w-20", "w-14"]} />
        </div>
      </SkeletonCard>

      <SkeletonCard titleClass="h-4 w-20" subtitleClass="h-3 w-56">
        <div className="grid gap-4">
          <SkeletonField labelClass="h-3.5 w-20" />
          <div className="flex items-center justify-center">
            <div className="h-8 w-8 animate-pulse rounded-full bg-navy-100 motion-reduce:animate-none" />
          </div>
          <SkeletonField labelClass="h-3.5 w-20" />
        </div>
      </SkeletonCard>

      <SkeletonCard titleClass="h-4 w-32" subtitleClass="h-3 w-64">
        <SkeletonField labelClass="h-3.5 w-56" />
        <div className="mt-2">
          <SkeletonNote lines={1} />
        </div>
      </SkeletonCard>
    </div>
  );
}

function HeroSkeleton({ variant }: { variant: CalculatorVariant }) {
  return (
    <SkeletonCard
      titleClass="h-4 w-44"
      subtitleClass="h-3 w-64"
      right={
        <div className="flex items-center gap-2">
          <Bar className="h-6 w-24 rounded-full" />
          <Bar className="h-8 w-28 rounded-lg" />
        </div>
      }
    >
      <TakeawayPanel>
        <Bar className="h-10 w-48 max-w-full" />
        <Bar className="mt-2.5 h-3.5 w-64 max-w-full" />
        {variant === "relocation" && (
          <div className="mt-3 grid grid-cols-2 gap-3">
            {[0, 1].map((i) => (
              <div key={i} className="rounded-lg bg-card px-3 py-2.5">
                <Bar className="h-2.5 w-16" />
                <Bar className="mt-1.5 h-4 w-20" />
              </div>
            ))}
          </div>
        )}
      </TakeawayPanel>

      {variant === "scorp" && (
        <>
          <div className="mt-3 h-2 animate-pulse overflow-hidden rounded-full bg-navy-100 motion-reduce:animate-none">
            <div className="h-full w-2/3 rounded-full bg-accent/70" />
          </div>
          <div className="mt-3 flex justify-between">
            <Bar className="h-3 w-40" />
            <Bar className="h-3 w-16" />
          </div>
        </>
      )}

      {variant === "rsu" && (
        <div className="mt-3 flex items-end justify-between">
          <Bar className="h-3 w-36" />
          <Bar className="h-3 w-24" />
        </div>
      )}
    </SkeletonCard>
  );
}

function ResultsColumn({ variant }: { variant: CalculatorVariant }) {
  return (
    <div className="space-y-4">
      <HeroSkeleton variant={variant} />

      {variant === "rsu" && (
        <SkeletonCard titleClass="h-4 w-36" subtitleClass="h-3 w-64">
          <div className="h-64 sm:h-72">
            <ChartSkeleton layout="horizontal" />
          </div>
          <ResultRows count={5} />
        </SkeletonCard>
      )}

      {variant === "scorp" && (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className={`rounded-xl border p-4 ${i === 2 ? "border-accent bg-accent-50/50" : "border-hairline bg-card"}`}
              >
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-pulse rounded bg-navy-200 motion-reduce:animate-none" />
                  <Bar className="h-3 w-20" />
                </div>
                <Bar className="mt-3 h-2.5 w-16" />
                <Bar className="mt-1.5 h-7 w-28" />
                <Bar className="mt-1.5 h-2.5 w-12" />
                <div className="mt-2 flex justify-between">
                  <Bar className="h-2.5 w-14" />
                  <Bar className="h-2.5 w-16" />
                </div>
              </div>
            ))}
          </div>
          <SkeletonCard titleClass="h-4 w-28" subtitleClass="h-3 w-52">
            <div className="h-64 sm:h-80">
              <ChartSkeleton />
            </div>
          </SkeletonCard>
        </>
      )}

      {variant === "quarterly" && (
        <>
          <SkeletonCard
            titleClass="h-4 w-48"
            subtitleClass="h-3 w-56"
            right={
              <div className="flex items-center gap-2">
                <Bar className="h-6 w-24 rounded-full" />
                <Bar className="h-8 w-28 rounded-lg" />
              </div>
            }
          >
            <TakeawayPanel>
              <Bar className="h-10 w-44 max-w-full" />
              <Bar className="mt-2.5 h-3.5 w-60 max-w-full" />
            </TakeawayPanel>
          </SkeletonCard>
          <SkeletonCard titleClass="h-4 w-36" subtitleClass="h-3 w-52">
            <ResultRows count={5} />
          </SkeletonCard>
          <SkeletonCard titleClass="h-4 w-44" subtitleClass="h-3 w-56">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="rounded-lg border border-hairline bg-navy-50/60 px-3 py-2.5">
                  <Bar className="h-2.5 w-14" />
                  <Bar className="mt-1.5 h-3.5 w-12" />
                  <Bar className="mt-1 h-5 w-20" />
                </div>
              ))}
            </div>
          </SkeletonCard>
        </>
      )}

      {variant === "hourly" && (
        <>
          <SkeletonCard
            titleClass="h-4 w-52"
            subtitleClass="h-3 w-60"
            right={
              <div className="flex items-center gap-2">
                <Bar className="h-6 w-24 rounded-full" />
                <Bar className="h-8 w-28 rounded-lg" />
              </div>
            }
          >
            <TakeawayPanel>
              <Bar className="h-10 w-48 max-w-full" />
              <Bar className="mt-2.5 h-3.5 w-64 max-w-full" />
            </TakeawayPanel>
          </SkeletonCard>
          <div className="grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-xl border border-hairline bg-card p-4">
                <Bar className="h-3 w-20" />
                <Bar className="mt-2 h-7 w-28" />
                <Bar className="mt-1.5 h-2.5 w-24" />
              </div>
            ))}
          </div>
          <SkeletonCard titleClass="h-4 w-32" subtitleClass="h-3 w-56">
            <div className="mb-3 flex h-3 w-full animate-pulse gap-1 overflow-hidden rounded-full bg-navy-100 motion-reduce:animate-none">
              <div className="h-full w-2/5 rounded-l-full bg-indigo/70" />
              <div className="h-full w-1/5 bg-navy-300/70" />
              <div className="h-full w-1/5 bg-navy-400/50" />
              <div className="h-full flex-1 rounded-r-full bg-amber-400/70" />
            </div>
            <ResultRows count={4} />
          </SkeletonCard>
        </>
      )}

      {variant === "relocation" && (
        <>
          <SkeletonCard titleClass="h-4 w-24" subtitleClass="h-3 w-56">
            <div className="grid grid-cols-2 gap-3">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className={`rounded-xl border p-4 ${i === 1 ? "border-indigo/40 bg-indigo-50/50" : "border-hairline bg-card"}`}
                >
                  <Bar className="h-3 w-8" />
                  <Bar className="mt-1.5 h-4 w-24" />
                  <div className="mt-3 space-y-1.5">
                    {[0, 1, 2, 3].map((r) => (
                      <div key={r} className="flex justify-between">
                        <Bar className="h-2.5 w-16" />
                        <Bar className="h-2.5 w-14" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 space-y-1.5 divide-y divide-hairline/60 border-t border-hairline/70 pt-1">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex justify-between py-1.5">
                  <Bar className="h-3.5 w-32" />
                  <Bar className="h-4 w-28" />
                </div>
              ))}
            </div>
          </SkeletonCard>
          <SkeletonCard titleClass="h-4 w-28" subtitleClass="h-3 w-56">
            <div className="h-64 sm:h-80">
              <ChartSkeleton />
            </div>
          </SkeletonCard>
        </>
      )}
    </div>
  );
}

/* ---------- lower sections ---------- */

function FaqSkeleton() {
  return (
    <div className="mt-10" aria-hidden>
      <Bar className="mb-3 h-6 w-52" />
      <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-card">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center justify-between gap-4 px-5 py-4">
            <Bar className={`h-4 ${i % 2 === 0 ? "w-2/3" : "w-3/5"} max-w-md`} />
            <Bar className="h-4 w-4 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}

function MethodologySkeleton() {
  return (
    <section id="methodology" className="mt-10 scroll-mt-24" aria-hidden>
      <div className="overflow-hidden rounded-2xl border border-line bg-card shadow-[0_0_0_1px_rgba(15,23,42,0.02),0_1px_2px_rgba(15,23,42,0.04)] transition-colors duration-200 dark:shadow-none">
        <header className="flex items-center gap-3 border-b border-hairline/70 bg-muted/60 px-5 py-4">
          <div className="h-9 w-9 shrink-0 animate-pulse rounded-xl bg-card motion-reduce:animate-none" />
          <div className="space-y-1.5">
            <Bar className="h-4 w-48" />
            <Bar className="h-3 w-36" />
          </div>
        </header>
        <div className="divide-y divide-hairline/70">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4 px-5 py-4">
              <Bar className={`h-4 ${i % 2 === 0 ? "w-64" : "w-72"} max-w-[70%]`} />
              <Bar className="h-4 w-4 shrink-0" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
