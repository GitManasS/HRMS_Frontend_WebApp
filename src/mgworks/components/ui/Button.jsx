import React from "react";
import { cn } from "../../lib/cn";

const variants = {
  primary:
    "bg-mg-accent text-white shadow-glow hover:brightness-105 active:scale-[0.98]",
  ghost: "bg-mg-subtle text-mg-text border border-mg-border hover:bg-mg-subtle-hover",
  outline:
    "border border-mg-accent/40 text-mg-accent bg-transparent hover:bg-mg-accent-soft",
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
