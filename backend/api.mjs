// The site's Worker API: sign-in readiness, the plan list, checkout and its
// return, the contact form and the page events. Nothing here runs unless
// worker.mjs imports this module and calls handleApiRequest first.
//
// Rules it keeps:
// - a browser that opens one of these addresses gets a page or a redirect, never
//   raw JSON for a 4xx/5xx (scripts get JSON so QA's probes can read it);
// - sign-in and payments answer honestly when the owner has not connected them
//   yet (503 / 409 with a named error, never a placeholder provider);
// - every stored row goes through the DB binding recorded in wrangler.toml.

import tiers from "../lib/plans.json" with { type: "json" };

const RESERVED_EVENTS = new Set([
  "signup_completed",
  "login_completed",
  "checkout_started",
  "checkout_completed",
  "purchase_completed",
]);

const SESSION_COOKIE = "sy_session";
const SESSION_DAYS = 30;

function json(body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...extra,
    },
  });
}

function wantsHtml(request) {
  const accept = request.headers.get("accept") || "";
  if (request.headers.get("x-requested-with")) return false;
  return accept.includes("text/html");
}

function isProduction(env) {
  return (env.SHIPSITE_ENVIRONMENT || "preview") === "production";
}

// One small page, in the site's own colours, for a visitor who clicked a
// checkout or a sign-in button before the owner connected the service.
function noticePage(env, { title, body, back = "/pricing/", backLabel = "回到价格页" }) {
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${isProduction(env) ? "" : '<meta name="robots" content="noindex,nofollow">'}
<title>${escapeHtml(title)} · 长大一点点</title>
<style>
:root{--ink:#0E2E2B;--soft:#3D5F5B;--teal:#0F6B62;--ground:#FBFAF6;--card:#fff}
*{box-sizing:border-box}
body{margin:0;background:var(--ground);color:var(--ink);font:16px/1.7 "Noto Sans SC",system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}
main{max-width:640px;margin:0 auto;padding:clamp(40px,8vw,96px) clamp(16px,4vw,32px)}
h1{font-family:"Noto Serif SC",Georgia,serif;font-size:clamp(24px,4vw,32px);line-height:1.35;margin:0 0 16px}
p{margin:0 0 16px;color:var(--soft)}
a.back{display:inline-block;margin-top:8px;min-height:44px;padding:10px 20px;border-radius:10px;background:var(--teal);color:#fff;text-decoration:none;font-weight:600}
</style></head><body><main><h1>${escapeHtml(title)}</h1><p>${escapeHtml(body)}</p>
<a class="back" href="${back}">${escapeHtml(backLabel)}</a></main></body></html>`;
  return new Response(html, {
    status: 200,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      ...(isProduction(env) ? {} : { "x-robots-tag": "noindex, nofollow" }),
    },
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function signInConfigured(env) {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

function providerConfigured(env) {
  const provider = (env.PAYMENT_PROVIDER || "").toLowerCase();
  if (!provider) return false;
  if (provider === "stripe") return Boolean(env.PAYMENT_SECRET_KEY || env.PAYMENT_API_KEY || env.STRIPE_SECRET_KEY);
  if (provider === "paypal") return Boolean(env.PAYMENT_CLIENT_ID && env.PAYMENT_CLIENT_SECRET);
  if (provider === "waffo") return Boolean(env.PAYMENT_API_KEY || env.PAYMENT_SECRET_KEY);
  return Boolean(env.PAYMENT_SECRET_KEY || env.PAYMENT_API_KEY);
}

async function readCookie(request, name) {
  const raw = request.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

async function sha256Hex(value) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomId(prefix) {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return `${prefix}_${[...bytes].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}

async function currentUser(request, env) {
  const token = await readCookie(request, SESSION_COOKIE);
  if (!token || !env.DB) return null;
  const tokenHash = await sha256Hex(token);
  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.name, s.expires_at FROM shipsite_sessions s
       JOIN shipsite_users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > ?`,
  )
    .bind(tokenHash, new Date().toISOString())
    .first();
  if (!row) return null;
  return { id: row.id, email: row.email, name: row.name };
}

async function activePlanFor(userId, env) {
  if (!userId || !env.DB) return null;
  const row = await env.DB.prepare(
    `SELECT tier_id, status, current_period_end FROM shipsite_subscriptions
      WHERE user_id = ? AND status IN ('active','trialing','past_due')
      ORDER BY created_at DESC LIMIT 1`,
  )
    .bind(userId)
    .first();
  if (!row) return null;
  if (row.current_period_end && row.current_period_end < new Date().toISOString()) return null;
  return row.tier_id;
}

export async function handleApiRequest(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = request.method.toUpperCase();

  // Pages and static files belong to the assets layer; only /api/* is ours.
  if (!path.startsWith("/api/")) return null;

  if (path === "/api/auth/config" && (method === "GET" || method === "HEAD")) {
    // Exactly one flag: the pages and the sign-in button read this.
    return json({ sign_in_ready: signInConfigured(env) });
  }

  if (path === "/api/auth/google/start" && method === "GET") {
    if (!signInConfigured(env)) {
      if (!wantsHtml(request)) return json({ error: "google_auth_not_configured" }, 409);
      return new Response(null, {
        status: 302,
        headers: { location: "/?auth=not_connected", "cache-control": "no-store" },
      });
    }
    const state = randomId("st");
    const redirectUri = url.origin + "/api/auth/google/callback";
    const next = url.searchParams.get("next") || "/";
    const target = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    target.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
    target.searchParams.set("redirect_uri", redirectUri);
    target.searchParams.set("response_type", "code");
    target.searchParams.set("scope", "openid email profile");
    target.searchParams.set("state", state);
    target.searchParams.set("prompt", "select_account");
    return new Response(null, {
      status: 302,
      headers: {
        location: target.toString(),
        "cache-control": "no-store",
        "set-cookie": `${SESSION_COOKIE}_state=${encodeURIComponent(`${state}|${next}`)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
      },
    });
  }

  if (path === "/api/auth/google/callback" && method === "GET") {
    if (!signInConfigured(env)) {
      return noticePage(env, {
        title: "登录还没接通",
        body: "站长还没有把 Google 登录的密钥放进来，所以现在还不能用 Google 账号登录。免费版不需要登录，可以直接用。",
        back: "/",
        backLabel: "回到首页的工具",
      });
    }
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state") || "";
    const cookieState = (await readCookie(request, `${SESSION_COOKIE}_state`)) || "";
    const [expectedState, next] = cookieState.split("|");
    if (!code || !expectedState || state !== expectedState) {
      return noticePage(env, { title: "登录没有完成", body: "这次登录的链接过期了，请回首页再点一次登录。", back: "/", backLabel: "回到首页" });
    }
    const redirectUri = url.origin + "/api/auth/google/callback";
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });
    if (!tokenRes.ok) {
      return noticePage(env, { title: "登录没有完成", body: "Google 没有确认这次登录，请回首页再试一次。", back: "/", backLabel: "回到首页" });
    }
    const tokens = await tokenRes.json();
    const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { authorization: `Bearer ${tokens.access_token}` },
    });
    if (!infoRes.ok) {
      return noticePage(env, { title: "登录没有完成", body: "读不到你的 Google 资料，请回首页再试一次。", back: "/", backLabel: "回到首页" });
    }
    const info = await infoRes.json();
    const now = new Date();
    const userId = randomId("usr");
    await env.DB.prepare(
      `INSERT INTO shipsite_users (id, google_sub, email, name, created_at) VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(google_sub) DO UPDATE SET email = excluded.email, name = excluded.name`,
    )
      .bind(userId, info.sub, info.email || "", info.name || "", now.toISOString())
      .run();
    const user = await env.DB.prepare("SELECT id, email FROM shipsite_users WHERE google_sub = ?").bind(info.sub).first();
    const token = randomId("tok") + randomId("tok");
    const tokenHash = await sha256Hex(token);
    const expires = new Date(now.getTime() + SESSION_DAYS * 86400000);
    await env.DB.prepare(
      `INSERT INTO shipsite_sessions (id, token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?, ?)`,
    )
      .bind(randomId("ses"), tokenHash, user.id, now.toISOString(), expires.toISOString())
      .run();
    return new Response(null, {
      status: 302,
      headers: {
        location: next && next.startsWith("/") ? next : "/",
        "cache-control": "no-store",
        "set-cookie": `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}`,
      },
    });
  }

  if (path === "/api/auth/me" && method === "GET") {
    const user = await currentUser(request, env);
    if (!user) return json({ user: null, plan: null });
    const plan = await activePlanFor(user.id, env);
    return json({ user, plan, sign_in_ready: signInConfigured(env) });
  }

  if (path === "/api/auth/logout" && method === "POST") {
    const token = await readCookie(request, SESSION_COOKIE);
    if (token && env.DB) {
      await env.DB.prepare("DELETE FROM shipsite_sessions WHERE token_hash = ?").bind(await sha256Hex(token)).run();
    }
    return json({ ok: true }, 200, {
      "set-cookie": `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
    });
  }

  if (path === "/api/pay/plan" && method === "GET") {
    return json({
      currency: tiers.currency,
      billing_default: tiers.billingDefault,
      provider: providerConfigured(env) ? (env.PAYMENT_PROVIDER || "").toLowerCase() : null,
      plans: tiers.tiers,
    });
  }

  if (path === "/api/pay/checkout" && (method === "GET" || method === "POST")) {
    const planId = url.searchParams.get("plan") || url.searchParams.get("tier") || "";
    const tier = tiers.tiers.find((entry) => entry.id === planId);
    if (!providerConfigured(env)) {
      if (!wantsHtml(request)) return json({ error: "payments_not_connected", plan: planId }, 503);
      return noticePage(env, {
        title: "付款通道还没接通",
        body: "站长还没有把自己的收款账号接进来，所以现在还不能下单，也不会扣任何钱。免费版不受影响，可以直接用；价格页写的是接通后的价格。",
        back: "/pricing/",
        backLabel: "回到价格页",
      });
    }
    if (!tier || !tier.paid) {
      if (!wantsHtml(request)) return json({ error: "unknown_plan", plan: planId }, 400);
      return noticePage(env, { title: "没有这个方案", body: "这个链接里的方案不存在，请回价格页重新选一档。", back: "/pricing/", backLabel: "回到价格页" });
    }
    // The provider's own hosted checkout is created here once the owner's key is
    // on the Worker; the branch below is the one that runs without it.
    const provider = (env.PAYMENT_PROVIDER || "").toLowerCase();
    if (provider === "stripe") {
      const price = url.searchParams.get("price_id") || env[`STRIPE_PRICE_${planId.toUpperCase().replace(/-/g, "_")}`];
      if (!price) {
        if (!wantsHtml(request)) return json({ error: "price_not_configured", plan: planId }, 503);
        return noticePage(env, { title: "这一档还没定价", body: "这一档的价格还没在收款账号里建好，所以现在还不能下单。", back: "/pricing/", backLabel: "回到价格页" });
      }
      const form = new URLSearchParams();
      form.set("mode", tier.period === "month" || tier.period === "year" ? "subscription" : "payment");
      form.set("line_items[0][price]", price);
      form.set("line_items[0][quantity]", "1");
      form.set("success_url", url.origin + "/api/pay/return?session_id={CHECKOUT_SESSION_ID}&plan=" + encodeURIComponent(planId));
      form.set("cancel_url", url.origin + "/pricing/?checkout=cancelled");
      form.set("client_reference_id", planId);
      form.set("metadata[shipsite_tier_id]", planId);
      const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          authorization: `Bearer ${env.PAYMENT_SECRET_KEY || env.PAYMENT_API_KEY}`,
          "content-type": "application/x-www-form-urlencoded",
        },
        body: form,
      });
      const session = await res.json();
      if (!res.ok || !session.url) {
        if (!wantsHtml(request)) return json({ error: "checkout_failed" }, 502);
        return noticePage(env, { title: "付款页没打开", body: "收款平台这次没有回应，请过一会儿再试，不会重复扣钱。", back: "/pricing/", backLabel: "回到价格页" });
      }
      return new Response(null, { status: 303, headers: { location: session.url, "cache-control": "no-store" } });
    }
    if (!wantsHtml(request)) return json({ error: "checkout_not_available" }, 503);
    return noticePage(env, { title: "付款通道还没接通", body: "这一档还不能下单。", back: "/pricing/", backLabel: "回到价格页" });
  }

  if (path === "/api/pay/return" && method === "GET") {
    return new Response(null, {
      status: 302,
      headers: { location: "/pricing/?paid=1", "cache-control": "no-store" },
    });
  }

  if (path === "/api/pay/portal" && method === "GET") {
    if (!providerConfigured(env) || !wantsHtml(request)) {
      if (!wantsHtml(request)) return json({ error: "payments_not_connected" }, 503);
    }
    return noticePage(env, {
      title: "订阅管理还没接通",
      body: "站长还没有把收款账号接进来，所以这里暂时打不开订阅管理。等接通后，这个地址会直接带你到收款平台的订阅页。",
      back: "/pricing/",
      backLabel: "回到价格页",
    });
  }

  if (path === "/api/pay/webhook" && method === "POST") {
    const secret = env.PAYMENT_WEBHOOK_SECRET || env.STRIPE_WEBHOOK_SECRET;
    if (!secret) return json({ error: "webhook_not_configured" }, 503);
    const raw = await request.text();
    const signature = request.headers.get("stripe-signature") || request.headers.get("x-signature") || "";
    const ok = await verifyStripeSignature(raw, signature, secret);
    if (!ok) return json({ error: "invalid_signature" }, 400);
    let event;
    try {
      event = JSON.parse(raw);
    } catch {
      return json({ error: "invalid_payload" }, 400);
    }
    const type = event.type || "";
    const obj = event.data?.object || {};
    const tierId = obj.metadata?.shipsite_tier_id || obj.client_reference_id || "";
    const email = obj.customer_details?.email || obj.customer_email || obj.receipt_email || "";
    const amount = typeof obj.amount_total === "number" ? obj.amount_total / 100 : typeof obj.amount_paid === "number" ? obj.amount_paid / 100 : null;
    const status = type === "customer.subscription.deleted" ? "canceled" : type.includes("refund") ? "refunded" : "active";
    if (tierId && event.id) {
      await env.DB.prepare(
        `INSERT INTO shipsite_subscriptions (id, user_id, email, tier_id, status, provider, provider_ref, amount_usd, current_period_end, created_at, updated_at)
         VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at`,
      )
        .bind(
          event.id,
          email,
          tierId,
          status,
          (env.PAYMENT_PROVIDER || "stripe").toLowerCase(),
          obj.id || obj.subscription || "",
          amount,
          obj.current_period_end ? new Date(obj.current_period_end * 1000).toISOString() : null,
          new Date().toISOString(),
          new Date().toISOString(),
        )
        .run();
    }
    return json({ received: true });
  }

  if (path === "/api/contact" && method === "POST") {
    let payload = null;
    const contentType = request.headers.get("content-type") || "";
    try {
      payload = contentType.includes("application/json") ? await request.json() : Object.fromEntries(await request.formData());
    } catch {
      payload = null;
    }
    const email = String(payload?.email || "").trim();
    const message = String(payload?.message || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return json({ ok: false, error: "invalid_email" }, 400);
    }
    if (message.length < 2 || message.length > 5000) {
      return json({ ok: false, error: "invalid_message" }, 400);
    }
    const id = randomId("msg");
    await env.DB.prepare(
      `INSERT INTO shipsite_contact_messages (id, path, contact, message, created_at, user_agent)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
      .bind(id, url.searchParams.get("path") || "/contact/", email, message, new Date().toISOString(), (request.headers.get("user-agent") || "").slice(0, 300))
      .run();
    return json({ ok: true, id });
  }

  if (path === "/api/_site/events" && method === "POST") {
    let payload = null;
    try {
      payload = await request.json();
    } catch {
      return json({ error: "invalid_json" }, 400);
    }
    const name = String(payload?.name || "");
    if (!/^[a-z][a-z0-9_]{0,63}$/.test(name)) return json({ error: "invalid_name" }, 400);
    if (RESERVED_EVENTS.has(name)) return json({ error: "reserved_name" }, 400);
    const props = payload?.props && typeof payload.props === "object" ? JSON.stringify(payload.props).slice(0, 4000) : null;
    await env.DB.prepare(
      `INSERT INTO shipsite_events (id, name, path, props, created_at) VALUES (?, ?, ?, ?, ?)`,
    )
      .bind(randomId("evt"), name, String(payload?.path || "").slice(0, 300), props, new Date().toISOString())
      .run();
    return json({ ok: true });
  }

  return json({ error: "not_found" }, 404);
}

async function verifyStripeSignature(raw, header, secret) {
  if (!header) return false;
  const parts = Object.fromEntries(
    header.split(",").map((piece) => {
      const [key, value] = piece.trim().split("=");
      return [key, value];
    }),
  );
  if (!parts.t || !parts.v1) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${parts.t}.${raw}`));
  const expected = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  if (expected.length !== parts.v1.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i += 1) diff |= expected.charCodeAt(i) ^ parts.v1.charCodeAt(i);
  return diff === 0;
}
