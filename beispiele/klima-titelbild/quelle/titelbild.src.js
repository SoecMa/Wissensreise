/* Kurs „Das Klima der Erde“: Titelbild mit Easter Egg.
   Startseite: die lebendige Erde. Licht kommt von links, rechts liegt die Nachtseite. Wolken ziehen in den Windgürteln,
   das Jahr läuft in einer Minute durch (Schnee, Meereis, Monsun), und zufällig passiert immer mal etwas:
   Wirbelstürme, Gewitter auf der Nachtseite, Polarlichter, Saharastaub, selten ein Vulkanausbruch.
   Antippen: Die Kugel rollt sich zur Weltkarte ab. Ebenen: Klimazonen (Köppen-Geiger), Winde, Meeresströmungen, seit 1880.
   Daten: Küstenlinien Natural Earth 1:110 Mio. (gemeinfrei, über world-atlas);
          Klimazonen Kottek et al. 2006 / Rubel et al. 2017 (Köppen-Geiger 1986–2010, 0,5°-Raster, hier zu 1,5° zusammengefasst);
          NASA GISTEMP v4, NOAA/Scripps Mauna Loa, NSIDC Sea Ice Index v4 (Zeitreihen).
   Schematisch: Lage von Wolken, Stürmen, Windgürteln und Strömungsverläufen; Größe der Stürme vergrößert; Tempo stark beschleunigt.
   Projektionen: d3-geo (ISC-Lizenz, Mike Bostock), eingebettet. */
{
/*GEO*/
/*SERIES*/
const TOPO = /*LAND*/;
const KG = '/*KG*/';

const DR = Math.PI / 180, rnd = Math.random;
const lerp = (a, b, e) => a + (b - a) * e, cl = v => Math.max(0, Math.min(1, v));
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const wrap = a => ((a + 540) % 360) - 180;
const NS = 'http://www.w3.org/2000/svg';
const fx = (v, d = 1) => v.toFixed(d);

/* ---------- Welt-Uhr: gemeinsam für Titelbild und Karte ---------- */
const YEAR = 60;        // Sekunden pro Jahr
const ROT = 6;          // Grad Erddrehung pro Sekunde (ein „Tag“ = 60 s)
const TILT = 22;        // wir schauen von 22° nördlicher Breite
const SUNOFF = 68;      // Sonne steht 68° links von der Blickmitte
const MON = ['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const W = window.__klimaWelt || (window.__klimaWelt = { off: 0, paused: null, ev: [], nextSpawn: 0, lastT: 0 });
const now = () => performance.now() / 1000;
/* Weltzeit in Sekunden; startet mit dem Jahr an einem zufälligen Tag, damit man nicht immer denselben Monat sieht */
if (W.start == null) W.start = now() - rnd() * YEAR;
const wt = (t = now()) => (W.paused != null ? W.paused : t) - W.start - W.off;
const dayOf = T => ((T / YEAR) % 1 + 1) % 1 * 365;                      // Tag im Jahr (0 = 1. Januar)
const decl = d => 23.44 * Math.sin(2 * Math.PI * (d - 80) / 365);       // Breite des Sonnenstands
const lonC = T => wrap(20 - T * ROT);                                   // Blickmitte des Globus (Erde dreht nach Osten)
const sunPos = T => [wrap(lonC(T) - SUNOFF), decl(dayOf(T))];

/* ---------- Geodaten ---------- */
const LAND = { type: 'Feature', geometry: TOPO };
/* Köppen-Raster (1,5°): Zeilen von 90° N nach 90° S, Spalten von 180° W nach Osten */
const KROWS = KG.split('|').map(r => { let s = '', m; const re = /(\d*)([.A-E])/g; while ((m = re.exec(r))) s += m[2].repeat(+(m[1] || 1)); return s; });
const KS = 1.5;
const kAt = (lon, lat) => { const r = Math.floor((90 - lat) / KS), c = Math.floor((wrap(lon) + 180) / KS); return (KROWS[r] || '')[c] || '.'; };
const edge = (a, b, lat, step = 3) => { const p = []; const n = Math.max(1, Math.ceil(Math.abs(b - a) / step)); for (let i = 0; i <= n; i++) p.push([a + (b - a) * i / n, lat]); return p; };
const ringArea = r => { let a = 0; for (let i = 0; i < r.length - 1; i++) a += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return a / 2; };
const smoothRing = ring => { let q = ring; for (let k = 0; k < 1; k++){ const n = q.length - 1, out = [];
  for (let i = 0; i < n; i++){ const a = q[i], b = q[i + 1], pin = p => Math.abs(p[0]) >= 179.99 || Math.abs(p[1]) >= 89.9;
    if (pin(a) || pin(b)){ out.push(a); continue; } out.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
  out.push(out[0]); q = out; } return q; };
const lapl = ring => { const n = ring.length - 1, pin = p => Math.abs(p[0]) >= 179.99 || Math.abs(p[1]) >= 89.9, out = [];
  for (let i = 0; i < n; i++){ const a = ring[(i + n - 1) % n], b = ring[i], c = ring[i + 1]; out.push(pin(b) || pin(a) || pin(c) ? b : [a[0] * .25 + b[0] * .5 + c[0] * .25, a[1] * .25 + b[1] * .5 + c[1] * .25]); }
  out.push(out[0]); return out; };
const KPOLY = {};
/* Zellen einer Klasse zu wenigen Umrissen verschmelzen: Randkanten sammeln, gegenläufige (innere) Kanten heben sich auf, der Rest wird zu Ringen verkettet */
const KR3 = []; for (let i = 0; i < KROWS.length; i += 2){ let row = ''; for (let j = 0; j < KROWS[0].length; j += 2){ const cnt = {}; let n = 0;
  for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]){ const ch = (KROWS[i + a] || '')[j + b] || '.'; if (ch !== '.'){ cnt[ch] = (cnt[ch] || 0) + 1; n++; } }
  row += n >= 2 ? Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x])[0] : '.'; } KR3.push(row); }
[...'ABCDE'].forEach(c => { const NC = KR3[0].length, E = new Map(), key = (x, y) => y * (NC + 2) + x;
  const add = (x0, y0, x1, y1) => { const rv = key(x1, y1) + '>' + key(x0, y0); if (E.has(rv)) E.delete(rv); else E.set(key(x0, y0) + '>' + key(x1, y1), [x0, y0, x1, y1]); };
  KR3.forEach((r, i) => { for (let j = 0; j < r.length; j++) if (r[j] === c){ add(j, i, j + 1, i); add(j + 1, i, j + 1, i + 1); add(j + 1, i + 1, j, i + 1); add(j, i + 1, j, i); } });
  const out = new Map(); E.forEach(v => { const k = key(v[0], v[1]); (out.get(k) || out.set(k, []).get(k)).push(v); });
  const rings = [], pt = (x, y) => [-180 + x * 3 - (x === NC ? 1e-6 : 0), 90 - y * 3];
  for (const [k0, list] of out){ while (list.length){ let e = list.pop(); const ring = [pt(e[0], e[1])];
    for (;;){ ring.push(pt(e[2], e[3])); if (key(e[2], e[3]) === k0) break; const nl = out.get(key(e[2], e[3])); if (!nl || !nl.length) break; e = nl.pop(); }
    if (Math.abs(ringArea(ring)) < 40) continue;      // winzige Flecken weglassen
    const sm = lapl(lapl(lapl(smoothRing(ring)))), r2 = [sm[0]]; for (let i = 1; i < sm.length; i++){ const p = r2[r2.length - 1], q = sm[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) / 3)); for (let m = 1; m <= n; m++) r2.push([p[0] + (q[0] - p[0]) * m / n, p[1] + (q[1] - p[1]) * m / n]); }
    rings.push(r2); } }
  KPOLY[c] = { type: 'Polygon', coordinates: rings }; });

