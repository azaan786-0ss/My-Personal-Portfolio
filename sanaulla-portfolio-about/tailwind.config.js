/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "dust-grey": "#DAD7CD",
        "dry-sage": "#A3B18A",
        fern: "#588157",
        "hunter-green": "#3A5A40",
        "pine-teal": "#344E41",
        "screen-bg": "#EFECE6",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};
