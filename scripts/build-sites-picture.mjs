// Draws site/world.svg, the home page picture for the thrombectomy sites card: every hospital on a world map.
// Needs world-atlas, topojson-client, topojson-simplify and d3-geo installed. Run: node scripts/build-sites-picture.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { feature, merge } from 'topojson-client';
import { presimplify, simplify, quantile } from 'topojson-simplify';
import { geoEqualEarth, geoPath } from 'd3-geo';

const root = new URL('../site/', import.meta.url);
const read = (f) => JSON.parse(fs.readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8'));
let t = presimplify(createRequire(import.meta.url)('world-atlas/countries-110m.json'));
t = simplify(t, quantile(t, 0.1));
const land = merge(t, t.objects.countries.geometries.filter((g) => g.id !== '010'));
const p = geoEqualEarth().rotate([-11, 0]).fitWidth(980, land);
const path = geoPath(p).digits(0);
const [[x0, y0], [x1, y1]] = path.bounds(land);
const dots = new Set([...read('sites'), ...read('world')].filter((s) => s.lat).map((s) => p([s.lon, s.lat]).map((n) => Math.round(n / 2) * 2).join()));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${Math.floor(x0) - 8} ${Math.floor(y0) - 8} ${Math.ceil(x1 - x0) + 16} ${Math.ceil(y1 - y0) + 16}"><path fill="#bfdaf0" d="${path(land)}"/><g fill="#065087">${[...dots].map((d) => { const [x, y] = d.split(','); return `<circle cx="${x}" cy="${y}" r="3.4"/>`; }).join('')}</g></svg>\n`;
fs.writeFileSync(new URL('world.svg', root), svg);
console.log(dots.size, 'dots', Math.ceil(x1 - x0) + 16, 'x', Math.ceil(y1 - y0) + 16, svg.length, 'bytes');
