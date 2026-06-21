import type { Config } from "tailwindcss";

/**
 * Tailwind v3 (gaya `@tailwind base/components/utilities` di app/globals.css).
 * `content` mencakup semua lokasi className aktual agar class tidak ter-purge.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
