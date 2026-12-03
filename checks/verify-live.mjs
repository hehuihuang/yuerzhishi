// The site's own end-to-end test, run against the deployed build.
//   SHIPSITE_URL=https://... SHIPSITE_BROWSER=chromium node checks/verify-live.mjs
// Drives both tools and the contact form the way a visitor does, at desktop and
// phone width, and prints one VERIFY_LIVE line. Exit 0 only when everything passed.
import { chromium, webkit } from "playwright";

const BASE = (process.env.SHIPSITE_URL || "").replace(/\/+$/, "");
const BROWSER = process.env.SHIPSITE_BROWSER || "chromium";
if (!BASE) {
  console.error("SHIPSITE_URL is not set");
  process.exit(1);
}

const report = { controls: [], downloads: [], overflow: [], consoleErrors: [], failedRequests: [] };
let failures = 0;

function record(name, ok, detail) {
  report.controls.push({ name, ok, detail: String(detail).slice(0, 160) });
  if (!ok) failures += 1;
}

function monthAge(birthday) {
  const b = new Date(birthday + "T00:00:00");
  const n = new Date();
  let m = (n.getFullYear() - b.getFullYear()) * 12 + (n.getMonth() - b.getMonth());
  if (n.getDate() < b.getDate()) m -= 1;
  return m;
}

function birthdayMonthsAgo(months) {
  const n = new Date();
  const y = n.getFullYear();
  const mo = n.getMonth() - months;
  const d = Math.min(n.getDate(), 28);
  const date = new Date(Date.UTC(y, mo, d));
  return date.toISOString().slice(0, 10);
}

function attach(page) {
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (/\[Report Only\]|report-only mode|Content Security Policy.*report-only/i.test(text)) return;
    report.consoleErrors.push(text.slice(0, 200));
  });
  page.on("requestfailed", (req) => {
    const err = req.failure()?.errorText || "";
    // A document navigation or a Next.js prefetch cancelled by the next step is not a failure the visitor sees.
    if (req.url().startsWith(BASE) && !/ERR_ABORTED/.test(err)) report.failedRequests.push(req.url() + " " + err);
  });
  page.on("response", (res) => {
    if (res.url().startsWith(BASE) && res.status() >= 400) report.failedRequests.push(res.url() + " " + res.status());
  });
}

async function noOverflow(page, label) {
  const m = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  const ok = m.scroll <= m.client + 1;
  if (!ok) report.overflow.push({ page: label, scrollWidth: m.scroll, clientWidth: m.client });
  return ok;
}

