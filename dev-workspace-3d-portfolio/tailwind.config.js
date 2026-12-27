/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./monitor/**/*.{js,ts,jsx,tsx}"
  ],
  corePlugins: {
    // Keep existing 3D app base styles intact; monitor overlay handles its own layout cleanly.
    preflight: false
  },
  theme: {
    extend: {
      colors: {
        "warm-ivory": "#FDF2F0",
        "soft-lavender": "#D7B8EC",
        "light-lilac": "#F1DBF7",
        peach: "#FBCEBE",
        "peach-rose": "#EBD0D8",
        "deep-plum": "#231934",
        "muted-mauve": "#AF95B5",
        "pastel-purple": "#9A75BA"
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"]
      }
    }
  },
  plugins: []
};
