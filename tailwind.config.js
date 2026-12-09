/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gw: {
          // Token semantik: nilai light/dark ada di globals.css (`:root` / `.dark`).
          // Format channel RGB agar modifier opacity Tailwind tetap bekerja.
          bg: 'rgb(var(--gw-bg) / <alpha-value>)',
          card: 'rgb(var(--gw-card) / <alpha-value>)',
          border: 'rgb(var(--gw-border) / <alpha-value>)',
          ink: 'rgb(var(--gw-ink) / <alpha-value>)',
          body: 'rgb(var(--gw-body) / <alpha-value>)',
          muted: 'rgb(var(--gw-muted) / <alpha-value>)',
          soft: 'rgb(var(--gw-soft) / <alpha-value>)',
          primary: "#047857",
          primaryHover: "#065F46",
          accent: "#059669",
          track: 'rgb(var(--gw-track) / <alpha-value>)',
          line: 'rgb(var(--gw-line) / <alpha-value>)',
          subtle: 'rgb(var(--gw-subtle) / <alpha-value>)',
          deep: "#0B1120",
          techCard: "#0F172A",
          techBorder: "#1E293B",
          techIcon: "#052E2B"
        },
        waste: {
          glass: "#06b6d4",     // cyan-500
          cardboard: "#d97706", // amber-700 / orange-600
          paper: "#0ea5e9",     // sky-500
          metal: "#64748b",     // slate-500
          organic: "#10b981",   // emerald-500
          plastic: "#f59e0b",   // amber-500
        },
        dark: {
          bg: "#0B0F17",
          card: "#111827",
          cardHover: "#182234",
          border: "#1F2937",
          subtle: "#374151"
        }
      },
      fontFamily: {
        sans: ['"Noto Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 2.5s ease-in-out infinite alternate',
        'conveyor': 'conveyor 1.2s linear infinite',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(0%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        conveyor: {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '40px 0' },
        }
      }
    },
  },
  plugins: [],
};