/* Farben */
const KCOL = { A: '#5fb36a', B: '#e6c78a', C: '#86c76e', D: '#69b078', E: '#f0f4f8' };          // natürliche Farben auf dem Globus
const KLAY = { A: '#5fae7f', B: '#e8c16d', C: '#a5d26f', D: '#7aa6d6', E: '#c9b8ef' };          // Klimazonen-Ebene
const KNAME = { A: 'Tropisch (A)', B: 'Trocken (B)', C: 'Gemäßigt warm (C)', D: 'Kontinental (D)', E: 'Polar (E)' };

/* ---------- Jahreszeiten: Meereis und Schnee (vereinfachte Ränder) ---------- */
const sea = d => Math.cos(2 * Math.PI * (d - 70) / 365);                 // +1 ≈ Mitte März, −1 ≈ Mitte September
/* Arktis: Rand im März um 60–75° N, im September um 75–82° N; auf der Atlantikseite (warmes Wasser) weiter nördlich */
const arcticEdge = (lon, d) => { const s = sea(d); return lerp(78.5, 66.5, (s + 1) / 2) + 5 * Math.cos((lon - 10) * DR) * (s > 0 ? 1 : .6) + 1.6 * Math.sin(lon * 3 * DR) + 1.1 * Math.sin(lon * 7 * DR + 1); };
/* Antarktis: größte Ausdehnung im September (Rand um 58–62° S), kleinste im Februar (Rand nahe der Küste) */
const antEdge = (lon, d) => { const s = Math.cos(2 * Math.PI * (d - 258) / 365); return -lerp(70.5, 59.5, (s + 1) / 2) + 2 * Math.sin(lon * 2 * DR + .5) + 1.2 * Math.sin(lon * 5 * DR); };
/* Schnee auf der Nordhalbkugel: im Januar/Februar bis etwa 40–45° N, im Sommer nur hoch im Norden */
const snowEdge = (lon, d) => { const s = Math.cos(2 * Math.PI * (d - 35) / 365); return lerp(71, 42, cl((s + .25) / 1.25)) + 3 * Math.sin(lon * 2 * DR) + 2 * Math.sin(lon * 5 * DR + 2); };
const cap = (fn, d, north) => { const p = []; for (let lo = 180; lo >= -180; lo -= 4) p.push([north ? lo : -lo, fn(north ? lo : -lo, d)]); return { type: 'Polygon', coordinates: [p] }; };

/* ---------- Wolken (schematisch in den Windgürteln) ---------- */
const CLOUDS = (() => { const r = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); const c = [];
  for (let i = 0; i < 34; i++){ const z = r(); let lat, u;
    if (z < .32){ lat = (r() - .5) * 12; u = -2.5; }                                   // Tropen (Innertropische Konvergenzzone)
    else if (z < .82){ lat = (r() < .55 ? 1 : -1) * (38 + r() * 24); u = 4.5; }         // Westwindzone, mit der Erde nach Osten
    else { lat = (r() < .5 ? 1 : -1) * (12 + r() * 16); u = -3.5; }                     // Passatwolken, nach Westen
    const nb = 2 + Math.floor(r() * 3), sh = [[0, 0, 1]]; for (let k = 1; k <= nb; k++) sh.push([(k % 2 ? -1 : 1) * (.7 + r() * .9) * Math.ceil(k / 2), (r() - .6) * .55, .38 + r() * .45]);
    c.push({ lon: r() * 360 - 180, lat, u, rad: 2.2 + r() * 3.6, op: .5 + r() * .3, ph: r() * 6.28, itcz: z < .32, sh }); }
  return c; })();
const cloudPos = (c, T, d) => [wrap(c.lon + c.u * T), c.itcz ? c.lat + decl(d) * .35 : c.lat + Math.sin(T * .2 + c.ph) * 1.5];

/* ---------- Ereignisse ---------- */
const inSeason = (d, a, b) => a <= b ? d >= a && d <= b : d >= a || d <= b;
const BASINS = [
  { n: 'Hurrikan', ort: 'Nordatlantik', s: [152, 334], lon: [-60, -30], lat: [10, 18], dir: 1 },
  { n: 'Hurrikan', ort: 'Ostpazifik', s: [135, 334], lon: [-118, -98], lat: [10, 15], dir: 1 },
  { n: 'Taifun', ort: 'Nordwestpazifik', s: [150, 345], lon: [132, 158], lat: [8, 18], dir: 1 },
  { n: 'Zyklon', ort: 'Golf von Bengalen', s: [275, 350], lon: [86, 92], lat: [10, 14], dir: 1 },
  { n: 'Zyklon', ort: 'Südindischer Ozean', s: [305, 110], lon: [55, 95], lat: [-18, -10], dir: -1 },
  { n: 'Zyklon', ort: 'vor Australien', s: [320, 105], lon: [115, 165], lat: [-18, -12], dir: -1 }];
const VOLC = [['Ätna', 15.0, 37.75], ['Hekla', -19.7, 64.0], ['Merapi', 110.4, -7.5], ['Popocatépetl', -98.6, 19.0], ['Sakurajima', 130.7, 31.6], ['Villarrica', -71.9, -39.4]];
const LIGHT = [[-62, -3], [20, 0], [28, -5], [105, 0], [115, 2], [-75, 5], [10, 6], [80, 20], [-90, 18], [135, -15]];
function spawn(T, d){
  const busy = W.ev.filter(e => e.k !== 'blitz').length, opts = [];
  const bas = BASINS.filter(b => inSeason(d, b.s[0], b.s[1]));
  if (bas.length && W.ev.filter(e => e.k === 'sturm').length < 2) opts.push(['sturm', 5]);
  if (!W.ev.some(e => e.k === 'blitz')) opts.push(['blitz', 4]);
  if (!W.ev.some(e => e.k === 'polar')) opts.push(['polar', 2.5]);
  if (inSeason(d, 140, 260) && !W.ev.some(e => e.k === 'staub')) opts.push(['staub', 2.5]);
  if (!W.ev.some(e => e.k === 'vulkan')) opts.push(['vulkan', .5]);
  if (busy >= 2 || !opts.length) return;
  let z = rnd() * opts.reduce((s, o) => s + o[1], 0), k = opts[0][0]; for (const o of opts){ if ((z -= o[1]) <= 0){ k = o[0]; break; } }
  if (k === 'sturm'){ const b = bas[Math.floor(rnd() * bas.length)]; W.ev.push({ k, b, t0: T, dur: 16, lon: lerp(b.lon[0], b.lon[1], rnd()), lat: lerp(b.lat[0], b.lat[1], rnd()) }); }
  else if (k === 'blitz'){ const p = LIGHT[Math.floor(rnd() * LIGHT.length)]; W.ev.push({ k, t0: T, dur: 7, lon: p[0] + (rnd() - .5) * 10, lat: p[1] + (rnd() - .5) * 8, fl: [] }); }
  else if (k === 'polar') W.ev.push({ k, t0: T, dur: 14, north: rnd() < .7 });
  else if (k === 'staub') W.ev.push({ k, t0: T, dur: 22, lon: -8, lat: 17 + rnd() * 4 });
  else { const v = VOLC[Math.floor(rnd() * VOLC.length)]; W.ev.push({ k: 'vulkan', name: v[0], t0: T, dur: 16, lon: v[1], lat: v[2] }); }
}
function stepWorld(T){
  if (T < W.lastT - 1 || T - W.lastT > 30){ W.ev = []; W.nextSpawn = T + 1; }   // Zeit gesprungen: neu anfangen
  W.lastT = T; W.ev = W.ev.filter(e => T - e.t0 < e.dur && T >= e.t0);
  if (T >= W.nextSpawn){ spawn(T, dayOf(T)); W.nextSpawn = T + 2.5 + rnd() * 4; }
}
/* Sturmbahn: erst nach Westen und leicht polwärts, später nach Norden bzw. Süden und Osten abbiegend */
const stormPos = (e, T) => { const a = (T - e.t0) / e.dur, s = Math.sign(e.lat), w = Math.min(a, .55), r = Math.max(0, a - .55);
  return [e.lon - 26 * w + 30 * r * r * 2, e.lat + s * (7 * w + 26 * r)]; };
