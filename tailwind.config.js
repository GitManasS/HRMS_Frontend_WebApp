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
          "radial-gradient(ellipse 80% 50% at 20% -10%, rgba(224,122,74,0.15), transparent), radial-gradient(ellipse 60% 40% at 90% 10%, rgba(61,155,122,0.1), transparent)",
        "mg-mesh-light":
          "radial-gradient(ellipse 85% 55% at 10% -5%, rgba(196,92,38,0.1), transparent), radial-gradient(ellipse 70% 45% at 95% 0%, rgba(26,77,62,0.08), transparent)",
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
