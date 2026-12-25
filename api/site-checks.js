// Thrombectomy sites: GET returns every check, POST saves one. Both need the hospital pages password (lib/site-access.js).
// Everyone who signs in sees every check.
// Each check is its own file and is never overwritten, so a wrong one can always be traced and removed.
import { put, head, list, get } from '@vercel/blob';
import { allowed } from '../lib/site-access.js';
import { FILES, hospitals } from '../lib/hospital-list.js';
import COUNTRIES from '../site/sites/countries.json' with { type: 'json' };

const PREFIX = 'site-checks/';
const LEVELS = ['CSC', 'TSC', 'PSC', 'MT', 'NO'];
const WORLD = ['MT', 'NO']; // outside the US
const ANSWERS = ['yes', 'no', 'unknown']; // Verify, Reject, Unknown
const CERT = ['TJC', 'DNV', 'ACHC', 'CIHQ', 'STATE', 'NONE'];
const WCERT = ['GOV', 'SOC', 'WSO', 'ESO', 'NONE'];
const STATES = 'AL AK AZ AR CA CO CT DE DC FL GA GU HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA PR RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
// each hospital's country, so a check can only use the levels that apply there
const countries = async () => new Map((await Promise.all(FILES.map(hospitals))).flatMap((l) => l.rows).map((s) => [s.id, s.country || 'US']));

const reply = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const text = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim() : '').slice(0, max);

export function check(b, known) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
  const r = { id: b.id, by: text(b.by, 80), level: b.level, note: text(b.note, 400), ...((CERT.includes(b.cert) || WCERT.includes(b.cert)) && { cert: b.cert }) };
  if (b.answer !== undefined) {
    if (!ANSWERS.includes(b.answer)) return null;
    r.answer = b.answer;
    if (b.answer === 'no') r.level = 'NO';
    if (b.answer === 'yes' && r.level === 'NO') return null;
  }
  const unknown = r.answer === 'unknown';
  if (unknown) delete r.level; // says nothing about the hospital
  if (typeof r.id !== 'string' || !UUID.test(r.id) || !r.by || (!unknown && !LEVELS.includes(r.level))) return null;
  if (b.added) {
    if (r.answer && r.answer !== 'yes') return null;
    const a = { name: text(b.added.name, 120), address: text(b.added.address, 160), city: text(b.added.city, 80) };
    const cc = b.added.country ?? 'US';
    if (cc === 'US') a.state = b.added.state;
    else Object.assign(a, { country: cc, region: text(b.added.region, 80) });
    const ok = cc === 'US' ? STATES.includes(a.state) : typeof cc === 'string' && Object.hasOwn(COUNTRIES, cc) && r.level === 'MT';
    return a.name && a.city && ok && r.level !== 'NO' ? { ...r, site: `added-${r.id}`, added: a } : null;
  }
  const added = typeof b.site === 'string' && b.site.startsWith('added-') && UUID.test(b.site.slice(6));
  if (known.has(b.site) && known.get(b.site) !== 'US' && !unknown && !WORLD.includes(r.level)) return null;
  return known.has(b.site) || added ? { ...r, site: b.site } : null;
}

// a saved check never changes, so each server instance reads a file only once
const seen = new Map();
async function read(path) {
  if (!seen.has(path)) {
    const r = await get(path, { access: 'private' });
    seen.set(path, JSON.parse(await new Response(r.stream).text()));
  }
  return seen.get(path);
}

export async function GET(request) {
  if (!(await allowed(request))) return reply(401, { error: 'password' });
  try {
    const paths = [];
    let cursor;
    do {
      const page = await list({ prefix: PREFIX, cursor });
      paths.push(...page.blobs.map((b) => b.pathname));
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    const rows = [];
    for (let i = 0; i < paths.length; i += 20) rows.push(...await Promise.all(paths.slice(i, i + 20).map(read)));
    return reply(200, { rows: rows.sort((a, b) => a.at.localeCompare(b.at)) });
  } catch (e) {
    console.error('checks not read:', e?.name);
    return reply(502, { error: 'storage' });
  }
}

export async function POST(request) {
  const origin = request.headers.get('origin');
  try {
    if (!origin || new URL(origin).host !== request.headers.get('host')) return reply(403, { error: 'origin' });
  } catch { return reply(403, { error: 'origin' }); }
  if (!(await allowed(request))) return reply(401, { error: 'password' });

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 5000) return reply(413, { error: 'size' });
    body = JSON.parse(raw);
  } catch { return reply(400, { error: 'json' }); }

  if (body?.website) return reply(200, { ok: true }); // hidden field that only bots fill in
  let known;
  try { known = await countries(); } catch (e) {
    console.error('list not read:', e?.name);
    return reply(502, { error: 'storage' });
  }
  const record = check(body, known);
  if (!record) return reply(400, { error: 'fields' });

  const path = `${PREFIX}${record.id}.json`;
  const row = { ...record, at: new Date().toISOString() };
  try {
    await put(path, JSON.stringify(row), {
      access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false,
    });
  } catch (e) {
    // a retry of a check that was already saved counts as saved
    if (!(await head(path).then(() => true, () => false))) {
      console.error('check not saved:', e?.name);
      return reply(502, { error: 'storage' });
    }
  }
  return reply(200, { ok: true, row });
}
