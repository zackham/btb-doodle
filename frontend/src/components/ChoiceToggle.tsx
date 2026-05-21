import { motion } from "framer-motion";

import { cn } from "../lib/utils";
import type { Choice } from "../types/poll";

const OPTIONS: Array<{ value: Choice; label: string; className: string }> = [
  { value: "yes", label: "Yes", className: "data-[selected=true]:bg-green-600" },
  {
    value: "if_need_be",
    label: "If need be",
    className: "data-[selected=true]:bg-amber-400 data-[selected=true]:text-neutral-950",
  },
  { value: "no", label: "No", className: "data-[selected=true]:bg-neutral-700" },
];

interface ChoiceToggleProps {
  value: Choice;
  onChange: (value: Choice) => void;
  name?: string;
  disabled?: boolean;
}

export function ChoiceToggle({ value, onChange, name, disabled = false }: ChoiceToggleProps) {
  return (
    <div
      role="group"
      aria-label={name ?? "Availability choice"}
      className="grid grid-cols-3 rounded-md border border-neutral-200 bg-neutral-100 p-1"
    >
      {OPTIONS.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            data-selected={selected}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative h-9 rounded px-2 text-sm font-medium text-neutral-700 transition data-[selected=true]:text-white disabled:cursor-not-allowed disabled:opacity-70",
              option.className,
            )}
          >
            {selected ? (
              <motion.span
                layoutId={`choice-thumb-${name ?? "default"}`}
                className="absolute inset-0 rounded bg-inherit"
                transition={{ type: "spring", stiffness: 450, damping: 34 }}
              />
            ) : null}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
