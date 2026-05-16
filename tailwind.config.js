/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        display: ['"Syne"', "system-ui", "sans-serif"],
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      colors: {
        mg: {
          bg: "var(--mg-bg)",
          "bg-subtle": "var(--mg-bg-subtle)",
          surface: "var(--mg-surface)",
          "surface-muted": "var(--mg-surface-muted)",
          elevated: "var(--mg-elevated)",
          subtle: "var(--mg-subtle)",
          "subtle-hover": "var(--mg-subtle-hover)",
          border: "var(--mg-border)",
          "border-strong": "var(--mg-border-strong)",
          muted: "var(--mg-muted)",
          text: "var(--mg-text)",
          accent: "var(--mg-accent)",
          "accent-bright": "var(--mg-accent-bright)",
          "accent-soft": "var(--mg-accent-soft)",
          cyan: "var(--mg-cyan)",
          "cyan-soft": "var(--mg-cyan-soft)",
          void: "var(--mg-bg)",
          base: "var(--mg-bg-subtle)",
        },
      },
      backgroundImage: {
        "mg-mesh":
          "radial-gradient(ellipse 80% 50% at 20% -10%, rgba(139,92,246,0.25), transparent), radial-gradient(ellipse 60% 40% at 90% 10%, rgba(34,211,238,0.12), transparent), radial-gradient(ellipse 50% 30% at 50% 100%, rgba(59,130,246,0.08), transparent)",
        "mg-mesh-light":
          "radial-gradient(ellipse 85% 55% at 10% -5%, rgba(124,58,237,0.16), transparent), radial-gradient(ellipse 70% 45% at 95% 0%, rgba(14,165,233,0.12), transparent), radial-gradient(ellipse 55% 35% at 50% 100%, rgba(99,102,241,0.07), transparent)",
      },
      boxShadow: {
        glass: "var(--mg-shadow-card)",
        "glass-lg": "0 20px 48px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(15, 23, 42, 0.04)",
        glow: "var(--mg-shadow-glow)",
        "glow-cyan": "0 0 32px rgba(14, 165, 233, 0.2)",
        "card-light": "0 1px 3px rgba(15, 23, 42, 0.08), 0 8px 24px rgba(15, 23, 42, 0.06)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        shimmer: "shimmer 2s linear infinite",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
    },
  },
  plugins: [],
};
