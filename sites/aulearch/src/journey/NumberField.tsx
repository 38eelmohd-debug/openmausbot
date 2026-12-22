"use client";

import { useState } from "react";

export default function NumberField({
  id,
  label,
  unit,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  id: string;
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (n: number) => void;
}) {
  // While typing, keep what was typed; the estimate only ever sees a number in range.
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <div className="num">
      <label htmlFor={id}>{label}</label>
      <span>
        <input
          id={id}
          type="number"
          inputMode={step < 1 ? "decimal" : "numeric"}
          min={min}
          max={max}
          step={step}
          value={draft ?? value}
          onChange={(e) => {
            setDraft(e.target.value);
            const n = Number(e.target.value);
            if (e.target.value !== "" && n >= min && n <= max) onChange(n);
          }}
          onBlur={() => {
            if (draft !== null && draft !== "") onChange(Math.min(max, Math.max(min, Number(draft))));
            setDraft(null);
          }}
        />
        {unit}
      </span>
    </div>
  );
}
