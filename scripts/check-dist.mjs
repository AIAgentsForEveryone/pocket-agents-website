// Sanity checks on the built site: run after `npm run build`.
import { readFile, readdir } from "node:fs/promises";
const dist = new URL("../dist/", import.meta.url);
const required = ["index.html", "privacy.html", "terms.html", "delete-account.html", "support.html", "404.html", "_headers", "robots.txt", "sitemap-index.xml", "og-image.png", "favicon.ico", "favicon.svg"];
const files = await readdir(dist);
let failed = false;
for (const f of required) if (!files.includes(f)) { console.error(`missing dist/${f}`); failed = true; }
let todos = 0;
for (const f of files.filter((f) => f.endsWith(".html"))) {
  const html = await readFile(new URL(f, dist), "utf8");
  if (/\sstyle="/.test(html)) { console.error(`${f}: inline style attribute (blocked by CSP)`); failed = true; }
  const scripts = [...html.matchAll(/<script(?![^>]*application\/ld\+json)(?![^>]*\ssrc=)[^>]*>/g)];
  if (scripts.length) { console.error(`${f}: inline <script> (blocked by CSP)`); failed = true; }
  for (const p of ["/privacy", "/terms", "/delete-account", "/support"]) if (!html.includes(`href="${p}"`)) { console.error(`${f}: footer link ${p} missing`); failed = true; }
  todos += (html.match(/TODO: verify/g) || []).length;
}
console.log(`${todos} "TODO: verify" markers in the built pages.`);
if (failed) process.exit(1);
console.log("dist looks good.");
