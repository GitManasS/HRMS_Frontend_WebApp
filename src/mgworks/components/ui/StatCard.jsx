import React from "react";
import { motion } from "framer-motion";
import GlassCard from "./GlassCard";
import AnimatedNumber from "./AnimatedNumber";
import { cn } from "../../lib/cn";

export default function StatCard({
  label,
  value,
  suffix,
  textValue,
  delta,
  hint,
  icon: Icon,
  className,
}) {
  const isNumber = typeof value === "number";
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <GlassCard className={cn("relative overflow-hidden", className)}>
        <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-violet-500/10 blur-2xl" />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-mg-muted">{label}</p>
            <p className="mt-2 font-display text-3xl font-bold tabular-nums text-mg-text">
              {isNumber ? (
                <>
                  <AnimatedNumber value={value} />
                  {suffix ? <span className="text-lg font-semibold text-mg-muted">{suffix}</span> : null}
                </>
              ) : (
                <span>{textValue ?? "—"}</span>
              )}
            </p>
            {delta ? (
              <p className="mt-2 text-xs font-medium text-cyan-700 dark:text-cyan-300/90">{delta}</p>
            ) : null}
            {hint ? <p className="mt-1 text-xs text-mg-muted">{hint}</p> : null}
          </div>
          {Icon ? (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300">
              <Icon className="h-6 w-6" />
            </div>
          ) : null}
        </div>
      </GlassCard>
    </motion.div>
  );
}
