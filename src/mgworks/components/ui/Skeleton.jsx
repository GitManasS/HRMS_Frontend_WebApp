import React from "react";
import { cn } from "../../lib/cn";

export default function Skeleton({ className }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 bg-[length:200%_100%] dark:from-white/5 dark:via-white/10 dark:to-white/5",
        className
      )}
      aria-hidden
    />
  );
}
