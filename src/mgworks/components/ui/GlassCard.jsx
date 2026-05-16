import React from "react";
import { cn } from "../../lib/cn";

export default function GlassCard({ children, className, padding = true, ...rest }) {
  return (
    <div
      className={cn(
        "mg-glass rounded-2xl",
        padding && "p-5",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