const stormStr = (e, T) => { const a = (T - e.t0) / e.dur; return cl(a / .2) * cl((1 - a) / .25); };

/* ---------- Zeichnen ---------- */
function el(tag, attrs = {}, parent){ const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
let uid = 0;
/* Zeichnet die Erde auf ein Canvas. Es liegt per foreignObject im SVG, gezeichnet wird in viewBox-Einheiten.
   Canvas statt SVG-Pfaden: Die Geometrie muss in jedem Bild neu projiziert werden, und das Zeichnen direkt aufs Bild ist auf dem Handy viel schneller. */
const FONT = () => { try { return getComputedStyle(document.body).fontFamily || 'sans-serif'; } catch (e){ return 'sans-serif'; } };
function makeEarth(svg, box){
  const fo = el('foreignObject', {}, svg);
  const cv = document.createElement('canvas'); cv.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none';
  fo.appendChild(cv); const cx = cv.getContext('2d');
  let B = null, nFit = 0, PXC = 9e6;
  function setBox(b, cap){ B = b; PXC = cap || 9e6; fo.setAttribute('x', fx(b.x)); fo.setAttribute('y', fx(b.y)); fo.setAttribute('width', fx(b.w)); fo.setAttribute('height', fx(b.h)); nFit = 0; }
  setBox(box);
  let U = 1; if (window.visualViewport) visualViewport.addEventListener('resize', () => { nFit = 0; });
  function fit(){
    if (nFit-- <= 0){ nFit = 30; const m = svg.getScreenCTM(), vv = window.visualViewport, z = vv && vv.scale > 1 ? vv.scale : 1;
      /* volle Pixeldichte; beim Hineinzoomen entsprechend feiner, gedeckelt bei rund 9 Mio. Pixeln */
      U = (m ? Math.hypot(m.a, m.b) : 1) * (window.devicePixelRatio || 1) * Math.min(z, 4) || 1; const mx = Math.sqrt(PXC / (B.w * B.h)); if (U > mx) U = mx; }
    const Wp = Math.max(1, Math.round(B.w * U)), Hp = Math.max(1, Math.round(B.h * U));
    if (cv.width !== Wp || cv.height !== Hp){ cv.width = Wp; cv.height = Hp; }
    cx.setTransform(Wp / B.w, 0, 0, Hp / B.h, -B.x * Wp / B.w, -B.y * Hp / B.h); cx.clearRect(B.x, B.y, B.w, B.h); }
  const path = G.geoPath(), circle = G.geoCircle(), cc = (c, r) => circle.center(c).radius(r)();
  const SPU = (() => { const p = new Path2D(); for (let i = 0; i <= 16; i++){ const t = i / 16, a = t * 5.2, rr = .2 + .68 * t; i ? p.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : p.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } return p; })();
  const dot = (x, y, r) => { cx.beginPath(); cx.arc(x, y, r, 0, 2 * Math.PI); cx.fill(); };
  const A = a => { cx.globalAlpha = a; };
  /* proj: d3-Projektion; T: Weltzeit; e: 0 = Globus … 1 = Karte; vis(lon,lat): sichtbar? */
  function draw(proj, T, e, scale, vis, o = {}){
    fit(); path.projection(proj);
    const P = g => { const p = new Path2D(); path.context(p); path(g); return p; };
    const d = dayOf(T), sun = sunPos(T), anti = [wrap(sun[0] + 180), -sun[1]];
    const k = kOf(e), sc = proj.scale(), tr = proj.translate(), xm = Math.sin(Math.min(H2, k * Math.PI)) / k, ym = Math.sin(k * H2) / k;
    const sph = new Path2D();
    for (let i = 0; i <= 180; i++){ const ph = H2 - i / 180 * Math.PI, x = tr[0] + sc * xm * Math.cos(k * ph), y = tr[1] - sc * Math.sin(k * ph) / k; i ? sph.lineTo(x, y) : sph.moveTo(x, y); }
    for (let i = 0; i <= 180; i++){ const ph = -H2 + i / 180 * Math.PI; sph.lineTo(tr[0] - sc * xm * Math.cos(k * ph), tr[1] - sc * Math.sin(k * ph) / k); }
    sph.closePath();
    /* Leuchtsaum */
    if (e < 1){ const r = scale * 1.12, gg = cx.createRadialGradient(tr[0], tr[1], 0, tr[0], tr[1], r);
      gg.addColorStop(0, 'rgba(156,199,240,0)'); gg.addColorStop(.86, 'rgba(156,199,240,0)'); gg.addColorStop(.95, 'rgba(156,199,240,.35)'); gg.addColorStop(1, 'rgba(156,199,240,0)');
      A(1 - e); cx.fillStyle = gg; dot(tr[0], tr[1], r); A(1); }
    cx.save(); cx.clip(sph);
    /* Meer mit Verlauf */
    { const bw = 2 * sc * xm, bh = 2 * sc * ym; cx.save(); cx.translate(tr[0] - bw / 2, tr[1] - bh / 2); cx.scale(bw, bh);
      const og = cx.createRadialGradient(.35, .38, 0, .35, .38, .75); og.addColorStop(0, '#7fb0dd'); og.addColorStop(1, '#4b79ad'); cx.fillStyle = og; cx.fillRect(0, 0, 1, 1); cx.restore(); }
    /* Meereis */
    cx.fillStyle = '#eef3f8'; A(.92); cx.fill(P(cap(arcticEdge, d, true))); cx.fill(P(cap(antEdge, d, false))); A(1);
    /* Land: Klimafarben, Schnee, Klimazonen-Ebene */
    const L = P(LAND), KP = {};
    cx.save(); cx.clip(L);
    [...'ABCDE'].forEach(c => { KP[c] = P(KPOLY[c]); cx.fillStyle = KCOL[c]; cx.fill(KP[c]); });
    cx.fillStyle = '#f4f7fb'; A(.88); cx.fill(P(cap(snowEdge, d, true))); A(1);
    if (o.zones){ A(o.zones); [...'ABCDE'].forEach(c => { cx.fillStyle = KLAY[c]; cx.fill(KP[c]); }); A(1); }
    cx.restore();
    cx.strokeStyle = '#2b3a4f'; cx.lineWidth = .5; cx.lineJoin = 'round'; A(.35); cx.stroke(L); A(1);
    /* Sonnenglanz auf dem Meer */
    const sp = vis(sun[0], sun[1]) && kAt(sun[0], sun[1]) === '.' ? proj(sun) : null;
    if (sp && e < 1){ const r = scale * .16, sg = cx.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], r); sg.addColorStop(0, 'rgba(255,248,224,.75)'); sg.addColorStop(1, 'rgba(255,248,224,0)'); A(1 - e); cx.fillStyle = sg; dot(sp[0], sp[1], r); A(1); }
    /* Saharastaub (unter den Wolken) */
    W.ev.forEach(ev => { if (ev.k !== 'staub') return; const a = (T - ev.t0) / ev.dur, g2 = cl(a / .6), f = cl((1 - a) / .3); cx.fillStyle = '#e2bf7c';
      for (let j = 0; j < 9; j++){ const t = j / 8; if (t > g2) break; const lo = ev.lon - 58 * t, la = ev.lat - 4 * t + Math.sin(t * 5 + T * .2) * 2; if (!vis(lo, la, 4)) continue; A(.45 * f * (1 - t * .5)); cx.fill(P(cc([lo, la], 3 + t * 3))); } A(1); });
    /* Wolken: flache Formen aus Kreisen, am Kugelrand flacher und ausgeblendet */
    const Rpx = scale, kmul = 1 - e, cdim = o.dim ? .45 : 1; cx.fillStyle = '#fff';
    CLOUDS.forEach(c => { const p0 = cloudPos(c, T, d), m = vis.m ? vis.m(p0[0], p0[1]) : 99; if (m < 0) return;
      for (const off of e >= .999 ? [-360, 0, 360] : [0]){
        const p = [p0[0] + off, p0[1]], q = e >= .999 ? [MC[0] + (p[0] - MLON) * DR * sc, proj([0, p[1]])[1]] : proj(p);
        if (!q || q[0] < B.x - 30 || q[0] > B.x + B.w + 30) continue;
        const r = c.rad * sc * DR, dx = q[0] - tr[0], dy = q[1] - tr[1], fg = Math.max(.5, Math.sqrt(Math.max(0, 1 - (Math.hypot(dx, dy) / Rpx) ** 2))),
          f = lerp(fg, 1, e), ang = Math.atan2(dy, dx) * kmul, kk = lerp(1, 1 / Math.max(.45, Math.cos(p0[1] * DR)), e);
        cx.save(); A(c.op * cl(m / 22) * cdim); cx.translate(q[0], q[1]); cx.rotate(ang); cx.scale(f * kk * r, f * r); cx.beginPath();
        c.sh.forEach(([ox, oy, rr]) => { cx.moveTo(ox * .8 + rr * .9, oy); cx.arc(ox * .8, oy, rr * .9, 0, 2 * Math.PI); }); cx.fill(); cx.restore(); } });
    A(1);
    /* Monsun: dichte Wolken über Indien und Südostasien von Juni bis September */
    const mI = cl(Math.cos(2 * Math.PI * (d - 205) / 365) * 2.2 - 1.2);
    if (mI > 0){ A(.62 * mI * cdim); [[75, 18], [80, 22], [86, 21], [90, 24], [95, 19], [100, 16], [78, 13], [84, 16]].forEach(([lo, la], i) => { if (vis(lo, la, 5)) cx.fill(P(cc([lo + Math.sin(T * .3 + i) * 1.5, la], 3.6 + (i % 3)))); }); A(1); }
    /* Wirbelstürme und Vulkane */
    W.ev.forEach(ev => { const a = (T - ev.t0) / ev.dur;
      if (ev.k === 'sturm'){ const p = stormPos(ev, T), s = stormStr(ev, T); if (!vis(p[0], p[1], 4)) return; const q = proj(p), r = Math.max(5.5, scale * 5.5 * DR) * (.6 + .4 * s);
        cx.save(); cx.translate(q[0], q[1]); cx.scale(ev.lat > 0 ? r : -r, r); A(.9 * s); cx.fillStyle = '#fff'; dot(0, 0, 1.05); A(s);
        cx.rotate((T - ev.t0) * 70 * DR * (ev.lat > 0 ? -1 : 1)); cx.strokeStyle = '#9fbbd9'; cx.lineWidth = .2; cx.lineCap = 'round'; cx.stroke(SPU); cx.rotate(Math.PI); cx.stroke(SPU);
        cx.fillStyle = '#4b79ad'; dot(0, 0, .17); cx.restore(); A(1); }
      else if (ev.k === 'vulkan'){ if (!vis(ev.lon, ev.lat, 2)) return; const g2 = cl(a / .4), f = cl((1 - a) / .35), u = Math.abs(ev.lat) > 30 ? 1 : -1; cx.fillStyle = '#8a8f99';
        for (let j = 0; j < 7; j++){ const t = j / 6; if (t > g2) break; A(.6 * f * (1 - t * .55)); cx.fill(P(cc([ev.lon + u * 16 * t, ev.lat + Math.sin(t * 4) * 1.2], 1 + t * 2.6))); }
        const q = proj([ev.lon, ev.lat]); A(f); cx.fillStyle = '#ff8a5c'; dot(q[0], q[1], 1.6); A(1); } });
    /* Nachtseite mit weichem Übergang */
    const N = P(cc(anti, 90)); cx.fillStyle = '#070b18'; A(lerp(.55, o.dim ? .16 : .38, e)); cx.fill(N);
    cx.strokeStyle = '#070b18'; cx.lineJoin = 'round'; A(.05 * lerp(1.1, .8, e)); [20, 15, 11, 8, 5.5, 3].forEach(w => { cx.lineWidth = w; cx.stroke(N); }); A(1);
    /* Nur nachts sichtbar: Polarlicht und Gewitter */
    cx.save(); cx.clip(P(cc(anti, 96)));
    W.ev.forEach(ev => { const a = (T - ev.t0) / ev.dur;
      if (ev.k === 'polar'){ const f = cl(a / .15) * cl((1 - a) / .25), fl = .6 + .4 * Math.sin(T * 7) * Math.sin(T * 3.1), c = ev.north ? [-72.7, 80.7] : [107.3, -80.7];     // geomagnetische Pole (vereinfacht)
        const r1 = P(cc(c, 22)), r2 = P(cc(c, 19.5)), w1 = Math.max(2, scale * .045);
        cx.strokeStyle = '#7df0a8'; A(.25 * f * fl); cx.lineWidth = w1 * 2.6; cx.stroke(r1); A(f * fl); cx.lineWidth = w1; cx.stroke(r1);
        cx.strokeStyle = '#b18cff'; A(.6 * f * fl); cx.lineWidth = Math.max(1, scale * .02); cx.stroke(r2); A(1); }
      else if (ev.k === 'blitz'){ if (!vis(ev.lon, ev.lat, 3)) return; const n = Math.floor((T - ev.t0) * 1.7);
        for (let j = 0; j < 4; j++){ const ph = ((T - ev.t0) * 1.7 + j * .37) % 1; if (ph > .12) continue; const lo = ev.lon + Math.sin(j * 7.1 + n * 3.3) * 4, la = ev.lat + Math.cos(j * 3.7 + n * 1.9) * 3;
          if (!vis(lo, la)) continue; const q = proj([lo, la]), o2 = 1 - ph / .12; cx.fillStyle = '#dfe9ff'; A(.55 * o2); dot(q[0], q[1], Math.max(3, scale * .05)); cx.fillStyle = '#fff'; A(o2); dot(q[0], q[1], 1.1); } A(1); } });
    cx.restore();
    /* Ebenen der Karte (Winde, Strömungen) */
    if (o.layer) o.layer(cx);
    cx.restore();
    /* Rand und Auswahl */
    if (e < 1){ cx.strokeStyle = '#cfe3f7'; cx.lineWidth = 1.2; A(.35 * (1 - e)); cx.stroke(sph); A(1); }
    if (o.sel) o.sel(cx);
  }
  return { draw, setBox, cx };
}

