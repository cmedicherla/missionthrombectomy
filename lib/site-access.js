// Who may open the hospital list and map. Used by middleware.js (pages and data) and api/site-checks.js (answers).
// After the right password the browser gets a signed cookie. It holds only an end date, never the password,
// and changing SITES_PASSWORD signs everyone out.
const NAME = 'mt_sites';
const DAYS = 30;
const MIN_LENGTH = 12;
const bytes = (s) => new TextEncoder().encode(s);

export const password = () => {
  const p = process.env.SITES_PASSWORD?.trim();
  return p && p.length >= MIN_LENGTH ? p : null;
};

const key = (secret) => crypto.subtle.importKey('raw', bytes(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

// compares signatures of both, so the time taken says nothing about the password
export async function matches(given) {
  const p = password();
  if (!p || typeof given !== 'string') return false;
  const k = await key(p);
  return crypto.subtle.verify('HMAC', k, await crypto.subtle.sign('HMAC', k, bytes(p)), bytes(given.trim()));
}

export async function cookie(now = Date.now()) {
  const end = String(now + DAYS * 864e5);
  const sig = hex(await crypto.subtle.sign('HMAC', await key(password()), bytes(`sites:${end}`)));
  return `${NAME}=${end}.${sig}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
}

export async function allowed(request, now = Date.now()) {
  const p = password();
  if (!p) return false;
  for (const c of (request.headers.get('cookie') || '').split(';')) {
    const m = c.trim().match(/^mt_sites=(\d{13})\.([0-9a-f]{64})$/);
    if (!m || +m[1] < now) continue;
    const sig = Uint8Array.from(m[2].match(/../g), (h) => parseInt(h, 16));
    if (await crypto.subtle.verify('HMAC', await key(p), sig, bytes(`sites:${m[1]}`))) return true;
  }
  return false;
}
