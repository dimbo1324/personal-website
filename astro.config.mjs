import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || "https://dmitriiprikhodko.com",
  output: "static",
  // Markup relies on the whitespace between inline elements ("Case Studies.");
  // compression would glue such words together.
  compressHTML: false,
  devToolbar: {
    enabled: false,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
