// Writes every submission to submissions.csv (gitignored: it holds names and emails).
// Run: vercel env pull .env.production.local --environment=production
//      node --env-file=.env.production.local scripts/export-submissions.mjs
import { writeFileSync } from 'node:fs';
import { list, get } from '@vercel/blob';

const KEYS = ['edu', 'ems', 'lvo', 'trn', 'edt', 'cta', 'edx', 'tel', 'ops', 'ctr', 'dev', 'cov'];
const rows = [];
let cursor;
do {
  const page = await list({ prefix: 'submissions/', cursor });
  for (const b of page.blobs) {
    const r = await get(b.pathname, { access: 'private', useCache: false });
    rows.push(JSON.parse(await new Response(r.stream).text()));
  }
  cursor = page.hasMore ? page.cursor : undefined;
} while (cursor);
rows.sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));

// a leading quote stops a spreadsheet from running text as a formula
const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""')}"`;
const head = ['submittedAt', 'name', 'email', 'role', 'years', 'country', 'region', 'year', 'total', ...KEYS];
writeFileSync('submissions.csv', [head, ...rows.map((r) => head.map((h) => (h in r ? r[h] : r.scores[h])))].map((l) => l.map(cell).join(',')).join('\n') + '\n', { mode: 0o600 });
console.log(`${rows.length} submissions written to submissions.csv`);
