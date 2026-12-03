import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { SITE_BASE, SITE_URL } from "./site.config.ts";

export default defineConfig({
  site: SITE_URL,
  base: SITE_BASE,
  trailingSlash: "always",
  output: "static",
  build: {
    format: "directory",
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/404/") && !page.includes("robots.txt"),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
