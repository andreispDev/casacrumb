import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { SEED_PRODUCTS, SEED_POSTS } from "./src/lib/seed.js";

/**
 * Fills the site's own address into index.html (share tags need full URLs)
 * and writes sitemap.xml and robots.txt into the build. Set VITE_SITE_URL to
 * the live address, e.g. https://casacrumb.ph, in .env.local or the host.
 */
function siteFiles(site) {
  const pages = [
    "/",
    "/shop",
    "/blog",
    "/policies",
    "/privacy",
    "/terms",
    ...SEED_PRODUCTS.map((p) => `/product/${p.slug}`),
    ...SEED_POSTS.map((p) => `/blog/${p.slug}`),
  ];
  return {
    name: "casacrumb-site-files",
    transformIndexHtml: (html) => html.replaceAll("__SITE_URL__", site),
    generateBundle() {
      if (!site) {
        this.warn("VITE_SITE_URL is not set: share previews and the sitemap need the site's address.");
      }
      const robots = [
        "User-agent: *",
        "Allow: /",
        "Disallow: /admin",
        "Disallow: /checkout",
        "Disallow: /order/",
        "Disallow: /orders/",
        ...(site ? [`Sitemap: ${site}/sitemap.xml`] : []),
        "",
      ].join("\n");
      this.emitFile({ type: "asset", fileName: "robots.txt", source: robots });
      if (site) {
        const urls = pages.map((p) => `  <url><loc>${site}${p}</loc></url>`).join("\n");
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        });
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const site = (loadEnv(mode, process.cwd(), "VITE_").VITE_SITE_URL || "").replace(/\/+$/, "");
  return { plugins: [react(), tailwindcss(), siteFiles(site)] };
});
