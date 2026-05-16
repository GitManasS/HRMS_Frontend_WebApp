import React from "react";
import { cn } from "../../lib/cn";

const variants = {
  primary:
    "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-glow hover:shadow-lg hover:from-violet-500 hover:to-fuchsia-500",
  ghost: "bg-mg-subtle text-mg-text border border-mg-border hover:bg-mg-subtle-hover dark:bg-white/5 dark:hover:bg-white/10",
  outline:
    "border border-mg-accent/50 text-mg-accent-bright bg-transparent hover:bg-violet-500/10",
};

export default function Button({
  children,
  className,
  variant = "primary",
  type = "button",
  disabled,
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        "mg-focus-ring inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all disabled:opacity-50 disabled:pointer-events-none",
        variants[variant] || variants.primary,
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
