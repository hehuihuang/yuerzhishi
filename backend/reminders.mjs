// Monthly reminder opt-ins: the per-child email a paid plan sells.
//
// Rows live in D1 (shipsite_reminders, migrations/0002_reminders.sql). Mail is
// sent only when the owner has configured the sending service on the Worker
// (RESEND_API_KEY plus the endpoint and from address, REMINDER_EMAIL_ENDPOINT /
// REMINDER_FROM: the plan leaves the mail service to the owner at launch, so no
// provider host is written into the site's code). Until then every route here
// says so honestly ("提醒暂时发不出去，已在修；你的设置保留") and keeps the stored
// opt-in instead of pretending it was sent, and the job sends nothing.

const UNAVAILABLE = "提醒暂时发不出去，已在修；你的设置保留";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function page(title, body, status = 200) {
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head><body style="font-family:system-ui,-apple-system,'Noto Sans SC',sans-serif;max-width:38rem;margin:12vh auto;padding:0 1.25rem;line-height:1.8;color:#13302c;background:#f7fbfa"><h1 style="font-size:1.35rem">${title}</h1>${body}<p style="margin-top:2rem"><a href="/" style="color:#0f6b62">回首页</a></p></body></html>`;
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}

function newToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function parseBirthday(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return null;
  const [y, m, d] = String(value).split("-").map(Number);
  const ms = Date.UTC(y, m - 1, d);
  return Number.isFinite(ms) ? ms : null;
}

/** Whole months since the birthday, -1 when the date is not a real birthday. */
export function monthAgeFrom(birthday, now = new Date()) {
  const start = parseBirthday(birthday);
  if (start == null) return -1;
  const s = new Date(start);
  const t = now instanceof Date ? now : new Date(now);
  const months =
    (t.getUTCFullYear() - s.getUTCFullYear()) * 12 +
    (t.getUTCMonth() - s.getUTCMonth()) -
    (t.getUTCDate() < s.getUTCDate() ? 1 : 0);
  return months < 0 ? -1 : months;
}

function anniversary(birthday, months) {
  const [y, m, d] = String(birthday).split("-").map(Number);
  const base = new Date(Date.UTC(y, m - 1 + months, d));
  return base.getTime();
}

function siteOf(env) {
  return String(env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
}

/** The owner's mail service, once they have configured it on the Worker. */
function mailReady(env) {
  return Boolean(env.RESEND_API_KEY && env.REMINDER_EMAIL_ENDPOINT && env.REMINDER_FROM);
}

async function sendMail(env, { to, subject, text, html }) {
  const key = env.RESEND_API_KEY;
  if (!mailReady(env)) return { ok: false, reason: "no_key" };
  try {
    const res = await fetch(env.REMINDER_EMAIL_ENDPOINT, {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from: env.REMINDER_FROM, to: [to], subject, text, html }),
    });
    if (!res.ok) return { ok: false, reason: `mail_${res.status}` };
    return { ok: true };
  } catch {
    return { ok: false, reason: "network" };
  }
}

function reminderBody(env, row, month) {
  const site = siteOf(env);
  const link = `${site}/#monthly-guide`;
  const off = `${site}/api/reminder/unsubscribe?token=${row.token}`;
  const text = [
    `孩子 ${month} 个月了。这个月要看的清单：${link}`,
    "",
    "清单里是这个月的 要注意 / 吃什么 / 做什么 三段，加上身长、体重、头围的参考区间。",
    "",
    `不想再收：${off}`,
  ].join("\n");
  const html = `<p>孩子 <strong>${month} 个月</strong>了。</p><p><a href="${link}">打开这个月的清单</a></p><p>清单里是这个月的 要注意 / 吃什么 / 做什么 三段，加上身长、体重、头围的参考区间。</p><p style="color:#666;font-size:13px">不想再收：<a href="${off}">一键退订</a></p>`;
  return { subject: `孩子 ${month} 个月：这个月的清单`, text, html };
}

