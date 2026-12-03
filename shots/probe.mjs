import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve("dist");
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".avif": "image/avif", ".json": "application/json", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml", ".ico": "image/x-icon" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  let file = path.join(root, p);
  if (p.endsWith("/")) file = path.join(file, "index.html");
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    const alt = path.join(root, p.replace(/\/$/, ""), "index.html");
    if (fs.existsSync(alt)) file = alt;
    else { res.writeHead(404); res.end("nope"); return; }
  }
  res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(4181, r));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://127.0.0.1:4181/", { waitUntil: "networkidle" });
await page.waitForTimeout(300);

const before = await page.evaluate(() => {
  const panel = document.querySelector('[data-capability][data-operation]');
  if (!panel) return { panel: null };
  const btn = panel.querySelector('button[type="submit"], [data-tool-primary]');
  return {
    panel: panel.getAttribute("data-capability"),
    op: panel.getAttribute("data-operation"),
    state: panel.getAttribute("data-state"),
    btnTag: btn ? btn.tagName : null,
    btnText: btn ? btn.textContent.trim() : null,
    btnAriaDisabled: btn ? btn.getAttribute("aria-disabled") : null,
    btnDisabledProp: btn ? btn.disabled : null,
    inputs: Array.from(panel.querySelectorAll("[data-tool-input]")).map((el) => el.getAttribute("data-tool-input") + ":" + el.tagName),
  };
});
console.log("BEFORE", JSON.stringify(before));

const filled = await page.evaluate(() => {
  const panel = document.querySelector('[data-capability][data-operation]');
  const given = { birthday: "2025-06-01", sex: "boy" };
  for (const [id, value] of Object.entries(given)) {
    const control = panel.querySelectorAll(`[data-tool-input="${id}"]`)[0];
    if (!control) return "missing:" + id;
    const proto = control.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(control, value);
    control.dispatchEvent(new Event("input", { bubbles: true }));
    control.dispatchEvent(new Event("change", { bubbles: true }));
  }
  return "filled";
});
console.log("FILLED", filled);
await page.waitForTimeout(200);

const afterFill = await page.evaluate(() => {
  const panel = document.querySelector('[data-capability][data-operation]');
  const btn = panel.querySelector('button[type="submit"], [data-tool-primary]');
  const b = panel.querySelector('[data-tool-input="birthday"]');
  const s = panel.querySelector('[data-tool-input="sex"]');
  return {
    state: panel.getAttribute("data-state"),
    birthdayVal: b ? b.value : null,
    sexVal: s ? s.value : null,
    btnAriaDisabled: btn ? btn.getAttribute("aria-disabled") : null,
    btnText: btn ? btn.textContent.trim() : null,
  };
});
console.log("AFTERFILL", JSON.stringify(afterFill));

const clicked = await page.evaluate(() => {
  const panel = document.querySelector('[data-capability][data-operation]');
  const btn = panel.querySelector('button[type="submit"], [data-tool-primary]');
  if (!btn) return "no-button";
  btn.click();
  return "clicked";
});
console.log("CLICKED", clicked);
await page.waitForTimeout(400);

const after = await page.evaluate(() => {
  const panel = document.querySelector('[data-capability][data-operation]');
  const out = panel.querySelectorAll("[data-tool-output], .capability-output, [data-jtbd-output], [data-tool-result]");
  return {
    state: panel.getAttribute("data-state"),
    outputs: Array.from(out).map((el) => (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 220)),
    notices: Array.from(panel.querySelectorAll('[role="alert"],[role="status"]')).map((el) => el.textContent.replace(/\s+/g, " ").trim().slice(0, 120)),
  };
});
console.log("AFTER", JSON.stringify(after));

await browser.close();
server.close();
