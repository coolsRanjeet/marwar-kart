"use client";

interface Props {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
  /** Options that are sold out: shown crossed out and not selectable. */
  soldOut?: string[];
}

export function OptionGroup({ label, options, value, onChange, error = false, soldOut = [] }: Props) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">
        {label}
        {value && <span className="ml-2 font-normal text-ink-500">{value}</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const out = soldOut.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              disabled={out}
              onClick={() => onChange(opt)}
              aria-pressed={value === opt}
              title={out ? "Sold out" : undefined}
              className={`chip min-w-11 justify-center ${value === opt ? "chip-active" : ""} ${
                out ? "cursor-not-allowed border-dashed text-ink-400 line-through opacity-60 hover:border-ink-900/15" : ""
              }`}
            >
              {opt}
              {out && <span className="sr-only"> (sold out)</span>}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-700">Please select a {label.toLowerCase()}.</p>}
    </fieldset>
  );
}
