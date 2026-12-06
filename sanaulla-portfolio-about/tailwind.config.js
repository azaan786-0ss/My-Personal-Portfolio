/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Warm Pastel Palette
        "warm-ivory": "#FDF2F0",
        "soft-lavender": "#D7B8EC",
        "light-lilac": "#F1DBF7",
        peach: "#FBCEBE",
        "peach-rose": "#EBD0D8",
        "deep-plum": "#231934",
        "muted-mauve": "#AF95B5",
        "pastel-purple": "#9A75BA",
        // Legacy aliases mapped to Warm Pastel Palette
        "dust-grey": "#FDF2F0",
        "dry-sage": "#D7B8EC",
        fern: "#9A75BA",
        "hunter-green": "#7D589D",
        "pine-teal": "#231934",
        "screen-bg": "#F1DBF7",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};
