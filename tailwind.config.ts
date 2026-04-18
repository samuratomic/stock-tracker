import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        up: "#ef4444",
        down: "#22c55e",
        "bg-dark": "#0f1118",
        "card-dark": "#1a1d2e",
        "border-dark": "#2a2d3e",
      },
    },
  },
  plugins: [],
};
export default config;
