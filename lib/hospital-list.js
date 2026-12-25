// The hospital list lives in the project's private Vercel Blob store, not in this repository.
// scripts/upload-list.mjs puts it there.
import { get } from '@vercel/blob';

export const FILES = ['sites', 'world', 'leads']; // US, every other country, hospitals we could not prove
const KEEP = 60_000; // an update shows within a minute
const memory = new Map();

export async function hospitals(file) {
  const kept = memory.get(file);
  if (kept && Date.now() - kept.at < KEEP) return kept;
  try {
    const r = await get(`hospital-list/${file}.json`, { access: 'private', useCache: false });
    if (!r?.stream) throw new Error('missing');
    const text = await new Response(r.stream).text();
    const now = { text, rows: JSON.parse(text), etag: r.blob.etag, at: Date.now() };
    memory.set(file, now);
    return now;
  } catch (e) {
    if (kept) return kept; // a short storage problem should not take the page down
    throw e;
  }
}
