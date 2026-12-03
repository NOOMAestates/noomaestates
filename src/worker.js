/**
 * NOOMA Estates – backend formularza kontaktowego.
 *
 * POST /api/contact
 *  - walidacja pól po stronie serwera
 *  - ochrona antyspamowa: Cloudflare Turnstile, honeypot, minimalny czas
 *    wypełnienia, limit zapytań per IP, kontrola Origin (CSRF)
 *  - wysyłka maila przez Resend (https://resend.com)
 *
 * Wymagane sekrety (wrangler secret put ...):
 *   RESEND_API_KEY   – klucz API Resend
 *   TURNSTILE_SECRET – klucz tajny Turnstile
 * Zmienne (wrangler.jsonc "vars"):
 *   MAIL_TO   – skrzynka firmowa, np. kontakt@noomaestates.pl
 *   MAIL_FROM – nadawca ze zweryfikowanej domeny, np. "NOOMA Estates <formularz@noomaestates.pl>"
 */

const MIN_FILL_MS = 3000;        // formularz wypełniony szybciej = bot
const MAX_FILL_MS = 24 * 3600e3; // starszy niż doba = nieświeży token
const RATE_LIMIT = 5;            // maks. zgłoszeń…
const RATE_WINDOW_S = 3600;      // …na godzinę z jednego IP

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") {
        return json({ ok: false, error: "method" }, 405);
      }
      return handleContact(request, env);
    }
    // pozostałe ścieżki – statyczne assety
    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request, env) {
  // --- kontrola Origin (żądanie musi pochodzić z naszej strony) ---
  const origin = request.headers.get("Origin");
  if (origin) {
    const reqHost = new URL(request.url).host;
    let originHost = "";
    try { originHost = new URL(origin).host; } catch {}
    if (originHost !== reqHost) return json({ ok: false, error: "origin" }, 403);
  }

  // --- treść żądania ---
  let data;
  try { data = await request.json(); } catch {
    return json({ ok: false, error: "body" }, 400);
  }

  // --- honeypot: ukryte pole musi pozostać puste ---
  if (typeof data.website === "string" && data.website.trim() !== "") {
    // udajemy sukces, żeby nie uczyć botów
    return json({ ok: true });
  }

  // --- minimalny / maksymalny czas wypełnienia ---
  const elapsed = Date.now() - Number(data.ts || 0);
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS || elapsed > MAX_FILL_MS) {
    return json({ ok: false, error: "timing" }, 400);
  }

  // --- walidacja pól ---
  const name = str(data.name, 100);
  const email = str(data.email, 200);
  const phone = str(data.phone, 40);
  const message = str(data.message, 5000);
  if (!name || name.length < 2) return json({ ok: false, error: "name" }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ ok: false, error: "email" }, 400);
  if (!message || message.length < 5) return json({ ok: false, error: "message" }, 400);
  if (data.rodo !== true) return json({ ok: false, error: "rodo" }, 400);

  const ip = request.headers.get("CF-Connecting-IP") || "";

  // --- limit zapytań per IP (Cache API, per lokalizacja CF) ---
  if (await rateLimited(ip)) return json({ ok: false, error: "ratelimit" }, 429);

  // --- weryfikacja Turnstile ---
  const token = str(data.turnstile, 4096);
  if (!token) return json({ ok: false, error: "captcha" }, 400);
  const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip }),
  }).then(r => r.json()).catch(() => ({ success: false }));
  if (!verify.success) return json({ ok: false, error: "captcha" }, 400);

  // --- wysyłka przez Resend ---
  const body = [
    `Nowa wiadomość z formularza noomaestates.pl`,
    ``,
    `Imię i nazwisko: ${name}`,
    `E-mail: ${email}`,
    `Telefon: ${phone || "—"}`,
    ``,
    `Wiadomość:`,
    message,
    ``,
    `— wysłano ${new Date().toLocaleString("pl-PL", { timeZone: "Europe/Warsaw" })}, IP: ${ip}`,
  ].join("\n");

  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.MAIL_FROM,
      to: [env.MAIL_TO],
      reply_to: email,
      subject: `Formularz kontaktowy – ${name}`,
      text: body,
    }),
  });

  if (!sent.ok) {
    console.error("Resend error:", sent.status, await sent.text().catch(() => ""));
    return json({ ok: false, error: "send" }, 502);
  }
  return json({ ok: true });
}

/* ---------- pomocnicze ---------- */

function str(v, max) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

async function rateLimited(ip) {
  if (!ip) return false;
  try {
    const cache = caches.default;
    const now = Math.floor(Date.now() / 1000);
    const key = new Request(`https://rate-limit.internal/contact/${encodeURIComponent(ip)}`);
    const hit = await cache.match(key);
    let count = 0, start = now;
    if (hit) {
      const d = await hit.json();
      count = d.count; start = d.start;
      if (now - start > RATE_WINDOW_S) { count = 0; start = now; }
    }
    count++;
    await cache.put(key, new Response(JSON.stringify({ count, start }), {
      headers: { "Cache-Control": `max-age=${RATE_WINDOW_S}` },
    }));
    return count > RATE_LIMIT;
  } catch {
    return false; // awaria cache nie może blokować formularza
  }
}
