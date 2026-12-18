import fs from 'fs';import {createRequire} from 'module';const rq=createRequire(import.meta.url);
import * as tc from 'topojson-client';import * as ts from 'topojson-simplify';import {geoEqualEarth,geoPath} from 'd3-geo';
const iso=rq('i18n-iso-countries');let t=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
t=ts.presimplify(t);t=ts.simplify(t,ts.quantile(t,.22));
const all=tc.feature(t,t.objects.countries);all.features=all.features.filter(f=>f.id!=='010');
const pr=geoEqualEarth().fitWidth?geoEqualEarth():geoEqualEarth();pr.rotate([-11,0]).fitSize([1000,1000],all);
const gp=geoPath(pr).digits(1),b=gp.bounds(all);pr.translate([pr.translate()[0]-b[0][0],pr.translate()[1]-b[0][1]]);
const H=Math.ceil(b[1][1]-b[0][1]),out=[],un=[];
for(const f of all.features){const d=gp(f);if(!d)continue;let a=f.id?iso.numericToAlpha2(f.id):null;if(!a&&f.properties.name==='Kosovo')a='XK';if(!a)un.push(f.properties.name);
 // label point: centroid of the largest polygon
 const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;let best=null,ba=-1;for(const c of polys){const g={type:'Polygon',coordinates:c},ar=gp.area(g);if(ar>ba){ba=ar;best=g}}
 const c=gp.centroid(best).map(n=>+n.toFixed(1));out.push([a||'',f.properties.name,d,c[0],c[1],+gp.area(f).toFixed(1)])}
fs.writeFileSync(process.argv[2],'/* World map outlines. Natural Earth 1:50m (public domain) via world-atlas, simplified, Equal Earth projection.\n   Each row: ISO alpha-2 code, name, SVG path, marker x, marker y, area. */\nwindow.MTAS_MAP={w:1000,h:'+H+',c:'+JSON.stringify(out)+'};\n');
console.log(out.length,'h',H,'no code:',un.join(', '),'GE',out.find(x=>x[0]==='GE')?.slice(3));