async function runMonthlyGuide(page, label) {
  const birthday = birthdayMonthsAgo(14);
  const expected = monthAge(birthday);
  const resultBefore = await page.locator("[data-tool-result]").count();
  record(label + " no result before input", resultBefore === 0, "result nodes before any input: " + resultBefore);

  const primary = page.locator("[data-tool-primary]").first();
  const notReady = await primary.getAttribute("aria-disabled");
  // P17: the start button is never a dead grey control. An empty form either marks
  // start not-ready or answers the press with what is still missing.
  let explains = notReady === "true" ? "start button marked not-ready before input" : "";
  if (!explains) {
    // Any visible message counts: .first() picked a hidden node ahead of the real one,
    // and a press before hydration answered nothing, so a correct page read as failed.
    const sel = ".tool-error, .tool-warn, [role=alert], [role=status]";
    const anyVisible = async () => {
      const loc = page.locator(sel);
      const n = await loc.count().catch(() => 0);
      for (let i = 0; i < n; i++) {
        const el = loc.nth(i);
        if (await el.isVisible().catch(() => false)) return ((await el.innerText().catch(() => "")) || "").trim();
      }
      return "";
    };
    for (let attempt = 0; attempt < 3 && !explains; attempt++) {
      if (attempt > 0) {
        await page.waitForLoadState("networkidle").catch(() => {});
        await page.waitForTimeout(300);
      }
      await primary.click().catch(() => {});
      for (let tick = 0; tick < 10 && !explains; tick++) {
        explains = await anyVisible();
        if (!explains) await page.waitForTimeout(100);
      }
    }
  }
  // A visible explanation is the pass, so record the boolean: when `ok` held the
  // message itself a correct page's guard read as a failure.
  record(label + " start guarded before input", explains.length > 0, "aria-disabled=" + notReady + "; explained=" + explains);

  await page.fill("#birthday", birthday);
  // optional measurements, if the page exposes them
  for (const [id, value] of [["height", "78"], ["weight", "10.2"], ["head", "46"]]) {
    const field = page.locator("#" + id);
    if (await field.count()) {
      if (!(await field.isVisible())) {
        const details = page.locator("details").first();
        if (await details.count()) await details.evaluate((el) => (el.open = true)).catch(() => {});
      }
      if (await field.isVisible()) await page.fill("#" + id, value);
    }
  }
  await page.selectOption("#sex", "boy");
  const ready = await primary.getAttribute("aria-disabled");
  record(label + " start ready after input", ready !== "true", "aria-disabled=" + ready);

  await primary.click();
  await page.waitForSelector("[data-tool-result]", { state: "visible", timeout: 20000 });
  const text = await page.locator("[data-tool-result]").first().innerText();
  const hasMonth = new RegExp(expected + "\\s*个月").test(text);
  record(label + " monthly guide returns the month age", hasMonth && text.length > 20, "expected " + expected + "个月; got: " + text.replace(/\s+/g, " ").slice(0, 90));
  for (const word of ["要注意", "吃", "做"]) {
    record(label + " result covers " + word, text.includes(word), word + " in result");
  }

  const box = await page.evaluate(() => {
    const rect = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: Math.round(r.top), bottom: Math.round(r.bottom), width: Math.round(r.width) };
    };
    return {
      birthday: rect("#birthday"),
      primary: rect("[data-tool-primary]"),
      result: rect("[data-tool-result]"),
      reset: rect(".result-reset"),
      vh: window.innerHeight,
      vw: window.innerWidth,
    };
  });
  const inside = (r) => r && r.bottom <= box.vh + 1;
  const startsInside = inside(box.birthday) && inside(box.primary) && !!box.result && box.result.top <= box.vh + 1;
  if (box.vw >= 1200) {
    // P4 on a desktop: input, start and the whole result on one screen.
    record(label + " loop fits the first screen", startsInside && inside(box.result) && inside(box.reset),
      JSON.stringify(box));
  } else {
    // On a phone a month result is taller than the screen: the input, the start and
    // the beginning of the result must be on the first screen.
    record(label + " loop starts on the first screen", startsInside, JSON.stringify(box));
  }

  // keyboard: reach the birthday field, retype it, then operate the select with keys
  await page.click("#birthday");
  await page.keyboard.press("Control+A");
  await page.keyboard.type(birthday);
  const typed = await page.inputValue("#birthday");
  record(label + " birthday accepts keyboard input", typed === birthday, "value " + typed);
  await page.locator("#sex").focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  const sexValue = await page.inputValue("#sex");
  record(label + " sex select works from the keyboard", sexValue === "boy" || sexValue === "girl", "value " + sexValue);

  // reset returns the tool to its empty state
  const reset = page.locator(".result-reset").first();
  if (await reset.count()) {
    await reset.click();
    await page.waitForTimeout(300);
    const after = await page.locator("[data-tool-result]").count();
    record(label + " reset clears the result", after === 0, "result nodes after reset: " + after);
  } else {
    record(label + " reset control present", false, "no .result-reset");
  }
  return text;
}

async function runGrowth(page, label) {
  const before = await page.locator("[data-tool-result]").count();
  record(label + " no result before input", before === 0, "result nodes before any input: " + before);
  await page.selectOption("#sex", "girl");
  await page.fill("#month", "14");
  await page.fill("#height", "75");
  const primary = page.locator("[data-tool-primary]").first();
  const ready = await primary.getAttribute("aria-disabled");
  record(label + " start ready after input", ready !== "true", "aria-disabled=" + ready);
  await primary.click();
  await page.waitForSelector("[data-tool-result]", { state: "visible", timeout: 20000 });
  const text = await page.locator("[data-tool-result]").first().innerText();
  record(label + " growth result names the range", /区间|参考/.test(text) && text.length > 30, text.replace(/\s+/g, " ").slice(0, 90));
  record(label + " growth result echoes the height", text.includes("75"), "75 in result");
  const table2 = await page.evaluate(() => {
    const el = document.querySelector("[data-tool-result]");
    const r = el.getBoundingClientRect();
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: window.innerHeight };
  });
  const growthVw = page.viewportSize()?.width || 1440;
  // Desktop (P4): the whole result on one screen. Phone: the result starts on the first screen;
  // a three-metric band table cannot end above an 844px fold, and the tool itself is what must be visible.
  const growthFit = growthVw >= 1200 ? table2.bottom <= table2.vh + 1 : table2.top <= table2.vh + 1;
  record(label + " growth result fits the first screen", growthFit, JSON.stringify(table2));

  // weight/head metrics are on the same tool: change one and the result follows
  const weight = page.locator("#weight");
  if (await weight.count()) {
    await weight.fill("9.6");
    await primary.click();
    await page.waitForTimeout(400);
    const t2 = await page.locator("[data-tool-result]").first().innerText();
    record(label + " result follows a changed measurement", t2 !== text, "second run differs");
  }
}

