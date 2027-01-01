"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Copy, Download, Link2, Loader2, Printer } from "lucide-react";
import { STATES } from "@/data/taxData2026";

const secondaryBtnClass =
  "inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-semibold text-navy-900 shadow-sm transition-colors hover:bg-navy-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo/40 disabled:cursor-wait disabled:opacity-60 print:hidden dark:hover:bg-slate-800";

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to legacy path
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

function useCopiedFeedback() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );
  const flash = () => {
    setCopied(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2000);
  };
  return { copied, flash };
}

interface StateSelectProps {
  value: string;
  onChange: (code: string) => void;
  id: string;
  ariaLabel?: string;
}

export function StateSelect({ value, onChange, id, ariaLabel }: StateSelectProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-navy-700">
        State
      </label>
      <select
        id={id}
        value={value}
        aria-label={ariaLabel ?? "State"}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-lg border border-line bg-white px-3.5 py-3 text-base text-navy-900 shadow-sm transition-all duration-200 focus:border-indigo focus:outline-none focus:ring-2 focus:ring-indigo/30 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/30"
      >
        {STATES.map((s) => (
          <option
            key={s.code}
            value={s.code}
            className="bg-white text-navy-900 dark:bg-slate-900 dark:text-slate-100"
          >
            {s.name} ({s.code})
          </option>
        ))}
      </select>
    </div>
  );
}

interface MoneyInputProps {
  id: string;
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  decimals?: number;
}

const groupInteger = (intPart: string): string => {
  const stripped = intPart.replace(/^0+(?=\d)/, "");
  return (stripped || "0").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

const toEditable = (v: number, decimals: number): string => {
  if (!Number.isFinite(v)) return "";
  if (decimals <= 0) return groupInteger(String(Math.round(v)));
  const [intPart, fracPart = ""] = Math.abs(v).toFixed(decimals).split(".");
  const frac = fracPart.replace(/0+$/, "");
  const sign = v < 0 ? "-" : "";
  return frac ? `${sign}${groupInteger(intPart)}.${frac}` : `${sign}${groupInteger(intPart)}`;
};

export function MoneyInput({ id, label, value, onChange, min = 0, prefix = "$", decimals = 0 }: MoneyInputProps) {
  const [text, setText] = useState(() => toEditable(value, decimals));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(toEditable(value, decimals));
  }, [value, decimals, focused]);

  const handleChange = (raw: string) => {
    let cleaned = raw.replace(/[^\d.]/g, "");
    if (decimals <= 0) {
      cleaned = cleaned.split(".")[0] ?? "";
    } else {
      const dot = cleaned.indexOf(".");
      if (dot !== -1) {
        const intPart = cleaned.slice(0, dot);
        const fracRaw = cleaned.slice(dot + 1).replace(/\./g, "");
        const frac = fracRaw.slice(0, decimals);
        cleaned = fracRaw.length > 0 ? `${intPart}.${frac}` : `${intPart}.`;
      }
    }
    let display = "";
    if (cleaned !== "") {
      const [intPart, fracPart] = cleaned.split(".");
      display = fracPart === undefined ? groupInteger(intPart) : `${groupInteger(intPart)}.${fracPart}`;
    }
    setText(display);
    const n = Number(cleaned);
    onChange(Number.isFinite(n) ? Math.max(min, n) : min);
  };

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-navy-700">
        {label}
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-navy-400">
          {prefix}
        </span>
        <input
          id={id}
          type="text"
          inputMode={decimals > 0 ? "decimal" : "numeric"}
          autoComplete="off"
          className="no-spinner w-full rounded-lg border border-line bg-white py-3 pl-8 pr-3.5 text-base font-medium text-navy-900 shadow-sm transition-all duration-200 focus:border-indigo focus:outline-none focus:ring-2 focus:ring-indigo/30 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/30"
          value={text}
          onChange={(e) => handleChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </div>
    </div>
  );
}

interface PdfDownloadButtonProps {
  onGenerate: () => Promise<void>;
  label?: string;
}

