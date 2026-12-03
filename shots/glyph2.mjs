import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
const root = path.resolve("dist");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon", ".txt": "text/plain", ".webmanifest": "application/manifest+json" };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split("?")[0]);
  let f = path.join(root, u.endsWith("/") ? u + "index.html" : u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, u, "index.html");
  if (!fs.existsSync(f)) f = path.join(root, "404.html");
  res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(4187, r));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:4187/", { waitUntil: "networkidle" });
const out = await page.evaluate(() => {
  const c = document.createElement("canvas").getContext("2d");
  const h1 = document.querySelector("h1");
  const body = document.querySelector("p");
  const measure = (family, text) => { c.font = `40px ${family}`; return Math.round(c.measureText(text).width * 100) / 100; };
  const res = {};
  for (const [name, el] of [["h1", h1], ["p", body]]) {
    if (!el) continue;
    const fam = getComputedStyle(el).fontFamily;
    res[name] = { fam, baobao: measure(fam, "宝"), de: measure(fam, "的"), box: measure(fam, "□"), latin: measure(fam, "A") };
  }
  res.fonts = Array.from(document.fonts).map((f) => `${f.family}:${f.status}`);
  return res;
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
server.close();
