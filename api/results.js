// Returns every submission to someone who knows the results password (RESULTS_PASSWORD, set in Vercel).
// Repeated guesses are limited by the "results password" firewall rule on the Vercel project.
// Submissions hold names and emails: never log them, and never cache this response.
import { createHash, timingSafeEqual } from 'node:crypto';
import { list, get } from '@vercel/blob';

const MIN_LENGTH = 12;
const reply = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'private, no-store' } });
const hash = (s) => createHash('sha256').update(s).digest();

// a saved submission never changes, so each server instance reads a file only once
const seen = new Map();
async function read(path) {
  if (!seen.has(path)) {
    const r = await get(path, { access: 'private' });
    seen.set(path, JSON.parse(await new Response(r.stream).text()));
  }
  return seen.get(path);
}

async function readAll() {
  const paths = [];
  let cursor;
  do {
    const page = await list({ prefix: 'submissions/', cursor });
    paths.push(...page.blobs.map((b) => b.pathname));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  const rows = [];
  for (let i = 0; i < paths.length; i += 20) rows.push(...await Promise.all(paths.slice(i, i + 20).map(read)));
  return rows.sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
}

export async function POST(request) {
  const origin = request.headers.get('origin');
  try {
    if (!origin || new URL(origin).host !== request.headers.get('host')) return reply(403, { error: 'origin' });
  } catch { return reply(403, { error: 'origin' }); }

  const password = process.env.RESULTS_PASSWORD?.trim();
  if (!password || password.length < MIN_LENGTH) return reply(503, { error: 'setup' });

  let given;
  try {
    const raw = await request.text();
    if (raw.length > 1000) return reply(413, { error: 'size' });
    given = JSON.parse(raw)?.password;
  } catch { return reply(400, { error: 'json' }); }
  if (typeof given !== 'string' || !timingSafeEqual(hash(given.trim()), hash(password))) return reply(401, { error: 'password' });

  try {
    return reply(200, { test: process.env.VERCEL_ENV !== 'production', rows: await readAll() });
  } catch (e) {
    console.error('results not read:', e?.name);
    return reply(502, { error: 'storage' });
  }
}