/* Projektion zwischen Globus und Karte: eine Familie, die bei k = 1 orthografisch (Kugel) und bei k → 0 eine Plattkarte ist.
   x = sin(kλ)/k · cos(kφ'), y = sin(kφ)/k  – dazwischen „rollt“ sich die Kugel ab, ohne dass etwas springt. */
let PREC = .35;
const kOf = e => Math.max(1e-3, 1 - e);
const H2 = Math.PI / 2;
/* Punkte, die noch „hinter“ der Kugel liegen (|kλ| > 90°), werden auf den Rand gelegt statt umgeklappt */
const mut = G.geoProjectionMutator(k => (l, p) => { const a = Math.max(-H2, Math.min(H2, k * l)); return [Math.sin(a) / k * Math.cos(k * p), Math.sin(k * p) / k]; });
/* Kein Kreis-Ausschnitt: Rückseite wird auf den Rand gelegt (Fläche null), geschnitten wird an der Datumsgrenze des gedrehten Bildes */
function projAt(e, c, s, lon0, lat0){
  return (e >= .999 ? G.geoEquirectangular() : mut(kOf(e))).scale(s).translate(c).rotate([-lon0, -lat0]).precision(e < .999 && e > .001 ? .7 : PREC); }
const visFor = (e, lon0, lat0) => { if (e >= .999){ const f = () => true; f.m = () => 99; return f; } const k = kOf(e), R = G.geoRotation([-lon0, -lat0]);
  const f = (lon, lat, r = 0) => { const q = R([lon, lat]); return k * Math.abs(q[0]) + (r + 3) * k < 90; };
  f.m = (lon, lat) => { const q = R([lon, lat]); return 90 - k * Math.abs(q[0]) - 3 * k; }; return f; };

