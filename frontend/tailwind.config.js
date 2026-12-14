/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class", '[data-theme="dark"]'],
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--bg)",
        elevated: "var(--bg-elevated)",
        surface: {
          DEFAULT: "var(--surface)",
          hover: "var(--surface-hover)",
        },
        ink: {
          DEFAULT: "var(--text)",
          muted: "var(--muted)",
          quiet: "var(--quiet)",
        },
        electric: "var(--electric)",
        accent: {
          blue: "var(--electric)",
          cyan: "var(--cyan)",
          violet: "var(--violet)",
        },
        line: {
          DEFAULT: "var(--border)",
          strong: "var(--border-strong)",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      maxWidth: {
        editorial: "1320px",
        ultrawide: "1480px",
      },
      transitionDuration: {
        fast: "150ms",
        normal: "220ms",
        medium: "350ms",
        slow: "500ms",
      },
    },
  },
  plugins: [],
};
