import * as React from "react";

import { cn } from "../../lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-md border border-neutral-300 bg-white px-3 text-base text-ink outline-none transition focus:border-ink focus:ring-2 focus:ring-neutral-200",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";
