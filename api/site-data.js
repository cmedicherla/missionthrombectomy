// The hospital list, for people who have entered the hospital pages password.
import { allowed } from '../lib/site-access.js';
import { FILES, hospitals } from '../lib/hospital-list.js';

const reply = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'private, no-store' } });

export async function GET(request) {
  if (!(await allowed(request))) return reply(401, { error: 'password' });
  const file = new URL(request.url).searchParams.get('file');
  if (!FILES.includes(file)) return reply(404, { error: 'file' });
  try {
    const { text, etag } = await hospitals(file);
    // the browser keeps a copy but asks every time, so the password is always checked
    const headers = { 'content-type': 'application/json', 'cache-control': 'private, no-cache', ...(etag && { etag }) };
    const has = (request.headers.get('if-none-match') || '').replace(/W\//g, '');
    if (etag && has.split(/,\s*/).includes(etag.replace(/^W\//, ''))) return new Response(null, { status: 304, headers });
    return new Response(text, { headers });
  } catch (e) {
    console.error('list not read:', e?.name);
    return reply(502, { error: 'storage' });
  }
}
