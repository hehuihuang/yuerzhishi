import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
const root = path.resolve("dist");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml", ".ico": "image/x-icon" };
const server = http.createServer((req, res) => {
  const u = new URL(req.url, "http://x");
  let p = path.join(root, decodeURIComponent(u.pathname));
  if (!p.startsWith(root)) { res.writeHead(403).end(); return; }
  try { if (fs.statSync(p).isDirectory()) p = path.join(p, "index.html"); } catch {}
  if (!fs.existsSync(p)) { const alt = p.replace(/\/?$/, "/index.html"); if (fs.existsSync(alt)) p = alt; else { res.writeHead(404).end("nope"); return; } }
  res.writeHead(200, { "content-type": types[path.extname(p)] || "application/octet-stream" });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(4191, r));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const out = [];
const pages = ["/", "/pricing/", "/shengao-tizhong/", "/terms/"];
const sels = {
  "/": [".hero", ".hero-inner", ".hero-copy", ".hero-card", ".hero-figure", ".hero-lede-band", ".band-inner h2, .hero-lede"],
  "/pricing/": [".page-hero-inner", ".billing-row", ".plan-section", ".plan-grid", ".plan-grid > *", ".plan-card", ".plan-price"],
  "/shengao-tizhong/": [".grow-hero", ".grow-grid", ".grow-head", ".grow-panel", ".grow-lede"],
  "/terms/": [".legal-head, .doc-head, main h1", ".legal-doc, .legal-body", "main .container"],
};
for (const p of pages) {
  await page.goto("http://127.0.0.1:4191" + p, { waitUntil: "networkidle" });
  for (const s of sels[p] || []) {
    const r = await page.evaluate((sel) => {
      const els = [...document.querySelectorAll(sel)].slice(0, 6);
      return els.map((e) => {
        const b = e.getBoundingClientRect();
        const cs = getComputedStyle(e);
        return { cls: e.className || e.tagName, x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), bg: cs.backgroundColor, pad: cs.padding, fs: cs.fontSize, cols: cs.gridTemplateColumns, disp: cs.display };
      });
    }, s);
    out.push({ page: p, sel: s, r });
  }
}
console.log(JSON.stringify(out, null, 1));
await browser.close();
server.close();
