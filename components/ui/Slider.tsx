"use client";

import { useId } from "react";

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  formatValue?: (v: number) => string;
  minLabel?: string;
  maxLabel?: string;
}

export default function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  formatValue,
  minLabel,
  maxLabel,
}: SliderProps) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-navy-700">
          {label}
        </label>
        <span className="tnum text-sm font-semibold text-navy-900">
          {formatValue ? formatValue(value) : value.toLocaleString()}
        </span>
      </div>
      <input
        id={id}
        type="range"
        className="slider w-full"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={formatValue ? formatValue(value) : String(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, #1D4ED8 0%, #1D4ED8 ${pct}%, rgb(var(--slider-track)) ${pct}%, rgb(var(--slider-track)) 100%)`,
        }}
      />
      {(minLabel || maxLabel) && (
        <div className="mt-1 flex justify-between text-[11px] text-navy-400">
          <span>{minLabel ?? min.toLocaleString()}</span>
          <span>{maxLabel ?? max.toLocaleString()}</span>
        </div>
      )}
    </div>
  );
}
