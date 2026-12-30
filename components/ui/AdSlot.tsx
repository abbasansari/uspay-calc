import { Megaphone } from "lucide-react";

// Non-intrusive placeholder slot for future ad placements.
export default function AdSlot({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div
      className={`flex min-h-[90px] items-center justify-center rounded-xl border border-dashed border-navy-200 bg-navy-50/50 px-4 ${className}`}
      aria-label={`Advertisement placeholder: ${label}`}
      role="complementary"
    >
      <div className="flex items-center gap-2 text-navy-400">
        <Megaphone className="h-4 w-4" aria-hidden />
        <span className="text-xs font-medium tracking-wide">{label}</span>
      </div>
    </div>
  );
}
