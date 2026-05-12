import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17211d",
        moss: "#51685a",
        mint: "#e6f2eb",
        coral: "#e96b4c",
        gold: "#d9a441",
        paper: "#fbfaf6"
      },
      boxShadow: {
        panel: "0 18px 50px rgba(23, 33, 29, 0.09)"
      }
    }
  },
  plugins: []
};

export default config;
