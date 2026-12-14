// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// The primary (canonical) domain. Every canonical tag, OG URL and sitemap entry uses it,
// so preview deployments never compete with production in search results.
export default defineConfig({
  site: "https://getpocketagents.com",
  output: "static",
  trailingSlash: "never",
  build: {
    // /privacy -> dist/privacy.html, served at /privacy with no trailing-slash redirect.
    format: "file",
    // External CSS only, so the Content-Security-Policy needs no 'unsafe-inline' for styles.
    inlineStylesheets: "never",
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes("/404"),
    }),
  ],
  devToolbar: { enabled: false },
});
