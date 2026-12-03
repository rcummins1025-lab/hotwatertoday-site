// Cloudflare Pages Function: Hot Water Today quote form -> Service Momentum
// Command Center. Lives at /api/request once the site is on Cloudflare Pages.
// (GitHub Pages has no functions: there this address does not exist and the page
// uses its FormSubmit backup. Nothing in this file is secret; the key is a
// Cloudflare setting, never in the repo.)
//
//   POST {SM_INGEST_URL}            https://<app host>/api/v1/booking-requests
//   Authorization: Bearer {WEBSITE_FORM_KEY}   Hot Water Today's OWN form key
//   x-ratelimit-key: HMAC-SHA256(RATE_LIMIT_HASH_SECRET, visitor IP), hex
//
// The app decides which client gets the lead from the key alone. Nothing in the
// form can change that.
//
// Cloudflare settings (names only; values are set in the Cloudflare dashboard,
// encrypted):
//   SM_INGEST_URL           the app's booking-requests URL
//   WEBSITE_FORM_KEY        from scripts/issue-website-credential.mjs (shown once)
//   RATE_LIMIT_HASH_SECRET  any long random string; keeps visitor IPs private
//   BOOKING_FORM_ENABLED    "true" to send; anything else answers 503, sends nothing
//
// Never logs form contents. No third-party scripts. Plain JavaScript, no build.

// Must match build.py CONSENT_TEXT and db/051 in the Command Center, and the
// Command Center's src/lib/tenantConsent.js.
export const CONSENT_VERSION = 'consent-hwt-2026-12-03';

const MAX = { name: 200, phone: 40, town: 120, answer: 200, note: 1200 };
const TIMEOUT_MS = 10000;

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}

function text(form, name, max = MAX.answer) {
  const v = form.get(name);
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

async function rateKey(ip, secret) {
  if (!ip || !secret) return null;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(ip));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

// The questions, in the order the notes list them. Only answers the visitor gave.
const QUESTIONS = ['Issue', 'Heater type', 'Water heater venting', 'Water heater location', 'Equipment size', 'How soon'];

/** Build the app's lead body from the site's form. { skip } | { error } | { body }. */
export function leadFromForm(form) {
  if (text(form, '_honey')) return { skip: true }; // a bot filled the hidden box
  const customerName = text(form, 'Name', MAX.name);
  const phone = text(form, 'Phone', MAX.phone);
  let town = text(form, 'Town', MAX.town);
  if (town === 'Other') town = text(form, 'Other town', MAX.town) || 'Other'; // visitor typed their own town
  if (!customerName || !phone || !town) return { error: 'missing_fields' };
  // Consent must be a real tick on the form, never assumed.
  if (form.get('consent') !== 'yes') return { error: 'consent_required' };
  const lines = [];
  for (const q of QUESTIONS) {
    const a = text(form, q);
    if (a && a !== 'n/a' && a !== 'not answered' && a !== 'not provided') lines.push(`${q}: ${a}`);
  }
  const note = text(form, 'Note', MAX.note);
  if (note) lines.push(`Note: ${note}`);
  const notes = lines.join('\n').slice(0, 2000);
  return {
    body: {
      idempotencyKey: crypto.randomUUID(),
      customerName,
      phone,
      town,
      ...(notes ? { notes } : {}),
      contactPreference: 'call',
      consent: true,
      consentCopyVersion: CONSENT_VERSION,
    },
  };
}

export async function onRequestPost({ request, env }) {
  const wantsJson = (request.headers.get('accept') || '').includes('application/json');
  // A visitor without JavaScript posts the form directly: send them on to the
  // thank-you page, or tell them plainly to call.
  const done = (ok, status = 200, error = 'try_again') => {
    if (wantsJson) return ok ? json({ ok: true }) : json({ ok: false, error }, status);
    if (ok) return Response.redirect(new URL('/thanks.html', request.url).href, 303);
    return new Response('Sorry, that did not go through. Please call (781) 204-3247.', { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  };

  if (String(env.BOOKING_FORM_ENABLED) !== 'true') return done(false, 503, 'unavailable');
  if (!env.SM_INGEST_URL || !/^https:\/\//.test(env.SM_INGEST_URL) || !env.WEBSITE_FORM_KEY) {
    return done(false, 503, 'unavailable');
  }
  if (Number(request.headers.get('content-length') || 0) > 32 * 1024) return done(false, 413, 'too_large');
  let form;
  try {
    form = await request.formData();
  } catch {
    return done(false, 400, 'bad_form');
  }
  const lead = leadFromForm(form);
  if (lead.skip) return done(true); // look normal to a bot; send nothing
  if (lead.error) return done(false, 400, lead.error);

  const headers = { 'content-type': 'application/json', authorization: `Bearer ${String(env.WEBSITE_FORM_KEY).trim()}` };
  const rk = await rateKey(request.headers.get('cf-connecting-ip'), env.RATE_LIMIT_HASH_SECRET);
  if (rk) headers['x-ratelimit-key'] = rk;
  let res;
  try {
    res = await fetch(env.SM_INGEST_URL, { method: 'POST', headers, body: JSON.stringify(lead.body), signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    return done(false, 502, 'try_again');
  }
  if (res.status === 429) return done(false, 429, 'too_many_requests');
  if (!res.ok) return done(false, 502, 'try_again'); // the page then uses its backup, or tells the visitor to call
  return done(true);
}

// Anything else on this address: no.
export async function onRequest() {
  return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
}
