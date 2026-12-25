// Checks the hospital pages password (SITES_PASSWORD, set in Vercel) and signs the browser in for 30 days.
import { cookie, matches, password } from '../lib/site-access.js';

const reply = (status, body, headers) => Response.json(body, { status, headers: { 'cache-control': 'private, no-store', ...headers } });

export async function POST(request) {
  const origin = request.headers.get('origin');
  try {
    if (!origin || new URL(origin).host !== request.headers.get('host')) return reply(403, { error: 'origin' });
  } catch { return reply(403, { error: 'origin' }); }
  if (!password()) return reply(503, { error: 'setup' });

  let given;
  try {
    const raw = await request.text();
    if (raw.length > 1000) return reply(413, { error: 'size' });
    given = JSON.parse(raw)?.password;
  } catch { return reply(400, { error: 'json' }); }
  if (!(await matches(given))) {
    await new Promise((r) => setTimeout(r, 1000)); // slows down guessing
    return reply(401, { error: 'password' });
  }
  return reply(200, { ok: true }, { 'set-cookie': await cookie() });
}
