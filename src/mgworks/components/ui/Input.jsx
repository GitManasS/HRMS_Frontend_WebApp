import React from "react";
import { cn } from "../../lib/cn";

export default function Input({ label, error, className, id, ...rest }) {
  const inputId = id || rest.name || `mg-input-${label?.replace(/\s/g, "-")}`;
  return (
    <label className="block w-full" htmlFor={inputId}>
      {label ? (
        <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-mg-muted">
          {label}
        </span>
      ) : null}
      <input
        id={inputId}
        className={cn(
          "mg-focus-ring w-full rounded-xl border border-mg-border bg-mg-surface/80 px-3.5 py-2.5 text-sm text-mg-text placeholder:text-mg-muted/70 dark:bg-mg-surface/80",
          "focus:border-mg-accent/50",
          error && "border-rose-500/50",
          className
        )}
        {...rest}
      />
      {error ? <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{error}</p> : null}
    </label>
  );
}