async function runContact(page, label) {
  const form = page.locator("form[data-shipsite-contact]");
  record(label + " contact form present", (await form.count()) === 1, "forms: " + (await form.count()));
  await page.fill('input[name="email"]', "visitor@example.com");
  await page.fill('textarea[name="message"]', "18个月宝宝的体重区间页面打不开，另外想问订阅能不能换邮箱。");
  await page.click('form[data-shipsite-contact] button[type="submit"]');
  await page.waitForFunction(
    () => {
      const el = document.querySelector("[data-shipsite-status]");
      return el && el.textContent && el.textContent.trim().length > 4;
    },
    { timeout: 20000 },
  );
  await page
    .waitForFunction(
      () => /收到|已|谢谢|失败|出错|错误|stored|thank|error/i.test(document.querySelector("[data-shipsite-status]")?.textContent || ""),
      { timeout: 20000 },
    )
    .catch(() => {});
  const status = await page.locator("[data-shipsite-status]").innerText();
  record(label + " contact form reports its status", status.trim().length > 4, status.replace(/\s+/g, " ").slice(0, 90));
  const stored = /收到|已|谢谢|stored|thank/i.test(status);
  record(label + " contact message stored", stored, status.replace(/\s+/g, " ").slice(0, 90));
}

async function main() {
  const launcher = BROWSER === "webkit" ? webkit : chromium;
  const browser = await launcher.launch();

  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "zh-CN" });
  const page = await desktop.newPage();
  attach(page);

  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-tool-primary]", { timeout: 20000 });
  record("home h1 visible", await page.locator("h1").first().isVisible(), await page.locator("h1").first().innerText());
  record("home no horizontal overflow at 1440", await noOverflow(page, "/"), "scrollWidth vs clientWidth");
  await runMonthlyGuide(page, "home");

  await page.goto(BASE + "/shengao-tizhong/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("[data-tool-primary]", { timeout: 20000 });
  record("growth no horizontal overflow at 1440", await noOverflow(page, "/shengao-tizhong/"), "scrollWidth vs clientWidth");
  await runGrowth(page, "growth");

  await page.goto(BASE + "/contact/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("form[data-shipsite-contact]", { timeout: 20000 });
  await runContact(page, "contact");

  for (const path of ["/pricing/", "/privacy/", "/terms/"]) {
    await page.goto(BASE + path, { waitUntil: "domcontentloaded" });
    const h1 = await page.locator("h1").first().innerText();
    record(path + " renders its h1", h1.trim().length > 2, h1);
    record(path + " no horizontal overflow at 1440", await noOverflow(page, path), "scrollWidth vs clientWidth");
  }
  await desktop.close();

  if (BROWSER === "chromium") {
    const phone = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
      locale: "zh-CN",
    });
    await phone.addInitScript(() => {
      delete Navigator.prototype.gpu;
    });
    const pp = await phone.newPage();
    attach(pp);
    await pp.goto(BASE + "/", { waitUntil: "domcontentloaded" });
    await pp.waitForSelector("[data-tool-primary]", { timeout: 20000 });
    record("phone home no horizontal overflow", await noOverflow(pp, "/ 390"), "scrollWidth vs clientWidth");
    const firstControl = await pp.evaluate(() => {
      const el = document.querySelector("#birthday");
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { top: Math.round(r.top), vh: window.innerHeight };
    });
    record("phone tool starts in the upper half of the first screen", firstControl && firstControl.top < firstControl.vh * 0.6,
      JSON.stringify(firstControl));
    await runMonthlyGuide(pp, "phone home");

    await pp.goto(BASE + "/shengao-tizhong/", { waitUntil: "domcontentloaded" });
    await pp.waitForSelector("[data-tool-primary]", { timeout: 20000 });
    record("phone growth no horizontal overflow", await noOverflow(pp, "/shengao-tizhong/ 390"), "scrollWidth vs clientWidth");
    await runGrowth(pp, "phone growth");

    await pp.goto(BASE + "/contact/", { waitUntil: "domcontentloaded" });
    record("phone contact no horizontal overflow", await noOverflow(pp, "/contact/ 390"), "scrollWidth vs clientWidth");
    await phone.close();
  }

  await browser.close();

  report.consoleErrors = [...new Set(report.consoleErrors)].slice(0, 20);
  report.failedRequests = [...new Set(report.failedRequests)].slice(0, 20);
  if (report.consoleErrors.length) failures += 1;
  if (report.failedRequests.length) failures += 1;

  console.log(
    "VERIFY_LIVE " +
      JSON.stringify({
        ...report,
        ok: failures === 0,
      }),
  );
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error("VERIFY_LIVE " + JSON.stringify({ ok: false, error: String(error).slice(0, 300), ...report }));
  process.exit(1);
});
