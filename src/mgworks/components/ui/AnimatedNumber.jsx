import React from "react";
import { useAnimatedCounter } from "../../hooks/useAnimatedCounter";

export default function AnimatedNumber({
  value,
  duration = 1200,
  enabled = true,
  format,
  className,
}) {
  const numeric = typeof value === "number" ? value : 0;
  const animated = useAnimatedCounter(numeric, duration, enabled && typeof value === "number");
  const display = typeof value === "number" ? animated : value;
  const text = format ? format(display) : display;
  return <span className={className}>{text}</span>;
}
