import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        espresso: "#14301F",
        espressoSoft: "#41594B",
        blush: "#FBF6EE",
        blushDeep: "#F1EADD",
        creamCard: "#FFFEFB",
        pine: "#1B5E3C",
        pineDeep: "#0F3A24",
        gold: "#B7893F",
        goldLight: "#D4AF6A",
        sage: "#6FA98A",
      },
      fontFamily: {
        display: ["var(--font-fraunces)"],
        body: ["var(--font-inter)"],
      },
    },
  },
  plugins: [],
};
export default config;