/* ---------- Titelbild ---------- */
const HX = 318, HY = 86, HR = 70;
function hero(svg, ctx){
  const red = ctx.red;
  const sg = el('g', {}, svg); let st = ''; for (let i = 0; i < 70; i++){ const x = (i * 97.3) % 400, y = (i * 53.7 + i * i * .7) % 260; st += `<circle cx="${fx(x)}" cy="${fx(y)}" r="${i % 5 ? .6 : 1.1}" fill="#fff" opacity="${fx(.2 + (i % 4) * .1, 2)}"/>`; } sg.innerHTML = st;
  const E = makeEarth(svg, { x: HX - HR * 1.2, y: HY - HR * 1.2, w: HR * 2.4, h: HR * 2.4 });
  let raf, last = 0;
  const frame = t => { const T = wt(t / 1000); stepWorld(T); const lo = lonC(T);
    E.draw(projAt(0, [HX, HY], HR, lo, TILT), T, 0, HR, visFor(0, lo, TILT)); };
  const loop = t => { if (t - last > 30){ last = t; frame(t); } raf = requestAnimationFrame(loop); };
  frame(performance.now()); /* sofort ein Bild zeichnen, damit beim Zurückkehren aus der Karte kein leerer Frame aufblitzt */
  if (!red) raf = requestAnimationFrame(loop);
  return { stop: () => cancelAnimationFrame(raf), state: { HX, HY, HR } };
}

/* ---------- Ansicht: Kugel → Weltkarte ---------- */
const MW = 360, MH = 196, MS = 54.4, MC = [180, 100], MLON = 10;
/* Meeresströmungen (Verlauf schematisch). w = warm, k = kalt */
const CUR = [
  ['Golfstrom', 'w', [[-80, 25], [-79.5, 30], [-75, 35], [-65, 39], [-50, 42]], 'Bringt warmes Wasser aus der Karibik nach Norden. Er transportiert mehr Wasser als alle Flüsse der Welt zusammen.'],
  ['Nordatlantikstrom', 'w', [[-50, 42], [-35, 48], [-20, 53], [-8, 58], [5, 63], [15, 70]], 'Die Verlängerung des Golfstroms. Er ist ein Grund, warum Westeuropa mildere Winter hat als Orte gleicher Breite in Kanada.'],
  ['Kanarenstrom', 'k', [[-12, 41], [-16, 32], [-20, 22], [-25, 15]], 'Kühles Wasser fließt an Westafrika entlang nach Süden und schließt den Kreislauf im Nordatlantik.'],
  ['Nordäquatorialstrom', 'w', [[-20, 14], [-40, 14], [-60, 15], [-75, 18]], 'Vom Passat angetrieben fließt warmes Wasser nach Westen in die Karibik.'],
  ['Labradorstrom', 'k', [[-62, 63], [-56, 55], [-50, 47]], 'Bringt kaltes Wasser und Eisberge aus der Arktis nach Süden bis vor Neufundland.'],
  ['Kuroshio', 'w', [[123, 22], [128, 28], [135, 33], [145, 36], [160, 38]], 'Das Gegenstück zum Golfstrom im Pazifik: warmes Wasser an Japan entlang nach Norden.'],
  ['Oyashio', 'k', [[158, 52], [150, 46], [145, 41]], 'Kaltes, nährstoffreiches Wasser aus dem Norden. Wo es auf den Kuroshio trifft, liegen reiche Fischgründe.'],
  ['Kalifornienstrom', 'k', [[-130, 48], [-125, 40], [-119, 31], [-113, 23]], 'Kaltes Wasser an der Westküste Nordamerikas. Deshalb ist das Meer vor Kalifornien auch im Sommer kühl und es gibt oft Nebel.'],
  ['Humboldtstrom', 'k', [[-76, -45], [-74, -35], [-77, -20], [-82, -5]], 'Kaltes Auftriebswasser vor Chile und Peru: eines der fischreichsten Meere der Welt. An der Küste daneben liegt die Atacama, eine der trockensten Wüsten.'],
  ['Brasilstrom', 'w', [[-35, -10], [-39, -20], [-46, -28], [-54, -37]], 'Warmes Wasser fließt an Südamerika entlang nach Süden.'],
  ['Benguelastrom', 'k', [[17, -35], [13, -26], [10, -16]], 'Kaltes Wasser vor dem südlichen Afrika. Es hält die Küste trocken: Hier liegt die Namib-Wüste.'],
  ['Agulhasstrom', 'w', [[40, -14], [36, -24], [28, -33], [20, -37]], 'Einer der stärksten Ströme der Südhalbkugel: warmes Wasser aus dem Indischen Ozean an Südafrika entlang.'],
  ['Ostaustralstrom', 'w', [[154, -18], [155, -27], [152, -36]], 'Warmes Wasser an der Ostküste Australiens nach Süden, vorbei am Great Barrier Reef.'],
  ['Antarktischer Zirkumpolarstrom', 'k', Array.from({ length: 37 }, (_, i) => [-180 + i * 10, -57 + 3 * Math.sin(i * .9)]), 'Der einzige Strom, der einmal ganz um die Erde fließt, und der wasserreichste der Welt. Er trennt die Antarktis vom wärmeren Wasser im Norden.']];
/* Windgürtel (schematisch): u = nach Osten, v = nach Norden, in Grad pro Sekunde */
const itcz = d => 6 * Math.sin(2 * Math.PI * (d - 110) / 365);
const wind = (lat, d) => { const z = itcz(d), a = Math.abs(lat), n = lat >= z;
  if (a < 30 || (lat > z - 3 && lat < z + 3)) return [-5, n ? -1.5 : 1.5];
  if (a < 60) return [7, lat > 0 ? 1.2 : -1.2];
  return [-4, lat > 0 ? -1 : 1]; };

