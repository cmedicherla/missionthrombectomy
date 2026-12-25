// Puts data/sites.json, data/world.json and data/leads.json in private storage, plus a dated copy of each, so any version can be brought back.
// Preview and production have separate stores. From a folder linked to the Vercel project:
//   vercel env run --environment production -- node scripts/upload-list.mjs
// Add --yes if the list got shorter on purpose.
import { readFileSync } from 'node:fs';
import { put, get } from '@vercel/blob';

const read = (f) => readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8');
const lists = ['sites', 'world', 'leads'].map((f) => ({ f, text: read(f) }));
const ids = lists.flatMap(({ text }) => JSON.parse(text).map((s) => s.id));
if (ids.some((id) => typeof id !== 'string' || !id) || new Set(ids).size !== ids.length) throw new Error('every hospital needs its own id');

for (const { f, text } of lists) {
  const path = `hospital-list/${f}.json`;
  const old = await get(path, { access: 'private', useCache: false }).catch((e) => { if (e?.name === 'BlobNotFoundError') return null; throw e; });
  const before = old?.stream ? JSON.parse(await new Response(old.stream).text()) : [];
  const now = JSON.parse(text);
  const gone = before.filter((s) => !now.some((n) => n.id === s.id));
  if (gone.length && !process.argv.includes('--yes')) throw new Error(`${f}: ${gone.length} hospitals would disappear, such as ${gone[0].id}. Nothing uploaded for this file.`);
  const save = (p, o) => put(p, text, { access: 'private', contentType: 'application/json', addRandomSuffix: false, ...o });
  await save(`hospital-list/history/${new Date().toISOString().replace(/[:.]/g, '-')}-${f}.json`, { allowOverwrite: false });
  await save(path, { allowOverwrite: true, cacheControlMaxAge: 60 });
  const back = await get(path, { access: 'private', useCache: false });
  if (await new Response(back.stream).text() !== text) throw new Error(`${f}: the saved copy differs`);
  console.log(f, before.length, 'before,', now.length, 'now, checked');
}