async function subscribe(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid_json", message: UNAVAILABLE }, 400);
  }
  const email = String(body.email || "").trim().toLowerCase();
  const birthday = String(body.birthday || "").trim();
  if (!EMAIL_RE.test(email)) {
    return json({ ok: false, error: "email_invalid", message: "邮箱格式看起来不对，请再检查一下。" }, 400);
  }
  if (parseBirthday(birthday) == null) {
    return json({ ok: false, error: "birthday_invalid", message: "生日要用 2025-06-01 这样的格式。" }, 400);
  }
  const db = env.DB;
  if (!db) return json({ ok: false, error: "store_unavailable", message: UNAVAILABLE }, 503);
  const tier = String(body.tier || "free-launch").slice(0, 32);
  const token = newToken();
  try {
    await db
      .prepare(
        `INSERT INTO shipsite_reminders (id, email, birthday, tier, token, active, verified, last_sent_month, created_at)
         VALUES (?, ?, ?, ?, ?, 1, 0, NULL, ?)
         ON CONFLICT(email, birthday) DO UPDATE SET active = 1, token = excluded.token, tier = excluded.tier`,
      )
      .bind(crypto.randomUUID(), email, birthday, tier, token, new Date().toISOString())
      .run();
  } catch {
    return json({ ok: false, error: "store_failed", message: UNAVAILABLE }, 500);
  }
  if (!mailReady(env)) {
    return json({ ok: true, stored: true, sending: false, message: UNAVAILABLE });
  }
  const site = siteOf(env);
  const verify = `${site}/api/reminder/verify?token=${token}`;
  const off = `${site}/api/reminder/unsubscribe?token=${token}`;
  const sent = await sendMail(env, {
    to: email,
    subject: "确认月龄提醒",
    text: [`点一下确认，孩子进入下一个月龄的那周会收到这个月要看的清单：${verify}`, "", `不想收就点这里：${off}`].join("\n"),
    html: `<p><a href="${verify}">确认收月龄提醒</a></p><p style="color:#666;font-size:13px">不想收：<a href="${off}">一键退订</a></p>`,
  });
  if (!sent.ok) return json({ ok: true, stored: true, sending: false, message: UNAVAILABLE });
  return json({ ok: true, stored: true, sending: true, message: "去邮箱点一下确认，提醒就设好了。" });
}

async function verify(request, env, url) {
  const token = String(url.searchParams.get("token") || "");
  if (!token) return page("链接不完整", "<p>这个链接里没有确认码，请重新保存一次提醒。</p>", 400);
  if (!env.DB) return page("提醒暂时用不了", `<p>${UNAVAILABLE}</p>`, 503);
  const res = await env.DB.prepare("UPDATE shipsite_reminders SET verified = 1, active = 1 WHERE token = ?").bind(token).run();
  const changed = res?.meta?.changes ?? 0;
  if (!changed) return page("这个链接过期了", "<p>找不到这条提醒，请回工具页重新保存一次。</p>", 404);
  return page("提醒设好了", "<p>孩子进入下一个月龄的那周，你会收到这个月要看的清单。</p>");
}

async function unsubscribe(env, url) {
  const token = String(url.searchParams.get("token") || "");
  if (!token) return page("链接不完整", "<p>这个链接里没有退订码。</p>", 400);
  if (!env.DB) return page("退订稍后再试", `<p>${UNAVAILABLE}</p>`, 503);
  const res = await env.DB.prepare("UPDATE shipsite_reminders SET active = 0 WHERE token = ?").bind(token).run();
  const changed = res?.meta?.changes ?? 0;
  if (!changed) return page("这个链接过期了", "<p>这条提醒已经不存在，或者已经退订过。</p>", 404);
  return page("已退订", "<p>不会再有月龄提醒发到这个邮箱。想再开，回工具页重新保存一次就行。</p>");
}

/** Returns a Response for /api/reminder/*, or null when the path is not ours. */
export async function handleReminderRequest(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  if (!path.startsWith("/api/reminder")) return null;
  if (path === "/api/reminder/subscribe") {
    if (request.method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
    return subscribe(request, env);
  }
  if (path === "/api/reminder/unsubscribe") return unsubscribe(env, url);
  if (path === "/api/reminder/verify") return verify(request, env, url);
  return json({ ok: false, error: "not_found" }, 404);
}

/**
 * The scheduled job: in the week a child enters the next month, send that
 * month's list once. Never to an unverified address, never twice for one month.
 */
export async function runReminderJob(env, now = new Date()) {
  const db = env.DB;
  if (!db) return { sent: 0, skipped: "no_db" };
  if (!mailReady(env)) return { sent: 0, skipped: "no_key" };
  let rows;
  try {
    rows = await db
      .prepare("SELECT id, email, birthday, tier, token, last_sent_month FROM shipsite_reminders WHERE active = 1 AND verified = 1")
      .all();
  } catch {
    return { sent: 0, skipped: "query_failed" };
  }
  let sent = 0;
  for (const row of rows.results || []) {
    if (row.tier === "free") continue;
    const months = monthAgeFrom(row.birthday, now);
    if (months < 0 || months >= 36) continue;
    const month = months + 1;
    if (row.last_sent_month === month) continue;
    const due = anniversary(row.birthday, month);
    const daysUntil = Math.round((due - now.getTime()) / 86400000);
    if (daysUntil > 7 || daysUntil < 0) continue;
    const mail = reminderBody(env, row, month);
    const result = await sendMail(env, { to: row.email, ...mail });
    if (!result.ok) continue;
    await db.prepare("UPDATE shipsite_reminders SET last_sent_month = ? WHERE id = ?").bind(month, row.id).run();
    sent += 1;
  }
  return { sent };
}
