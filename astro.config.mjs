import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  // Set PUBLIC_SITE_URL when the domain is known: canonical links and Open Graph use it.
  site: process.env.PUBLIC_SITE_URL || undefined,
  output: "static",
  // Inline elements rely on the whitespace between them; compression would glue words.
  compressHTML: false,
  prefetch: {
    prefetchAll: true,
    defaultStrategy: "hover",
  },
  devToolbar: {
    enabled: false,
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
