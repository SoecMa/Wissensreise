import fs from 'fs';
import * as tc from 'topojson-client';
import * as ts from 'topojson-simplify';
const topo = JSON.parse(fs.readFileSync('land.json','utf8'));
const MINW = +process.argv[2] || 0.9, MINA = +process.argv[3] || 14;
const pre = ts.presimplify(topo, ts.sphericalTriangleArea);
const s = ts.simplify(pre, ts.quantile(pre, +process.argv[4] || .2));
const f = tc.feature(s, s.objects.land);
const ringArea = r => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0]*r[i+1][1] - r[i+1][0]*r[i][1]; return a/2; };
const polys = [];
(f.features ? f.features : [f]).forEach(ft => { const g = ft.geometry; (g.type==='MultiPolygon'? g.coordinates : [g.coordinates]).forEach(p => polys.push(p)); });
console.log(polys.slice(0,3).map(p=>[p[0].length,ringArea(p[0])]));
const kept = polys.filter(p => Math.abs(ringArea(p[0])) >= MINA || p[0].some(c => c[1] < -85));
const pin = c => Math.abs(c[0]) >= 179.99 || c[1] < -85 || c[1] > 85;
const chaikin = ring => { const open = ring.slice(0,-1); const out = []; const n = open.length;
  for (let i = 0; i < n; i++){ const a = open[i], b = open[(i+1)%n];
    if (pin(a) || pin(b)){ out.push(a); continue; }
    out.push([a[0]*.75+b[0]*.25, a[1]*.75+b[1]*.25]); out.push([a[0]*.25+b[0]*.75, a[1]*.25+b[1]*.75]); }
  out.push(out[0]); return out; };
const sm = p => p.map(r => { let q = r; for (let k = 0; k < 3; k++) q = chaikin(q); return q.map(c => [Math.round(c[0]*10)/10, Math.round(c[1]*10)/10]); });
const out = { type:'MultiPolygon', coordinates: kept.map(sm) };
fs.writeFileSync('land_s.json', JSON.stringify(out));
console.log('polys', polys.length, '->', kept.length, 'pts', JSON.stringify(out).length);
