// Receives one MTAS submission and saves it as a private JSON file in Vercel Blob.
// Submissions hold names and emails: never make the store public, log the contents, or commit an export.
import { put, head } from '@vercel/blob';

const ATTRIBUTES = ['edu', 'ems', 'lvo', 'trn', 'edt', 'cta', 'edx', 'tel', 'ops', 'ctr', 'dev', 'cov'];
const ROLES = ['Vascular neurologist', 'Neurointerventionalist', 'Neurosurgeon', 'Emergency physician', 'EMS leader', 'Hospital administrator', 'Ministry or public health official', 'Other'];

const reply = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const text = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim() : '').slice(0, max);
const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

export function check(b) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
  const s = b.scores;
  const r = {
    name: text(b.name, 80), role: b.role, years: b.years, email: text(b.email, 254),
    country: b.country, region: text(b.region, 80), year: b.year,
  };
  const ok = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(b.id)
    && r.name && r.region && ROLES.includes(r.role) && whole(r.years, 0, 70) && whole(r.year, 2015, 2100)
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email) && typeof r.country === 'string' && /^[A-Z]{2}$/.test(r.country)
    && s && typeof s === 'object' && ATTRIBUTES.every((k) => whole(s[k], 0, 3));
  if (!ok) return null;
  const scores = Object.fromEntries(ATTRIBUTES.map((k) => [k, s[k]]));
  return { id: b.id, ...r, scores, total: ATTRIBUTES.reduce((t, k) => t + s[k], 0) };
}

export async function POST(request) {
  const origin = request.headers.get('origin');
  try {
    if (!origin || new URL(origin).host !== request.headers.get('host')) return reply(403, { error: 'origin' });
  } catch { return reply(403, { error: 'origin' }); }

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 5000) return reply(413, { error: 'size' });
    body = JSON.parse(raw);
  } catch { return reply(400, { error: 'json' }); }

  if (body?.website) return reply(200, { ok: true }); // hidden field that only bots fill in
  const record = check(body);
  if (!record) return reply(400, { error: 'fields' });

  const path = `submissions/${record.id}.json`;
  try {
    await put(path, JSON.stringify({ ...record, submittedAt: new Date().toISOString() }), {
      access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false,
    });
  } catch (e) {
    // a retry of a submission that was already saved counts as saved
    if (!(await head(path).then(() => true, () => false))) {
      console.error('submission not saved:', e?.name);
      return reply(502, { error: 'storage' });
    }
  }
  return reply(200, { ok: true });
}
