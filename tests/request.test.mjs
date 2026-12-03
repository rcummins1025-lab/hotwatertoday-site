// Tests for functions/api/request.js. Run: node --test tests/
// Fake values only. No network: fetch is replaced.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onRequestPost, leadFromForm, CONSENT_VERSION } from '../functions/api/request.js';

const ENV = { BOOKING_FORM_ENABLED: 'true', SM_INGEST_URL: 'https://app.example.invalid/api/v1/booking-requests', WEBSITE_FORM_KEY: ' fake-key-hwt-000000000000\n', RATE_LIMIT_HASH_SECRET: 'fake-hash-secret' };

function formOf(extra = {}, drop = []) {
  const f = new FormData();
  const base = { Issue: 'No hot water', 'Heater type': 'Gas tank', 'Water heater venting': 'Power vented', 'Water heater location': 'Basement',
    'Equipment size': '40 gallons', 'How soon': 'This week', Town: 'Fakeville', Name: 'FAKE Pat Example', Phone: '2025550142', Note: 'Pilot keeps going out', consent: 'yes', ...extra };
  for (const [k, v] of Object.entries(base)) if (!drop.includes(k)) f.append(k, v);
  return f;
}
function req(form, headers = {}) {
  return new Request('https://www.hotwatertodaycorp.com/api/request', { method: 'POST', body: form, headers: { accept: 'application/json', 'cf-connecting-ip': '203.0.113.9', ...headers } });
}
async function withFetch(impl, fn) {
  const real = globalThis.fetch; const calls = [];
  globalThis.fetch = async (url, init) => { calls.push({ url, init }); return impl(url, init); };
  try { return { out: await fn(), calls }; } finally { globalThis.fetch = real; }
}

test('lead body: name, phone, town, answers as notes, call back, consent with Kyle\'s version, no units, no invented fields', () => {
  const r = leadFromForm(formOf());
  assert.equal(r.body.customerName, 'FAKE Pat Example');
  assert.equal(r.body.town, 'Fakeville');
  assert.equal(r.body.consent, true);
  assert.equal(r.body.consentCopyVersion, CONSENT_VERSION);
  assert.equal(r.body.contactPreference, 'call');
  assert.match(r.body.notes, /^Issue: No hot water\nHeater type: Gas tank\nWater heater venting: Power vented\nWater heater location: Basement\nEquipment size: 40 gallons\nHow soon: This week\nNote: Pilot keeps going out$/);
  assert.deepEqual(Object.keys(r.body).sort(), ['consent', 'consentCopyVersion', 'contactPreference', 'customerName', 'idempotencyKey', 'notes', 'phone', 'town']);
});

test('boiler request: "n/a" and "not answered" are left out of the notes', () => {
  const r = leadFromForm(formOf({ Issue: 'Boiler or other plumbing', 'Heater type': 'n/a', 'Water heater venting': 'not answered', 'Equipment size': 'not provided' }));
  assert.equal(r.body.notes, 'Issue: Boiler or other plumbing\nWater heater location: Basement\nHow soon: This week\nNote: Pilot keeps going out');
});

test('"Other" town uses the typed town', () => {
  assert.equal(leadFromForm(formOf({ Town: 'Other', 'Other town': 'Fake Falls' })).body.town, 'Fake Falls');
});

test('no consent tick -> 400 consent_required, app never called', async () => {
  for (const drop of [['consent'], []]) {
    const { out, calls } = await withFetch(() => new Response('{}'), () => onRequestPost({ request: req(formOf(drop.length ? {} : { consent: 'no' }, drop)), env: ENV }));
    assert.equal(out.status, 400);
    assert.equal((await out.json()).error, 'consent_required');
    assert.equal(calls.length, 0);
  }
});

test('missing name/phone/town -> 400, app never called', async () => {
  for (const k of ['Name', 'Phone', 'Town']) {
    const { out, calls } = await withFetch(() => new Response('{}'), () => onRequestPost({ request: req(formOf({}, [k])), env: ENV }));
    assert.equal(out.status, 400); assert.equal(calls.length, 0);
  }
});

test('honeypot filled -> looks OK, nothing sent', async () => {
  const { out, calls } = await withFetch(() => new Response('{}'), () => onRequestPost({ request: req(formOf({ _honey: 'bot' })), env: ENV }));
  assert.equal(out.status, 200); assert.equal(calls.length, 0);
});

test('switched off or not configured -> 503, nothing sent', async () => {
  for (const env of [{ ...ENV, BOOKING_FORM_ENABLED: 'false' }, { ...ENV, WEBSITE_FORM_KEY: '' }, { ...ENV, SM_INGEST_URL: 'http://insecure.example' }, {}]) {
    const { out, calls } = await withFetch(() => new Response('{}'), () => onRequestPost({ request: req(formOf()), env }));
    assert.equal(out.status, 503); assert.equal(calls.length, 0);
  }
});

test('good lead: one call, own key trimmed, hashed visitor key (not the IP), 200', async () => {
  const { out, calls } = await withFetch(() => new Response('{"ok":true}', { status: 201 }), () => onRequestPost({ request: req(formOf()), env: ENV }));
  assert.equal(out.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, ENV.SM_INGEST_URL);
  assert.equal(calls[0].init.headers.authorization, 'Bearer fake-key-hwt-000000000000');
  assert.match(calls[0].init.headers['x-ratelimit-key'], /^[0-9a-f]{32}$/);
  assert.ok(!JSON.stringify(calls[0].init).includes('203.0.113.9'));
});

test('app refuses (401/400/500) or is down -> 502 so the page uses its backup; 429 passes through', async () => {
  for (const status of [401, 400, 500, 503]) {
    const { out } = await withFetch(() => new Response('{}', { status }), () => onRequestPost({ request: req(formOf()), env: ENV }));
    assert.equal(out.status, 502);
  }
  const t = await withFetch(() => new Response('{}', { status: 429 }), () => onRequestPost({ request: req(formOf()), env: ENV }));
  assert.equal(t.out.status, 429);
  const d = await withFetch(() => { throw new Error('down'); }, () => onRequestPost({ request: req(formOf()), env: ENV }));
  assert.equal(d.out.status, 502);
});

test('no JavaScript (no json accept): success redirects to thanks.html', async () => {
  const request = new Request('https://www.hotwatertodaycorp.com/api/request', { method: 'POST', body: formOf(), headers: { accept: 'text/html' } });
  const { out } = await withFetch(() => new Response('{}', { status: 201 }), () => onRequestPost({ request, env: ENV }));
  assert.equal(out.status, 303);
  assert.equal(out.headers.get('location'), 'https://www.hotwatertodaycorp.com/thanks.html');
});

test('the function never logs and holds no secret', () => {
  const src = readFileSync(new URL('../functions/api/request.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /console\./);
  assert.doesNotMatch(src, /hf_|sk_|Bearer [A-Za-z0-9]{20,}/);
});

test('page and function agree: same consent line in build.py and every built page; version matches', () => {
  const build = readFileSync(new URL('../build.py', import.meta.url), 'utf8');
  const line = build.match(/CONSENT_TEXT = "([^"]+)"/)[1];
  for (const page of ['index.html', 'services.html']) {
    const html = readFileSync(new URL(`../${page}`, import.meta.url), 'utf8');
    assert.ok(html.includes(line), page);
    assert.match(html, /name="consent" type="checkbox" value="yes" required>/);
    assert.doesNotMatch(html, /name="consent"[^>]*checked/);
  }
  assert.equal(CONSENT_VERSION, 'consent-hwt-2026-12-03');
});
