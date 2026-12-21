// After `vite build`: writes one pre-rendered HTML file per route, each with its own
// title, description, canonical URL, social tags and structured data, then builds sitemap.xml.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const { render, ROUTES, SITE } = await import(pathToFileURL(path.join(root, "dist-ssr/entry-server.js")).href);

const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
if (!template.includes("<!--app-html-->")) throw new Error("Placeholder <!--app-html--> not found in dist/index.html");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const replaceOrFail = (html, re, value, what) => {
  if (!re.test(html)) throw new Error(`Could not find ${what} in index.html`);
  return html.replace(re, value);
};

const today = new Date().toISOString().slice(0, 10);

for (const route of ROUTES) {
  const url = SITE + (route.path === "/" ? "/" : route.path);
  let html = template;
  html = replaceOrFail(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(route.title)}</title>`, "<title>");
  html = replaceOrFail(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(route.description)}">`, "meta description");
  html = replaceOrFail(html, /<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${url}">`, "canonical");
  html = replaceOrFail(html, /<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${url}">`, "og:url");
  html = replaceOrFail(html, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(route.title)}">`, "og:title");
  html = replaceOrFail(html, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(route.description)}">`, "og:description");
  if (route.page !== "home") html = html.replace('<meta property="og:type" content="website">', '<meta property="og:type" content="article">');
  if (route.schema) {
    const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": route.schema }).replace(/</g, "\\u003c");
    html = html.replace("</head>", `  <script type="application/ld+json">${ld}</script>\n</head>`);
  }
  html = html.replace("<!--app-html-->", render(route.path));

  const out = route.path === "/" ? path.join(dist, "index.html") : path.join(dist, route.path.slice(1), "index.html");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
  console.log("  pre-rendered", route.path);
}

const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  ROUTES.map((r) => `  <url>\n    <loc>${SITE}${r.path === "/" ? "/" : r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${r.priority || "0.5"}</priority>\n  </url>`).join("\n") +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemap);

fs.rmSync(path.join(root, "dist-ssr"), { recursive: true, force: true });
console.log(`Pre-rendered ${ROUTES.length} pages and wrote sitemap.xml`);
