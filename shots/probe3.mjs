import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve("dist");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const m = html.match(/data-state="[^"]*"/g);
console.log("DIST data-state attrs:", m ? m.join(",") : "NONE");
const idx = html.indexOf("data-capability");
console.log("DIST root snippet:", html.slice(Math.max(0, idx - 200), idx + 260));

const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain", ".ico": "image/x-icon" };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || "/").split("?")[0]);
  let file = path.join(root, url);
  if (url.endsWith("/")) file = path.join(file, "index.html");
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(root, url + ".html");
  if (!fs.existsSync(file)) { res.statusCode = 404; res.end("nf"); return; }
  res.setHeader("content-type", types[path.extname(file)] || "application/octet-stream");
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(4191, r));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:4191/", { waitUntil: "networkidle" });
const out = await page.evaluate(async () => {
  const rootEl = document.querySelector("[data-capability]");
  const before = rootEl ? rootEl.getAttribute("data-state") : "NO ROOT";
  const roots = document.querySelectorAll('[data-capability],[data-operation]').length;
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  const bday = document.querySelector('[data-tool-input="birthday"]');
  set.call(bday, "2025-06-01");
  bday.dispatchEvent(new Event("input", { bubbles: true }));
  const sel = document.querySelector('[data-tool-input="sex"]');
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, "boy");
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 100));
  const btn = document.querySelector(".capability-actions button");
  btn.click();
  await new Promise((r) => setTimeout(r, 400));
  const after = document.querySelector("[data-capability]");
  return {
    before, roots,
    afterState: after ? after.getAttribute("data-state") : "NO ROOT",
    attrs: after ? Array.from(after.attributes).map((a) => a.name + "=" + a.value.slice(0, 40)).join(" | ") : "",
    resultText: (document.querySelector("[data-tool-output]")?.textContent || "").replace(/\s+/g, " ").slice(0, 60),
  };
});
console.log("PROBE", JSON.stringify(out, null, 1));
await browser.close();
server.close();
