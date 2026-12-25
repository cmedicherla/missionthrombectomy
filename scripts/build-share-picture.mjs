// Draws site/sites/preview.jpg, the picture shown when a link to the thrombectomy sites pages is shared.
// Needs world-atlas, topojson-client, d3-geo and Google Chrome. Run: node scripts/build-share-picture.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { feature, merge } from 'topojson-client';
import { geoEqualEarth, geoPath } from 'd3-geo';

const root = new URL('../site/', import.meta.url);
const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const read = (f) => JSON.parse(fs.readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8'));
const t = createRequire(import.meta.url)('world-atlas/countries-110m.json');
const land = merge(t, t.objects.countries.geometries.filter((g) => g.id !== '010'));
const p = geoEqualEarth().rotate([-11, 0]).fitHeight(452, land);
const [[x0, y0], [x1, y1]] = geoPath(p).bounds(land);
const [tx, ty] = p.translate();
p.translate([tx - x0 + (1200 - (x1 - x0)) / 2, ty - y0 + 166]);
const pts = [...read('sites'), ...read('world')].filter((s) => s.lat).map((s) => p([s.lon, s.lat]).map((n) => Math.round(n * 2) / 2));
const dots = (r) => [...new Set(pts.map((d) => d.join()))].map((d) => { const [x, y] = d.split(','); return `<circle cx="${x}" cy="${y}" r="${r}"/>`; }).join('');
const html = `<!doctype html><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500&family=Newsreader:opsz,wght@6..72,300&display=block" rel="stylesheet">
<style>*{margin:0}body{width:1200px;height:630px;overflow:hidden;background:#06264d;position:relative;color:#fff}
svg{position:absolute;inset:0}
h1{position:absolute;left:48px;top:34px;font:300 74px/1 Newsreader,serif;letter-spacing:-.03em}
p{position:absolute;left:51px;top:119px;font:400 27px/1.3 Geist,sans-serif;color:#b9d6ee}
b{position:absolute;right:48px;top:52px;font:500 24px/1 Geist,sans-serif}</style>
<svg width="1200" height="630"><defs><filter id="g" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6"/></filter></defs>
<path d="${geoPath(p).digits(1)(land)}" fill="#13406f"/>
<g fill="#5aa9dc" opacity=".55" filter="url(#g)">${dots(4)}</g><g fill="#8fd0f7" opacity=".75">${dots(1.9)}</g><g fill="#fff">${dots(0.9)}</g></svg>
<h1>Thrombectomy sites</h1><p>Hospitals around the world that perform thrombectomy</p><b>SVIN Mission Thrombectomy</b>`;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'share-'));
fs.writeFileSync(`${dir}/card.html`, html);
execFileSync(chrome, ['--headless=new', `--user-data-dir=${dir}/profile`, '--hide-scrollbars', '--window-size=1200,630', '--virtual-time-budget=8000', `--screenshot=${dir}/card.png`, `file://${dir}/card.html`], { stdio: 'ignore', timeout: 50000 });
execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '88', `${dir}/card.png`, '--out', fileURLToPath(new URL('sites/preview.jpg', root))], { stdio: 'ignore' });
fs.rmSync(dir, { recursive: true, force: true });
console.log(pts.length, 'hospitals, map height', Math.round(y1 - y0));