export function PdfDownloadButton({ onGenerate, label = "Download PDF" }: PdfDownloadButtonProps) {
  const [loading, setLoading] = useState(false);
  return (
    <button
      type="button"
      disabled={loading}
      onClick={async () => {
        setLoading(true);
        try {
          await onGenerate();
        } finally {
          setLoading(false);
        }
      }}
      className={secondaryBtnClass}
    >
      {loading ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
      ) : (
        <Download className="h-3.5 w-3.5" aria-hidden />
      )}
      {loading ? "Generating…" : label}
    </button>
  );
}

interface ShareLinkButtonProps {
  // Canonical share URL built from live calculator state. Falls back to the
  // current location when omitted.
  url?: string;
}

export function ShareLinkButton({ url }: ShareLinkButtonProps) {
  const { copied, flash } = useCopiedFeedback();
  return (
    <button
      type="button"
      onClick={async () => {
        const ok = await copyText(url ?? window.location.href);
        if (ok) flash();
      }}
      className={secondaryBtnClass}
      aria-label="Copy shareable link to this calculation"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-accent" aria-hidden />
      ) : (
        <Link2 className="h-3.5 w-3.5" aria-hidden />
      )}
      {copied ? "Link copied!" : "Share link"}
    </button>
  );
}

interface CopySummaryButtonProps {
  getText: () => string;
  label?: string;
}

export function CopySummaryButton({ getText, label = "Copy summary" }: CopySummaryButtonProps) {
  const { copied, flash } = useCopiedFeedback();
  return (
    <button
      type="button"
      onClick={async () => {
        const ok = await copyText(getText());
        if (ok) flash();
      }}
      className={secondaryBtnClass}
      aria-label="Copy a plain-text summary of these results"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-accent" aria-hidden />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden />
      )}
      {copied ? "Copied!" : label}
    </button>
  );
}

interface PdfPrintButtonProps {
  onGenerate: () => Promise<void>;
  label?: string;
}

const splitBtnClass =
  "inline-flex shrink-0 items-center gap-1.5 bg-card px-3 py-1.5 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo/40 disabled:cursor-wait disabled:opacity-60 print:hidden dark:hover:bg-slate-800";

export function PdfPrintButton({ onGenerate, label = "Download / Print PDF" }: PdfPrintButtonProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const download = async () => {
    setOpen(false);
    setLoading(true);
    try {
      await onGenerate();
    } finally {
      setLoading(false);
    }
  };

  const menuItemClass =
    "flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-navy-700 transition-colors hover:bg-navy-50 focus:outline-none focus-visible:bg-navy-50 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus-visible:bg-slate-800";

  return (
    <div ref={rootRef} className="relative inline-flex">
      <div className="inline-flex overflow-hidden rounded-lg border border-line bg-card shadow-sm">
        <button
          type="button"
          disabled={loading}
          onClick={download}
          className={`${splitBtnClass} rounded-l-lg`}
          aria-label="Download a PDF report of this calculation"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
          ) : (
            <Download className="h-3.5 w-3.5" aria-hidden />
          )}
          {loading ? "Generating…" : label}
        </button>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`${splitBtnClass} rounded-r-lg border-l border-line px-2`}
          aria-label="More PDF and print options"
          aria-haspopup="menu"
          aria-expanded={open}
        >
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
      </div>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-1.5 w-48 overflow-hidden rounded-lg border border-line bg-card py-1 shadow-lg print:hidden dark:shadow-none"
        >
          <button type="button" role="menuitem" onClick={download} className={menuItemClass}>
            <Download className="h-3.5 w-3.5 text-navy-400" aria-hidden />
            Download PDF report
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              window.print();
            }}
            className={menuItemClass}
          >
            <Printer className="h-3.5 w-3.5 text-navy-400" aria-hidden />
            Print this page
          </button>
        </div>
      )}
    </div>
  );
}

export function ResultRow({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  tone?: "default" | "positive" | "negative" | "accent";
}) {
  const toneClass =
    tone === "positive"
      ? "text-accent"
      : tone === "negative"
        ? "text-amber-700 dark:text-amber-400"
        : tone === "accent"
          ? "text-indigo"
          : "text-navy-900";
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5">
      <div>
        <span className="text-sm text-navy-600">{label}</span>
        {hint && <span className="ml-1.5 text-[11px] text-navy-400">{hint}</span>}
      </div>
      <span className={`tnum text-sm font-semibold ${toneClass}`}>{value}</span>
    </div>
  );
}
