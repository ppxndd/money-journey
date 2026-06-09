"use client";

import type { TimelinePeriod } from "@/types";

const options: { value: TimelinePeriod; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

interface PeriodFilterProps {
  value: TimelinePeriod;
  onChange: (period: TimelinePeriod) => void;
}

export function PeriodFilter({ value, onChange }: PeriodFilterProps) {
  return (
    <div className="inline-flex rounded-full bg-stone-200/60 p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
            value === option.value
              ? "bg-white text-amber-950 shadow-sm"
              : "text-stone-600 hover:text-stone-800"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