const INFO = {
  sturm: e => [`${e.b.n} · ${e.b.ort}`, `Ein tropischer Wirbelsturm. Er entsteht nur über Meer, das mindestens etwa 26 °C warm ist, und nicht direkt am Äquator, weil dort die Erddrehung keinen Wirbel antreibt. Auf der ${e.lat > 0 ? 'Nordhalbkugel dreht er sich gegen den Uhrzeigersinn' : 'Südhalbkugel dreht er sich im Uhrzeigersinn'}. Hurrikan, Taifun und Zyklon sind dasselbe – nur in verschiedenen Meeren.`],
  blitz: () => ['Gewitter', 'Weltweit blitzt es im Schnitt rund 45-mal pro Sekunde, die meisten Gewitter gibt es über Land in den Tropen. Gewitter bringen Wärme aus Bodennähe nach oben in die Atmosphäre.'],
  polar: e => [`Polarlicht · ${e.north ? 'Nordlicht' : 'Südlicht'}`, 'Geladene Teilchen von der Sonne werden vom Magnetfeld der Erde zu den Polen gelenkt und bringen die Luft in rund 100 bis 300 km Höhe zum Leuchten. Grün leuchtet Sauerstoff. Man sieht es in einem Ring um die magnetischen Pole – und nur nachts.'],
  staub: () => ['Saharastaub', 'Jedes Jahr weht der Wind viele Millionen Tonnen Staub aus der Sahara über den Atlantik. Ein Teil davon landet im Amazonas-Regenwald und bringt Nährstoffe wie Phosphor mit, die dort im Boden fehlen.'],
  vulkan: e => [`Vulkanausbruch · ${e.name}`, 'Asche und Gase steigen auf und ziehen mit dem Wind davon. Sehr große Ausbrüche können das Klima abkühlen: Nach dem Pinatubo 1991 war es weltweit für etwa ein bis zwei Jahre rund ein halbes Grad kühler.'],
  monsun: () => ['Monsun', 'Im Sommer erwärmt sich das Land in Süd- und Südostasien stärker als das Meer. Feuchte Meeresluft strömt landeinwärts und regnet sich ab. Indien bekommt von Juni bis September rund drei Viertel seines Jahresniederschlags.'],
  eisN: () => ['Meereis der Arktis', 'Gefrorenes Meerwasser, meist nur wenige Meter dick. Es wächst im Winter auf rund 14 bis 15 Millionen km² und schrumpft bis September auf etwa 4 bis 5 Millionen km². Der Rand ist hier vereinfacht gezeichnet.'],
  eisS: () => ['Meereis um die Antarktis', 'Am größten im September mit rund 18 Millionen km², am kleinsten im Februar mit nur noch etwa 2 bis 3 Millionen km². Der Rand ist hier vereinfacht gezeichnet.'],
  schnee: () => ['Schneedecke', 'Im Winter liegt auf der Nordhalbkugel auf rund 45 bis 50 Millionen km² Land Schnee – fast ein Drittel der Landfläche der Erde. Frischer Schnee wirft bis zu rund 90 % des Sonnenlichts zurück und kühlt so. Der Rand ist hier vereinfacht gezeichnet.'],
  nacht: () => ['Nachtseite', 'Die Grenze zwischen Tag und Nacht wandert mit der Erddrehung. Im Nordsommer reicht das Licht über den Nordpol hinweg, im Winter liegt die Arktis im Dunkeln: Polartag und Polarnacht.'],
  meer: () => ['Ozean', 'Bedeckt rund 71 % der Erde und speichert über 90 % der zusätzlichen Wärme, die der Klimawandel ins System bringt.'],
  K: c => [KNAME[c], ({ A: 'Warm das ganze Jahr, jeder Monat im Mittel über 18 °C. Beispiele: Amazonas, Kongo, Indonesien.', B: 'Es verdunstet mehr Wasser, als vom Himmel fällt: Wüsten und Steppen. Beispiele: Sahara, Arabien, Innerаustralien.', C: 'Milde Winter, warme bis heiße Sommer. Beispiele: Deutschland, Mittelmeer, Südosten der USA.', D: 'Kalte Winter mit Frost, warme Sommer. Beispiele: Sibirien, Kanada, Osteuropa.', E: 'Selbst der wärmste Monat bleibt im Mittel unter 10 °C. Beispiele: Antarktis, Grönland, arktische Tundra, Hochgebirge.' })[c] + ' Daten: Kottek et al. 2006 / Rubel et al. 2017.'],
  wind: (n) => [n, ({ 'Passat': 'Gleichmäßige Winde zwischen etwa 30° Breite und den Tropen. Sie wehen zum Äquator hin und werden durch die Erddrehung nach Westen abgelenkt. Früher trugen sie die Segelschiffe über den Atlantik.', 'Westwinde': 'Zwischen etwa 30° und 60° Breite weht der Wind meist von Westen. Darum ziehen bei uns Wetter und Tiefdruckgebiete meist vom Atlantik heran.', 'Polare Ostwinde': 'Kalte, eher schwache Winde in Polnähe, die von Osten wehen.', 'ITCZ': 'Die Innertropische Konvergenzzone: Hier treffen die Passate beider Halbkugeln zusammen, die Luft steigt auf, es bilden sich hohe Gewitterwolken. Sie wandert mit dem Sonnenstand nach Norden und Süden.' })[n]] };

