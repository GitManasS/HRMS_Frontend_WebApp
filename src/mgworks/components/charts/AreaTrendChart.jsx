import React, { useMemo } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { useMGWorksTheme } from "../../hooks/useMGWorksTheme";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function AreaTrendChart({ labels, hires, exits, className }) {
  const { isDark } = useMGWorksTheme();

  const data = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: "Hires",
          data: hires,
          fill: true,
          tension: 0.4,
          borderColor: isDark ? "rgba(167, 139, 250, 1)" : "rgba(109, 40, 217, 1)",
          backgroundColor: isDark ? "rgba(139, 92, 246, 0.22)" : "rgba(139, 92, 246, 0.15)",
          pointRadius: 3,
          pointHoverRadius: 5,
        },
        {
          label: "Exits",
          data: exits,
          fill: true,
          tension: 0.4,
          borderColor: isDark ? "rgba(34, 211, 238, 0.95)" : "rgba(14, 116, 144, 1)",
          backgroundColor: isDark ? "rgba(34, 211, 238, 0.12)" : "rgba(14, 165, 233, 0.12)",
          pointRadius: 3,
          pointHoverRadius: 5,
        },
      ],
    }),
    [labels, hires, exits, isDark]
  );

  const options = useMemo(() => {
    const tick = isDark ? "#8b8ba3" : "#64748b";
    const grid = isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.08)";
    const legend = isDark ? "#c4b5fd" : "#6d28d9";
    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: {
          position: "top",
          align: "end",
          labels: { color: legend, usePointStyle: true, boxWidth: 8 },
        },
        tooltip: {
          backgroundColor: isDark ? "rgba(12, 12, 20, 0.92)" : "rgba(255, 255, 255, 0.98)",
          titleColor: isDark ? "#e8e8f0" : "#0f172a",
          bodyColor: isDark ? "#a5b4fc" : "#475569",
          borderColor: isDark ? "rgba(139,92,246,0.35)" : "rgba(109,40,217,0.2)",
          borderWidth: 1,
        },
      },
      scales: {
        x: {
          ticks: { color: tick },
          grid: { color: grid },
        },
        y: {
          ticks: { color: tick },
          grid: { color: grid },
          beginAtZero: true,
        },
      },
    };
  }, [isDark]);

  return (
    <div className={className} style={{ height: 260 }}>
      <Line data={data} options={options} />
    </div>
  );
}
