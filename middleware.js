// Asks for the password before anything under /sites/ is served, including the hospital data files.
// It looks at every address, not only /sites/, so odd spellings of the same path cannot get around it.
import { allowed } from './lib/site-access.js';

const OPEN = '/sites/preview.jpg'; // the picture shown when a link is shared

export const config = { runtime: 'nodejs' };

export default async function middleware(request) {
  const url = new URL(request.url);
  let path = url.pathname;
  try {
    for (let i = 0; i < 3 && path.includes('%'); i++) path = decodeURIComponent(path);
  } catch { return new Response('Bad address', { status: 400 }); }
  path = new URL(path.replace(/[\\/]+/g, '/'), 'http://x').pathname.toLowerCase();
  if (!/^\/sites(\/|$)/.test(path) || url.pathname === OPEN) return;
  if (await allowed(request)) return;

  const headers = { 'cache-control': 'private, no-store' };
  if (/\.\w+$/.test(path)) return Response.json({ error: 'password' }, { status: 401, headers });
  const to = ['/sites/map/', '/sites/progress/'].find((p) => path.startsWith(p.slice(0, -1))) || '/sites/';
  return new Response(null, { status: 307, headers: { ...headers, location: `/sign-in/?to=${encodeURIComponent(to + url.search)}` } });
}