function view(el0, ctx){
  const red = ctx.red, geo = ctx.geo;
  el0.innerHTML = `<div style="position:relative;margin:6px -18px 0;padding:0 18px;overflow-x:clip"><svg viewBox="0 0 ${MW} ${MH}" style="width:100%;max-width:560px;display:block;margin:0 auto;overflow:visible;touch-action:manipulation" role="img" aria-label="Die Erde als Weltkarte"></svg></div>
  <div class="kfade"><div style="display:flex;justify-content:space-between;align-items:center;margin:4px 0 8px"><div><b data-k="mon" style="font-size:18px"></b><div class="small mute">Ein Jahr dauert hier eine Minute</div></div><button class="btn" data-k="pause" style="flex:none">❚❚ Anhalten</button></div>
  <div class="seg" data-k="lay">${[['zonen', 'Klimazonen'], ['wind', 'Winde'], ['strom', 'Strömungen'], ['zeit', 'Klimawandel']].map(([k, t]) => `<button data-l="${k}">${t}</button>`).join('')}</div>
  <div data-k="leg" class="small" style="margin:4px 0 0"></div>
  <div class="card" data-k="info" style="margin-top:12px;padding:14px"></div>
  <div data-k="zeit" style="display:none"></div>
  <p class="note" style="margin-top:12px">Küsten: Natural Earth. Klimazonen: Köppen-Geiger 1986–2010 (Kottek et al. 2006, Rubel et al. 2017). Wolken, Stürme, Winde und Strömungen sind schematisch eingezeichnet, Stürme vergrößert und alles stark beschleunigt. Meereis- und Schneerand vereinfacht. Zeitreihen: NASA GISTEMP v4, NOAA/Scripps Mauna Loa, NSIDC Sea Ice Index v4.</p></div>`;
  const svg = el0.querySelector('svg'), q = k => el0.querySelector(`[data-k="${k}"]`), fade = el0.querySelector('.kfade');
  const MBOX = { x: 0, y: 0, w: MW, h: MH };
  const E = makeEarth(svg, MBOX);
  let lay = null, sel = null, raf, busy = false, parts = [];
  /* Wind-Teilchen */
  const newP = (p, T) => { p.lon = rnd() * 400 - 200; p.lat = Math.asin(rnd() * 2 - 1) / DR * .98; p.age = 0; p.life = 4 + rnd() * 4; p.tr = []; return p; };
  const PT = Array.from({ length: 150 }, () => { const p = newP({}); p.age = rnd() * p.life; return p; });
  let lastT = null;
  const mapP = () => projAt(1, MC, MS, MLON, 0);
  function drawLayer(cx, proj, T){
    if (!lay || lay === 'zonen' || lay === 'zeit') return;
    const P = G.geoPath(proj, cx);
    if (lay === 'strom'){ cx.lineWidth = 2.2; cx.lineCap = 'round'; cx.setLineDash([5, 4]); cx.lineDashOffset = (-(T * 9)) % 9;
      CUR.forEach(([n, w, pts], i) => { cx.strokeStyle = w === 'w' ? '#ff9c7a' : '#7fc3ff'; cx.globalAlpha = !sel || sel.k === 'strom' && sel.i === i ? 1 : .3; cx.beginPath(); P({ type: 'LineString', coordinates: pts }); cx.stroke(); });
      cx.setLineDash([]); cx.globalAlpha = 1; return; }
    if (lay === 'wind'){ const d = dayOf(T), dt = lastT == null ? 0 : Math.min(.05, Math.max(0, T - lastT)); lastT = T; const sc = proj.scale(), Bk = [[], [], [], []];
      PT.forEach(p => { const w = wind(p.lat, d); p.lon += w[0] * dt * 2 / Math.max(.3, Math.cos(p.lat * DR)); p.lat += w[1] * dt * 2; p.age += dt;
        if (p.age > p.life || Math.abs(p.lat) > 85 || p.lon > 215 || p.lon < -215){ newP(p); return; }
        p.tr.push([p.lon, p.lat]); if (p.tr.length > 26) p.tr.shift(); if (p.tr.length < 3) return;
        const a = Math.min(1, p.age / .8) * Math.min(1, (p.life - p.age) / .8); Bk[Math.min(3, Math.floor(a * 4))].push(p); });
      cx.strokeStyle = '#fff'; cx.lineWidth = 1.5; cx.lineCap = 'round'; cx.lineJoin = 'round';
      Bk.forEach((list, i) => { if (!list.length) return; cx.globalAlpha = [.25, .45, .65, .85][i]; cx.beginPath();
        list.forEach(p => p.tr.forEach((t, j) => { const x = MC[0] + (t[0] - MLON) * DR * sc, y = MC[1] - t[1] * DR * sc; j ? cx.lineTo(x, y) : cx.moveTo(x, y); })); cx.stroke(); });
      const z = itcz(d), y1 = MC[1] - z * DR * sc, x0 = MC[0] - MS * Math.PI, x1 = MC[0] + MS * Math.PI;
      cx.globalAlpha = .8; cx.strokeStyle = '#f3c96b'; cx.lineWidth = 1; cx.setLineDash([3, 3]); cx.beginPath(); cx.moveTo(x0, y1); cx.lineTo(x1, y1); cx.stroke(); cx.setLineDash([]);
      cx.font = `8px ${FONT()}`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      const lab = (t, y, right, col = '#e9eef7') => { const w = cx.measureText(t).width + 10, x = right ? x1 - 4 - w : x0 + 4;
        cx.globalAlpha = .72; cx.fillStyle = '#1c2029'; cx.beginPath(); cx.roundRect ? cx.roundRect(x, y - 6, w, 12, 6) : cx.rect(x, y - 6, w, 12); cx.fill();
        cx.globalAlpha = 1; cx.fillStyle = col; cx.fillText(t, x + w / 2, y + .5); };
      lab('ITCZ', y1 - 9, true, '#f3c96b');
      [['Polare Ostwinde', 70], ['Westwinde', 45], ['Passat', 17], ['Passat', -17], ['Westwinde', -45]].forEach(([t, la]) => lab(t, MC[1] - la * DR * sc));
      cx.globalAlpha = 1; }
  }
  /* Auswahl hervorheben */
  function drawSel(cx, proj, T){
    if (!sel) return;
    let p = null, r = 10;
    if (sel.k === 'sturm'){ const ev = W.ev.find(x => x === sel.ev); if (!ev){ sel = null; info(); return; } p = proj(stormPos(ev, T)); r = 12; }
    else if (sel.k === 'vulkan' || sel.k === 'blitz'){ const ev = W.ev.find(x => x === sel.ev); if (!ev){ sel = null; info(); return; } p = proj([ev.lon, ev.lat]); r = 9; }
    else if (sel.k === 'staub'){ const ev = W.ev.find(x => x === sel.ev); if (!ev){ sel = null; info(); return; } p = proj([ev.lon - 25, ev.lat - 2]); r = 26; }
    else if (sel.ll) p = proj(sel.ll);
    if (!p) return; cx.globalAlpha = 1; cx.lineJoin = 'round'; cx.beginPath(); cx.arc(p[0], p[1], r, 0, 2 * Math.PI); cx.strokeStyle = 'rgba(12,18,32,.75)'; cx.lineWidth = 4.2; cx.stroke(); cx.strokeStyle = '#ff8a8a'; cx.lineWidth = 2.2; cx.stroke();
  }
  const info = () => { const box = q('info'); if (!sel){ box.innerHTML = `<p class="small mute" style="margin:0;text-align:center">Tippe auf etwas auf der Karte: einen Sturm, das Eis, die Nachtseite, ein Land – oder schalte oben eine Ebene ein.</p>`; return; }
    box.innerHTML = `<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><h3 style="margin:0">${sel.t[0]}</h3><button class="lnk" data-k="desel">Schließen</button></div><p style="margin:6px 0 0">${sel.t[1]}</p>`;
    q('desel').onclick = () => { sel = null; info(); }; };
  /* Antippen: Ort auf der Karte bestimmen */
  svg.addEventListener('click', ev => { if (busy) return; const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const m = pt.matrixTransform(svg.getScreenCTM().inverse());
    const proj = mapP(), ll = proj.invert([m.x, m.y]); const T = wt(); const near = (a, b) => G.geoDistance(a, b) / DR;
    if (!ll || m.y < MC[1] - MS * Math.PI / 2 || m.y > MC[1] + MS * Math.PI / 2){ sel = null; info(); return; }
    let hit = null;
    const evs = W.ev.map(e => { let p = e.k === 'sturm' ? stormPos(e, T) : e.k === 'staub' ? [e.lon - 25, e.lat - 2] : [e.lon, e.lat]; const lim = e.k === 'staub' ? 26 : e.k === 'sturm' ? 9 : 7; return e.k === 'polar' ? null : { e, d: near(ll, p), lim }; }).filter(x => x && x.d < x.lim).sort((a, b) => a.d - b.d);
    if (lay === 'strom'){ let best = null; CUR.forEach((c, i) => c[2].forEach(p => { const d = near(ll, p); if (d < 6 && (!best || d < best.d)) best = { i, d }; })); if (best) hit = { k: 'strom', i: best.i, ll: null, t: [CUR[best.i][0] + (CUR[best.i][1] === 'w' ? ' · warm' : ' · kalt'), CUR[best.i][3]] }; }
    if (!hit && evs.length){ const e = evs[0].e; hit = { k: e.k, ev: e, t: INFO[e.k](e) }; }
    if (!hit){ const d = dayOf(T), sun = sunPos(T), isNight = near(ll, sun) > 90; const pol = W.ev.find(e => e.k === 'polar');
      const mI = cl(Math.cos(2 * Math.PI * (d - 205) / 365) * 2.2 - 1.2);
      if (pol && isNight && Math.abs(near(ll, pol.north ? [-72.7, 80.7] : [107.3, -80.7]) - 21) < 6) hit = { k: 'polar', ll, t: INFO.polar(pol) };
      else if (mI > 0 && ll[0] > 70 && ll[0] < 104 && ll[1] > 9 && ll[1] < 28) hit = { k: 'monsun', ll, t: INFO.monsun() };
      else if (lay === 'wind'){ const z = itcz(d); const n = Math.abs(ll[1] - z) < 4 ? 'ITCZ' : Math.abs(ll[1]) < 30 ? 'Passat' : Math.abs(ll[1]) < 60 ? 'Westwinde' : 'Polare Ostwinde'; hit = { k: 'wind', ll, t: INFO.wind(n) }; }
      else { const k = kAt(ll[0], ll[1]);
        if (k === '.' && ll[1] > arcticEdge(ll[0], d)) hit = { k: 'eis', ll, t: INFO.eisN() };
        else if (k === '.' && ll[1] < antEdge(ll[0], d)) hit = { k: 'eis', ll, t: INFO.eisS() };
        else if (k !== '.' && lay === 'zonen') hit = { k: 'zone', ll, t: INFO.K(k) };
        else if (k !== '.' && k !== 'E' && ll[1] > snowEdge(ll[0], d)) hit = { k: 'schnee', ll, t: INFO.schnee() };
        else if (isNight) hit = { k: 'nacht', ll, t: INFO.nacht() };
        else if (k !== '.') hit = { k: 'zone', ll, t: INFO.K(k) };
        else hit = { k: 'meer', ll, t: INFO.meer() }; } }
    const same = sel && hit && sel.k === hit.k && (sel.ev ? sel.ev === hit.ev : sel.k === 'strom' ? sel.i === hit.i : near(sel.ll || [0, 0], hit.ll || [0, 0]) < 8);
    sel = same ? null : hit; info(); });
  const LEG = { zonen: [...'ABCDE'].map(c => `<span style="white-space:nowrap;margin-right:10px"><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${KLAY[c]};margin-right:5px;vertical-align:-1px"></i>${KNAME[c]}</span>`).join(''),
    wind: 'Striche: Windrichtung (schematisch) · gelb gestrichelt: ITCZ, sie wandert mit dem Sonnenstand',
    strom: '<span style="color:#ff9c7a">● warm</span> &nbsp; <span style="color:#7fc3ff">● kalt</span> &nbsp; Verlauf schematisch – antippen für Details', zeit: 'Gemessene Veränderungen seit 1880: Temperatur, CO₂ und Arktis-Meereis' };
  el0.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { lay = lay === b.dataset.l ? null : b.dataset.l; sel = null; info(); el0.querySelectorAll('[data-l]').forEach(x => x.classList.toggle('on', x.dataset.l === lay)); q('leg').innerHTML = lay ? LEG[lay] : ''; q('zeit').style.display = lay === 'zeit' ? '' : 'none'; if (lay === 'zeit') zeit(); });
  q('pause').onclick = () => { if (W.paused == null){ W.paused = now(); q('pause').textContent = '▶ Weiter'; } else { W.off += now() - W.paused; W.paused = null; q('pause').textContent = '❚❚ Anhalten'; } };
  if (W.paused != null) q('pause').textContent = '▶ Weiter';
  /* Seit 1880: drei Zeitreihen */
  function zeit(){ const box = q('zeit'); if (box.innerHTML) return;
    const chart = (title, y0, arr, col, lo, hi, fmtv, x0 = 1880) => { const w = 340, h = 64, X = y => 26 + (y - 1880) / (2025 - 1880) * (w - 34), Y = v => 8 + (1 - (v - lo) / (hi - lo)) * (h - 18);
      const pts = arr.map((v, i) => `${fx(X(y0 + i))},${fx(Y(v))}`).join(' '), last = arr[arr.length - 1];
      return `<div style="margin-top:10px"><div class="small" style="display:flex;justify-content:space-between"><b>${title}</b><span style="color:${col}">${y0 + arr.length - 1}: ${fmtv(last)}</span></div><svg viewBox="0 0 ${w} ${h}" style="width:100%;display:block"><line x1="26" x2="${w - 8}" y1="${h - 10}" y2="${h - 10}" stroke="#fff" stroke-opacity=".12"/>${[1880, 1920, 1960, 2000].map(y => `<text x="${fx(X(y))}" y="${h - 1}" fill="#7d8596" font-size="8" text-anchor="middle">${y}</text>`).join('')}<text x="22" y="${fx(Y(hi) + 3)}" fill="#7d8596" font-size="8" text-anchor="end">${fmtv(hi)}</text><text x="22" y="${fx(Y(lo) + 3)}" fill="#7d8596" font-size="8" text-anchor="end">${fmtv(lo)}</text><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="1.6"/></svg></div>`; };
    box.innerHTML = chart('Temperatur gegenüber 1951–1980', T0Y, TEMP, '#ff9c7a', -.6, 1.4, v => (v > 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + ' °C') + chart('CO₂ in der Luft (Mauna Loa, ab 1959)', C0Y, CO2, '#f3c96b', 300, 440, v => Math.round(v) + ' ppm') + chart('Meereis Arktis im September (ab 1979)', I0Y, ICE, '#7fc3ff', 3, 8, v => v.toFixed(1).replace('.', ',') + ' Mio. km²'); }
  /* Übergang */
  let H0 = null; const H = ctx.hero || { HX, HY, HR };
  function frame(e, T, lonFrom){
    stepWorld(T); let c = MC, s = MS, lo = MLON, la = 0;
    if (e < 1 && H0){ const gc = [H0.bx + H.HX * H0.m, H0.by + H.HY * H0.m], gr = H.HR * H0.m; c = [lerp(gc[0], MC[0], e), lerp(gc[1], MC[1], e)]; s = lerp(gr, MS, e); lo = lerp(lonFrom, lonFrom + wrap(MLON - lonFrom), e); la = lerp(TILT, 0, e); }
    const proj = projAt(e, c, s, lo, la);
    E.draw(proj, T, e, s, visFor(e, lo, la), { zones: lay === 'zonen' && e >= 1 ? 1 : 0, dim: !!lay && lay !== 'zeit',
      layer: e >= 1 ? cx => drawLayer(cx, proj, T) : null, sel: e >= 1 ? cx => drawSel(cx, proj, T) : null });
    q('mon').textContent = MON[Math.min(11, Math.floor(dayOf(T) / 365 * 12))];
  }
  const fadeUI = (on, ms) => { fade.style.transition = `opacity ${ms}ms ease`; fade.style.opacity = on ? 1 : 0; ctx.fadeHeader(on, ms); };
  const D = 1700 * (window.__klimaSlow || 1);
  /* Während des Übergangs muss das Canvas Start-Kugel und Karte umfassen */
  const transBox = () => { if (!H0) return MBOX; const gx = H0.bx + H.HX * H0.m, gy = H0.by + H.HY * H0.m, gr = H.HR * H0.m * 1.15;
    const x0 = Math.min(MBOX.x, gx - gr), y0 = Math.min(MBOX.y, gy - gr), x1 = Math.max(MBOX.x + MBOX.w, gx + gr), y1 = Math.max(MBOX.y + MBOX.h, gy + gr); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };
  function run(dir, done){ busy = true; const tA = performance.now(); E.setBox(transBox(), 3.2e6); /* während der Bewegung gröber rechnen, danach wieder volle Schärfe */
    const fin = done; done = () => { if (dir > 0) E.setBox(MBOX); fin && fin(); };
    const f = t => { const mm = Math.min(1, (t - tA) / D), e = dir > 0 ? ease(mm) : 1 - ease(mm), T = wt(); frame(e, T, lonC(T));
      if (mm < 1) raf = requestAnimationFrame(f); else { busy = false; done && done(); } };
    f(tA); raf = requestAnimationFrame(f); }
  let last = 0;
  const loop = t => { if (!busy && t - last > 33){ last = t; frame(1, wt()); } raf = requestAnimationFrame(loop); };
  info();
  if (!red && geo){ H0 = ctx.heroMap(svg); fadeUI(false, 0); run(1, () => { fadeUI(true, 500); raf = requestAnimationFrame(loop); }); }
  else { frame(1, wt()); if (!red) raf = requestAnimationFrame(loop); }
  ctx.onBack = done => { cancelAnimationFrame(raf); sel = null; lay = null; fadeUI(false, 250);
    if (W.paused != null){ W.off += now() - W.paused; W.paused = null; }
    setTimeout(() => { H0 = ctx.heroMap(svg, ctx.backGeo()); run(-1, done); }, 260); };
  return () => { cancelAnimationFrame(raf); };
}

App.titelbild('klima', { title: 'Die Erde – Wetter und Klima', hero, view });
}
