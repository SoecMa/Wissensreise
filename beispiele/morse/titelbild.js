/* Kurs „Morsen lernen“ – Titelbild: Leuchtturm bei Nacht, der echte Morsezeichen blinkt.
   Beim Antippen wird das Licht der Laterne zur Wurzel des Morse-Baums (links Punkt, rechts Strich).
   SVG, weniger als 100 bewegte Objekte. Gemeinsame Uhr ctx.t0; seltene Ereignisse aus fester Zufallsfolge (nahtlos beim Zurückkehren). */
{
const M = App.morse;
const NS = 'http://www.w3.org/2000/svg';
const fx = (v, d = 1) => (+v).toFixed(d);
const cl = v => v < 0 ? 0 : v > 1 ? 1 : v;
const sm = v => { v = cl(v); return v * v * (3 - 2 * v); };
const lerp = (a, b, k) => a + (b - a) * k;
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const C = { sun: '#f3c96b', lamp: '#fbe7a6', blue: '#8fb7e6', coral: '#e8937a', ice: '#eef2f6', mint: '#94d6bf', txt: '#eceef3', mute: '#a4abba', mark: '#ff8a8a', panel: '#232834' };

/* ---------- feste Zufallsfolge ---------- */
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ---------- Lichtsignale (Lichtmorsen etwa 8 WpM) ---------- */
const LW = 8;
const LTOWER = M.timeline('MORSE', { wpm: LW, eff: LW }), LSHIP = M.timeline('R', { wpm: LW, eff: LW });
const SHIP_AT = LTOWER.dur + 2.2, LOOP = SHIP_AT + LSHIP.dur + 3.2;
const glowAt = (tl, t) => { let b = 0; for (const e of tl.ev) { if (t < e.t - .05) break; if (t <= e.t + e.d + .05) { b = Math.max(b, sm((t - e.t + .04) / .08) * sm((e.t + e.d - t + .04) / .08)); } } return b; };
const towerB = T => glowAt(LTOWER, ((T % LOOP) + LOOP) % LOOP);
const shipB = T => glowAt(LSHIP, ((T % LOOP) + LOOP) % LOOP - SHIP_AT);
/* SOS als ein Zeichen ohne Buchstabenpausen, zweimal mit Wortpause */
const SOSEV = (() => { const ev = []; let t = 0; const u = M.unit(LW); '...---...'.split('').forEach((e, j) => { if (j) t += u; const d = (e === '-' ? 3 : 1) * u; ev.push({ t, d }); t += d; }); const one = t; ev.slice().forEach(x => ev.push({ t: x.t + one + 7 * u, d: x.d })); return { ev, dur: 2 * one + 7 * u }; })();
const LCQ = M.timeline('CQ', { wpm: 12, eff: 12 });

/* ---------- seltene Ereignisse: alle 20–45 s, nie zwei gleichzeitig ---------- */
const EVS = (() => { const r = rng(1844), out = []; let t = 14, last = '', bag = []; const kinds = ['flasche', 'funk', 'stern'];
  while (t < 7200) { if (!bag.length) { bag = kinds.slice().sort(() => r() - .5); if (bag[0] === last) bag.push(bag.shift()); } const k = bag.shift(); last = k;
    const dur = k === 'flasche' ? 17 : k === 'funk' ? LCQ.dur + 3.2 : 1.6; out.push({ k, t0: t, dur, y: r(), s: r() }); t += Math.max(dur + 6, 20 + r() * 25); }
  return out; })();
const evAt = T => { for (const e of EVS) { if (e.t0 > T) return null; if (T < e.t0 + e.dur) return e; } return null; };

/* ---------- Szene (Koordinaten 400 × 260) ---------- */
const HZ = 150; /* Horizont */
const STARS = (() => { const r = rng(7), s = []; for (let i = 0; i < 46; i++) { const x = r() * 400, y = 4 + r() * 118; if (x > 280 && x < 332 && y > 50) continue; s.push([x, y, .5 + r() * .9, r() * 6.3, r() < .3]); } return s; })();
const CLOUDS = [[40, 30, 1, 2.2], [210, 58, .8, 3.1], [330, 22, .65, 2.6], [120, 88, .7, 3.6]];
const cloudPath = (w, h) => `M${-w / 2} 0 Q${-w / 2} ${-h * .55} ${-w * .25} ${-h * .55} Q${-w * .18} ${-h * 1.15} ${w * .06} ${-h * .9} Q${w * .25} ${-h * 1.25} ${w * .36} ${-h * .55} Q${w / 2} ${-h * .55} ${w / 2} 0 Z`;
const WAVES = [[157, 1.1, .3, 3], [166, 1.4, .26, 3.8], [177, 1.8, .24, 4.6], [190, 2.2, .22, 5.4], [205, 2.6, .2, 6.2], [222, 3, .18, 7], [242, 3.4, .16, 7.8]];
const waveD = (y, a, L) => { let d = `M-60 ${y}`; for (let x = -60; x < 460; x += L) d += ` q${L / 4} ${-a} ${L / 2} 0 t${L / 2} 0`; return d; };
/* Leuchtturm: Turm verjüngt sich von y 196 (Halbbreite 15) bis y 100 (Halbbreite 10), Mitte x 306 */
const TX = 306, LAMP = [306, 86];
const tw = y => 10 + 5 * (y - 100) / 96;
const band = (y1, y2) => `M${fx(TX - tw(y1))} ${y1} L${fx(TX + tw(y1))} ${y1} L${fx(TX + tw(y2))} ${y2} L${fx(TX - tw(y2))} ${y2} Z`;
const CLIFF = 'M258 262 C262 236 270 214 284 204 C296 197 318 195 344 193 C370 191 392 192 412 190 L412 262 Z';
const CLIFF2 = 'M270 262 C278 240 292 226 310 222 C334 218 360 222 412 214 L412 262 Z';

function scene(g, id) {
  g.innerHTML = `<defs>
    <linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151b2b"/><stop offset=".75" stop-color="#232d45"/><stop offset="1" stop-color="#2f3b57"/></linearGradient>
    <linearGradient id="${id}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22324a"/><stop offset="1" stop-color="#151f30"/></linearGradient>
    <radialGradient id="${id}glow"><stop offset="0" stop-color="#fff4cf" stop-opacity="1"/><stop offset=".25" stop-color="${C.lamp}" stop-opacity=".55"/><stop offset="1" stop-color="${C.lamp}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}beam" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${C.lamp}" stop-opacity=".5"/><stop offset="1" stop-color="${C.lamp}" stop-opacity="0"/></linearGradient>
    <linearGradient id="${id}star" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>
  </defs>
  <g data-r="bg"><rect x="-200" y="-200" width="800" height="${HZ + 200}" fill="url(#${id}sky)"/>
    <g data-r="stars">${STARS.map((s, i) => `<circle data-s="${i}" cx="${fx(s[0])}" cy="${fx(s[1])}" r="${fx(s[2] * .8, 2)}" fill="#eef2f6" opacity=".7"/>`).join('')}</g>
    <circle cx="194" cy="36" r="24" fill="url(#${id}glow)" opacity=".16"/><path d="M194 24 A12 12 0 1 1 194 48 A6 12 0 1 0 194 24 Z" fill="#f4efe0"/>
    <g data-r="sstar"></g>
    <g data-r="clouds">${CLOUDS.map((c, i) => `<path data-c="${i}" d="${cloudPath(70 * c[2], 22 * c[2])}" fill="#3a4662" opacity=".62"/>`).join('')}</g>
    <path d="M-60 ${HZ} L-60 ${HZ - 8} C-20 ${HZ - 12} 6 ${HZ - 16} 30 ${HZ - 15} C54 ${HZ - 14} 80 ${HZ - 6} 104 ${HZ} Z" fill="#26304a"/>
    <g data-r="mast" transform="translate(32 ${HZ - 15})"><path d="M-4 0 L0 -34 L4 0 M-3 -8 L3 -8 M-2.2 -17 L2.2 -17 M-1.4 -26 L1.4 -26 M-3 -8 L2.2 -17 M-2.2 -17 L1.4 -26" stroke="#56627e" stroke-width="1" fill="none"/><circle data-r="mlight" cy="-35" r="1.6" fill="#ff8a8a"/></g>
    <g data-r="radio"></g>
    <rect x="-200" y="${HZ}" width="800" height="200" fill="url(#${id}sea)"/>
    <g data-r="moonref">${[0, 1, 2, 3, 4, 5].map(i => `<rect data-m="${i}" x="190" y="${HZ + 4 + i * 9 + i * i * 1.2}" width="12" height="1.8" rx=".9" fill="#fff2cc" opacity=".3"/>`).join('')}</g>
    <g data-r="ship"><path d="M-14 -1 L14 -1 Q13 3 10 4.5 L-10 4.5 Q-13 3 -14 -1 Z" fill="#5a6886"/><rect x="2" y="-6.5" width="8" height="5.5" rx="1.5" fill="#55637f"/><rect x="3.5" y="-4.8" width="5" height="1.4" rx=".4" fill="${C.sun}" opacity=".6"/><path d="M-6 -1 L-6 -14" stroke="#55637f" stroke-width="1.2" stroke-linecap="round"/><circle data-r="slamp" cx="-6" cy="-15" r="1.4" fill="#566180"/><circle data-r="sglow" cx="-6" cy="-15" r="7" fill="url(#${id}glow)" opacity="0"/><rect data-r="sref" x="-7.5" y="7" width="3" height="10" rx="1.5" fill="${C.lamp}" opacity="0"/></g>
    <g data-r="waves">${WAVES.map((w, i) => `<path data-w="${i}" d="${waveD(w[0], w[1], 40)}" fill="none" stroke="${C.blue}" stroke-width="1.1" stroke-linecap="round" opacity="${w[2]}"/>`).join('')}</g>
    <g data-r="bottle"></g>
    <path d="${CLIFF}" fill="#3b4459"/><path d="${CLIFF2}" fill="#323a4d"/>
    <g transform="translate(336 194)"><rect x="-12" y="-13" width="22" height="13" rx="1.5" fill="#d8d2c6"/><path d="M-14 -13 L-1 -22 L12 -13 Z" fill="#b5544a"/><rect data-r="win" x="-7" y="-9" width="5" height="5" rx="1" fill="${C.sun}" opacity=".85"/></g>
    <g data-r="tower">${[0, 1, 2, 3, 4].map(i => { const y1 = 100 + i * 19.2, y2 = y1 + 19.2; return `<path d="${band(y1, y2)}" fill="${i % 2 ? C.coral : C.ice}"/>`; }).join('')}
      <rect x="${TX - 2.5}" y="150" width="5" height="8" rx="1.5" fill="#56627e"/><rect x="${TX - 3}" y="181" width="6" height="15" rx="3" fill="#56627e"/>
      <rect x="${TX - 15}" y="96" width="30" height="4" rx="1.2" fill="#4a5266"/><path d="M${TX - 14} 96 V91 H${TX + 14} V96" stroke="#4a5266" stroke-width="1" fill="none"/>
      <rect data-r="glass" x="${TX - 9}" y="75" width="18" height="21" rx="2" fill="#3a4256"/><path d="M${TX - 3} 75 V96 M${TX + 3} 75 V96" stroke="#4a5266" stroke-width="1"/>
      <path d="M${TX - 12} 76 Q${TX} 58 ${TX + 12} 76 Z" fill="${C.coral}"/><circle cx="${TX}" cy="62" r="2.2" fill="#4a5266"/></g>
    <path data-r="beam" d="M${LAMP[0]} ${LAMP[1] - 4} L-40 98 L-40 168 L${LAMP[0]} ${LAMP[1] + 4} Z" fill="url(#${id}beam)" opacity="0"/>
  </g>
  <circle data-r="glow" cx="${LAMP[0]}" cy="${LAMP[1]}" r="30" fill="url(#${id}glow)" opacity="0"/>`;
  const R = k => g.querySelector(`[data-r="${k}"]`);
  const stars = [...g.querySelectorAll('[data-s]')], clouds = [...g.querySelectorAll('[data-c]')], waves = [...g.querySelectorAll('[data-w]')], mref = [...g.querySelectorAll('[data-m]')];
  const ship = R('ship'), slamp = R('slamp'), sglow = R('sglow'), sref = R('sref'), glass = R('glass'), glow = R('glow'), beam = R('beam'), ml = R('mlight'), radio = R('radio'), bottle = R('bottle'), sstar = R('sstar');
  const mixC = b => { const a = [0x3a, 0x42, 0x56], z = [0xfb, 0xe7, 0xa6]; return '#' + a.map((v, i) => Math.round(lerp(v, z[i], b)).toString(16).padStart(2, '0')).join(''); };
  return {
    R, g,
    /* T in Sekunden seit t0; lampOverride: Helligkeit der Laterne während des Übergangs */
    draw(T, red, lampMix) {
      if (red) T = 6.4; /* reduzierte Bewegung: ruhiges Standbild mit leuchtender Laterne */
      let b = towerB(T); if (lampMix != null) b = lerp(b, 1, lampMix);
      glass.setAttribute('fill', mixC(b)); glow.setAttribute('opacity', fx(b, 3)); beam.setAttribute('opacity', fx(b * .55 * (lampMix != null ? 1 - lampMix : 1), 3));
      stars.forEach((el, i) => { const s = STARS[i]; if (s[4]) el.setAttribute('opacity', fx(.45 + .35 * Math.sin(T * .9 + s[3]), 2)); });
      clouds.forEach((el, i) => { const c = CLOUDS[i], span = 560, x = ((c[0] + 80 + T * c[3]) % span + span) % span - 80; el.setAttribute('transform', `translate(${fx(x)} ${c[1]})`); });
      waves.forEach((el, i) => { const w = WAVES[i], x = ((T * w[3]) % 40 + 40) % 40; el.setAttribute('transform', `translate(${fx(x, 2)} 0)`); });
      mref.forEach((el, i) => { const k = .5 + .5 * Math.sin(T * 1.3 + i * 1.7); el.setAttribute('opacity', fx((.2 + .3 * k) * (1 - i * .09), 2)); const w = 4 + 6 * k + i * 2.2 + ((i * 7) % 3) * 1.5; el.setAttribute('width', fx(w)); el.setAttribute('x', fx(194 - w / 2 + Math.sin(T * .7 + i) * 1.2)); });
      /* Schiff liegt vor Anker und schaukelt leicht; es antwortet dem Leuchtturm */
      ship.setAttribute('transform', `translate(84 ${fx(HZ - 1 + Math.sin(T * .8) * .5, 2)}) rotate(${fx(Math.sin(T * .55) * 1.6, 2)}) scale(1.7)`);
      const sb = shipB(T); slamp.setAttribute('fill', mixC(sb)); sglow.setAttribute('opacity', fx(sb, 3)); sref.setAttribute('opacity', fx(sb * .35, 3));
      ml.setAttribute('opacity', fx(.25 + .75 * sm(Math.sin(T * 2.1) * 3), 2));
      /* seltenes Ereignis */
      const ev = red ? null : evAt(T); let rh = '', bh = '', sh = '';
      if (ev) { const a = T - ev.t0, k = a / ev.dur;
        if (ev.k === 'funk') { const u = M.unit(12); LCQ.ev.forEach(e => { const age = a - e.t; if (age < 0 || age > 2.4) return; const r = 4 + age * 24, o = .6 * Math.pow(1 - age / 2.4, 1.5) * sm(age / .1), w = e.d > 1.5 * u ? 2.6 : 1.1;
            [-1, 1].forEach(s => { rh += `<path d="M${fx(32 + s * r * .7)} ${fx(HZ - 50 - r * .7)} A${fx(r)} ${fx(r)} 0 0 ${s > 0 ? 1 : 0} ${fx(32 + s * r * .7)} ${fx(HZ - 50 + r * .7)}" fill="none" stroke="${C.mint}" stroke-width="${w}" stroke-linecap="round" opacity="${fx(o, 3)}"/>`; }); }); }
        if (ev.k === 'flasche') { const x = 150 + k * 90, y = 165 + ev.y * 4 + Math.sin(a * 1.6) * .8, rot = Math.sin(a * 1.1) * 8, op = sm(a / 1.5) * sm((ev.dur - a) / 1.5), lt = glowAt(SOSEV, a - 3);
          bh = `<g transform="translate(${fx(x)} ${fx(y)}) rotate(${fx(rot - 18)}) scale(1.25)" opacity="${fx(op, 3)}"><circle cx="-1" r="13" fill="url(#${id}glow)" opacity="${fx(.15 + lt * .85, 3)}"/><rect x="-6" y="-3" width="10" height="6" rx="3" fill="#7fb3a6" opacity=".85"/><rect x="4" y="-1.5" width="4" height="3" rx="1" fill="#7fb3a6" opacity=".85"/><rect x="8" y="-1.6" width="1.6" height="3.2" rx=".6" fill="#c9a27a"/><circle cx="-1" r="1.8" fill="${mixC(lt)}"/></g>`
            + `<path d="M${fx(x - 12)} ${fx(y + 3.5)} q4 -1.5 8 0 t8 0 t8 0" fill="none" stroke="${C.blue}" stroke-width="1" opacity="${fx(op * .5, 3)}"/>`; }
        if (ev.k === 'stern') { const x0 = 222 + ev.y * 40, y0 = 8 + ev.s * 14, p = sm(k), x = x0 + 96 * p, y = y0 + 26 * p, L = 34 * Math.sin(Math.PI * k);
          sh = `<path d="M${fx(x - L * .95)} ${fx(y - L * .32)} L${fx(x)} ${fx(y)}" stroke="url(#${id}star)" stroke-width="1.7" stroke-linecap="round" opacity="${fx(Math.sin(Math.PI * k), 3)}"/>`; } }
      radio.innerHTML = rh; bottle.innerHTML = bh; sstar.innerHTML = sh;
      return b;
    }
  };
}

function hero(svg, ctx) {
  const g = document.createElementNS(NS, 'g'); g.dataset.id = 'mh'; svg.appendChild(g);
  const Sc = scene(g, 'mh'), t0 = ctx.t0;
  let raf, last = 0; const draw = now => Sc.draw((now - t0) / 1000, ctx.red);
  const loop = t => { if (t - last > 33) { last = t; draw(t); } raf = requestAnimationFrame(loop); };
  draw(performance.now()); if (!ctx.red) raf = requestAnimationFrame(loop);
  return { stop: () => cancelAnimationFrame(raf), state: { t0 } };
}

/* ---------- Ansicht: Der Morse-Baum ---------- */
const DE = { 'Ä': '.-.-', 'Ö': '---.', 'Ü': '..--', 'CH': '----' }; /* deutsche Zusatzzeichen, nicht Teil der ITU-Norm */
const REV = {}; Object.keys(M.CODE).forEach(k => { REV[M.CODE[k]] = k; }); Object.keys(DE).forEach(k => { REV[DE[k]] = k; });
const VW = 360, VH = 286, ROOT = [180, 26], LEVY = d => 26 + d * 56;
const nodeX = (d, i) => 8 + (i + .5) * 344 / Math.pow(2, d);
const NODES = []; /* {code, d, i, x, y, ch, de} */
for (let d = 0; d <= 4; d++) for (let i = 0; i < Math.pow(2, d); i++) { const code = d ? i.toString(2).padStart(d, '0').replace(/0/g, '.').replace(/1/g, '-') : ''; const ch = d ? REV[code] || '' : ''; NODES.push({ code, d, i, x: d ? nodeX(d, i) : ROOT[0], y: LEVY(d), ch, de: !!DE[ch] }); }
const byCode = {}; NODES.forEach(n => { byCode[n.code] = n; });

function view(el, ctx) {
  const red = ctx.red, geo = ctx.geo, t0 = (ctx.hero && ctx.hero.t0) || performance.now();
  el.innerHTML = `<style>.mbfade .kb{border:1px solid rgba(255,255,255,.1);background:#2a303d;border-radius:14px;min-height:56px;font-size:17px;font-weight:600;color:#eceef3;touch-action:none;user-select:none;-webkit-user-select:none}.mbfade .kb.on{background:${C.sun};color:#1c2029}</style>
  <div style="position:relative;margin:4px -18px 0;padding:0 18px;overflow-x:clip"><svg viewBox="0 0 ${VW} ${VH}" style="width:100%;max-width:480px;display:block;margin:0 auto;overflow:visible;touch-action:manipulation" role="img" aria-label="Der Morse-Baum: links Punkt, rechts Strich"></svg></div>
  <div class="mbfade">
    <p class="small mute" style="text-align:center;margin:6px 0 10px"><span style="color:${C.sun}">●</span> links = Punkt (dit) &nbsp; <span style="color:${C.blue}">●</span> rechts = Strich (dah)</p>
    <div class="card" style="padding:14px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span class="small mute">Erkannt</span><button class="lnk" data-k="clr" style="padding:4px 6px;min-height:30px">Löschen</button></div>
      <div data-k="out" style="font-size:26px;font-weight:600;letter-spacing:.14em;min-height:38px;word-break:break-all"></div>
      <div data-k="cur" class="small" style="color:${C.mute};min-height:22px">Tippe Punkt und Strich – oder halte die Taste.</div>
      <div class="hand-grid" style="display:grid;grid-template-columns:1fr 1fr 1.3fr;gap:8px;margin-top:10px"><button class="kb" data-k="dit">· dit</button><button class="kb" data-k="dah">– dah</button><button class="kb hand-key" data-k="key">Taste halten</button></div>
      <div class="small" style="margin-top:12px">Tempo: <b data-k="w"></b> <span class="mute" data-k="wu"></span></div><input type="range" min="5" max="25" step="1" value="12" data-k="rw"></div>
    <div class="card" data-k="info" style="padding:14px;margin-top:10px"></div>
    <p class="note" style="margin-top:12px">Zeichen nach der internationalen Norm ITU-R M.1677-1. Blasse Plätze (Ä, Ö, Ü, CH) sind deutsche Zusatzzeichen und nicht Teil der Norm. Tempo nach der PARIS-Norm: Einheit = 1200 ms ÷ WpM. Mit der Taste gilt ein Ton über zwei Einheiten als Strich; nach etwa drei Einheiten Pause (mindestens ¼ s) ist das Zeichen fertig. Bei den Knöpfen dit und dah wartet der Baum gut eine Sekunde. Auch echte Leuchtfeuer nutzen Morsezeichen als Kennung, etwa „Mo(A)“: kurz, lang.</p>
  </div>`;
  const svg = el.querySelector('svg'), q = k => el.querySelector(`[data-k="${k}"]`), fade = el.querySelector('.mbfade');
  svg.innerHTML = `<defs><clipPath id="mvClip"><rect data-r="clip"/></clipPath><radialGradient id="mvlg"><stop offset="0" stop-color="#fff4cf"/><stop offset=".25" stop-color="${C.lamp}" stop-opacity=".55"/><stop offset="1" stop-color="${C.lamp}" stop-opacity="0"/></radialGradient></defs>
    <rect data-r="panel" fill="${C.panel}" stroke="rgba(255,255,255,.09)"/>
    <g clip-path="url(#mvClip)"><g data-r="sc" data-id="mv"></g></g>
    <g data-r="edges"></g><g data-r="nodes" style="cursor:pointer"></g>
    <circle data-r="lglow" r="30" fill="url(#mvlg)"/>`;
  const S = k => svg.querySelector(`[data-r="${k}"]`), clip = S('clip'), panel = S('panel'), scG = S('sc'), edG = S('edges'), ndG = S('nodes'), lglow = S('lglow');
  const Sc = scene(scG, 'mv');
  let e = 1, H0 = null, busy = false, raf, path = '', sel = null, out = '', wpm = 12, tm = null, down = null, playCur = null, playRaf;
  const PANEL = [4, 4, 352, 278, 14];

  /* Baum zeichnen; ee = Fortschritt der Entfaltung (Kanten wachsen Ebene für Ebene aus der Laterne) */
  const grow = (d, ee) => cl((ee - .42 - (d - 1) * .12) / .16);
  const drawTree = ee => { let es = '', ns = '';
    const hl = sel ? sel.code : path;
    NODES.forEach(n => { if (!n.d) return; const p = byCode[n.code.slice(0, -1)], gk = grow(n.d, ee); if (gk <= 0) return;
      const dah = n.code.slice(-1) === '-', on = hl.startsWith(n.code), x = lerp(p.x, n.x, gk), y = lerp(p.y, n.y, gk);
      es += `<line x1="${fx(p.x)}" y1="${fx(p.y)}" x2="${fx(x)}" y2="${fx(y)}" stroke="${dah ? C.blue : C.sun}" stroke-width="${on ? 3.4 : 1.6}" stroke-linecap="round" opacity="${on ? 1 : n.de ? .25 : .55}"/>`; });
    NODES.forEach(n => { const gk = n.d ? cl((grow(n.d, ee) - .7) / .3) : 1; if (gk <= 0) return;
      const on = n.d && (sel ? sel.code : path).startsWith(n.code), cur = n.d && n.code === (sel ? sel.code : path), r = (n.d === 4 ? 8.6 : 10) * sm(gk);
      if (!n.d) { ns += `<circle cx="${n.x}" cy="${n.y}" r="${fx(9 * sm(cl((ee - .42) / .25)), 2)}" fill="${C.lamp}"/>` + (ee > .6 ? `<text x="${n.x + 16}" y="${n.y + 4}" font-size="10.5" fill="${C.mute}" opacity="${fx(cl((ee - .75) / .25), 2)}">Start</text>` : ''); return; }
      if (cur) ns += `<circle cx="${fx(n.x)}" cy="${fx(n.y)}" r="${fx(r + 3.6)}" fill="none" stroke="rgba(12,18,32,.85)" stroke-width="4"/><circle cx="${fx(n.x)}" cy="${fx(n.y)}" r="${fx(r + 3.6)}" fill="none" stroke="${C.mark}" stroke-width="2.2"/>`;
      ns += `<circle data-n="${n.code}" cx="${fx(n.x)}" cy="${fx(n.y)}" r="${fx(r)}" fill="${on ? '#3d4760' : '#2f3647'}" stroke="${n.de ? 'rgba(255,255,255,.12)' : on ? C.sun : 'rgba(255,255,255,.22)'}" stroke-width="1.2"/>`;
      if (n.ch && gk > .2) ns += `<text x="${fx(n.x)}" y="${fx(n.y + (n.ch.length > 1 ? 3.4 : 4.2))}" text-anchor="middle" font-size="${n.ch.length > 1 ? 8.5 : n.d === 4 ? 11 : 12.5}" font-weight="600" fill="${n.de ? C.mute : C.txt}" opacity="${fx(sm((gk - .2) / .8) * (n.de ? .6 : 1), 2)}" pointer-events="none">${n.ch}</text>`; });
    edG.innerHTML = es; ndG.innerHTML = ns; };

  /* Bedienung */
  const u = () => M.unit(wpm);
  const setOut = () => { q('out').innerHTML = out ? App.esc(out) : '<span style="opacity:.25">–</span>'; };
  const showW = () => { q('w').textContent = wpm + ' WpM'; q('wu').textContent = `· 1 Einheit = ${Math.round(u() * 1000)} ms`; };
  const curText = () => { const n = byCode[path]; q('cur').innerHTML = path ? `<b style="color:${C.txt};font-size:18px;letter-spacing:.1em">${path.replace(/\./g, '•').replace(/-/g, '–').split('').join(' ')}</b> ${n && n.ch ? '→ ' + n.ch : path.length > 4 ? '→ ' + (REV[path] || '?') : ''}` : 'Tippe Punkt und Strich – oder halte die Taste.'; };
  const info = () => { const box = q('info');
    if (!sel) { box.innerHTML = `<p class="small mute" style="margin:0;text-align:center">Tippe auf einen Buchstaben im Baum: Du hörst ihn und siehst seinen Weg. Nochmal tippen hebt die Auswahl auf.</p>`; return; }
    const n = sel, ki = M.KOCH.indexOf(n.ch), steps = n.code.split('').map(c => c === '.' ? 'links' : 'rechts').join(' · ');
    box.innerHTML = `<div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline"><h3 style="margin:0">${n.ch} <span style="font-weight:400;color:${C.mute};font-size:15px;letter-spacing:.08em">${n.code.replace(/\./g, '•').replace(/-/g, '–').split('').join(' ')}</span></h3><button class="lnk" data-k="desel">Schließen</button></div>
      <div class="small" style="color:${C.sun};margin-top:2px">${n.de ? 'Deutsches Zusatzzeichen' : M.sound(n.ch)}</div><p class="small" style="margin:6px 0 0">Weg im Baum: ${steps}. ${n.de ? 'Nicht Teil der internationalen Norm.' : ki >= 0 ? `In der Koch-Folge dieses Kurses Platz ${ki + 1}${ki < 6 ? ' – kennst du schon aus Woche 1.' : '.'}` : ''}</p>
      <button class="btn" data-k="again" style="margin-top:10px;min-height:40px">▶ Nochmal hören</button>`;
    q('desel').onclick = () => { sel = null; stopPlay(); drawTree(1); info(); }; q('again').onclick = () => playSel(); };
  const stopPlay = () => { cancelAnimationFrame(playRaf); if (playCur && M.cur === playCur) M.stop(); playCur = null; };
  const playSel = () => { stopPlay(); if (!sel) return; const code = sel.code, tl = { ev: [] }; let t = 0; const uu = u(); code.split('').forEach((c, j) => { if (j) t += uu; const d = (c === '-' ? 3 : 1) * uu; tl.ev.push({ t, d }); t += d; });
    if (sel.de) { M.CODE['§'] = code; playCur = M.play('§', { wpm, eff: wpm }); delete M.CODE['§']; } else playCur = M.play(sel.ch, { wpm, eff: wpm }); if (!playCur) { drawTree(1); return; }
    const anim = () => { if (!sel || M.cur !== playCur) { drawTree(1); return; } const now = playCur.now(); let k = 0; tl.ev.forEach((ev, j) => { if (now >= ev.t) k = j + 1; });
      const keep = sel; sel = Object.assign({}, keep, { code: code.slice(0, k) || 'x' }); drawTree(1); sel = keep; playRaf = requestAnimationFrame(anim); };
    if (!red) anim(); };
  const finish = () => { tm = null; if (!path) return; const ch = REV[path] || '?'; out = (out + ch).slice(-18); setOut(); path = ''; curText(); drawTree(1); };
  const addEl = (c, gap) => { if (sel) { sel = null; info(); } clearTimeout(tm); if (path.length >= 6) path = ''; path += c; curText(); drawTree(1); tm = setTimeout(finish, gap); };
  const tap = c => { if (busy || e < 1) return; stopPlay(); const d = (c === '-' ? 3 : 1) * u(); M.play(c === '-' ? 'T' : 'E', { wpm, eff: wpm }); addEl(c, 1300 + d * 1000); };
  q('dit').onclick = () => tap('.'); q('dah').onclick = () => tap('-');
  const key = q('key');
  key.addEventListener('pointerdown', ev => { ev.preventDefault(); if (busy || e < 1 || down) return; try { key.setPointerCapture(ev.pointerId); } catch (x) {} stopPlay(); clearTimeout(tm); down = performance.now(); M.keyOn(); key.classList.add('on'); });
  const up = () => { if (!down) return; const d = (performance.now() - down) / 1000; down = null; M.keyOff(); key.classList.remove('on'); addEl(d > 2 * u() ? '-' : '.', Math.max(250, 3 * u() * 1000)); };
  key.addEventListener('pointerup', up); key.addEventListener('pointercancel', up); key.addEventListener('lostpointercapture', up); key.addEventListener('contextmenu', ev => ev.preventDefault());
  q('clr').onclick = () => { out = ''; path = ''; clearTimeout(tm); setOut(); curText(); drawTree(1); };
  q('rw').oninput = ev => { wpm = +ev.target.value; showW(); };
  svg.addEventListener('click', ev => { if (busy || e < 1) return; const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const m = pt.matrixTransform(svg.getScreenCTM().inverse());
    let best = null, bd = 1e9; NODES.forEach(n => { if (!n.d || !n.ch) return; const hw = 172 / Math.pow(2, n.d); if (Math.abs(n.x - m.x) > hw || Math.abs(n.y - m.y) > 24) return; const dd = Math.hypot(n.x - m.x, n.y - m.y); if (dd < bd) { bd = dd; best = n; } });
    if (!best) { if (sel) { sel = null; stopPlay(); drawTree(1); info(); } return; }
    clearTimeout(tm); path = ''; curText(); sel = sel && sel.code === best.code ? null : best; info(); drawTree(1); if (sel) { playSel(); const r = q('info').getBoundingClientRect(); if (r.bottom > innerHeight - 70) window.scrollBy({ top: r.bottom - innerHeight + 84, behavior: red ? 'auto' : 'smooth' }); } else stopPlay(); });

  /* Übergang: e = 0 exakt das Titelbild, e = 1 der Baum */
  const box = () => { if (!H0) return null; const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal, uu = vb.width / r.width, gg = H0.g; return [(gg.left - r.left) * uu + vb.x, (gg.top - r.top) * uu + vb.y, gg.width * uu, gg.height * uu]; };
  const frame = now => { const T = (now - t0) / 1000;
    if (H0 && e < 1) {
      /* Szene: Laterne wandert zur Wurzel des Baums, alles wird etwas größer und verblasst */
      const m0 = H0.m, m1 = m0 * 1.9, mk = ease(cl(e / .5)), m = lerp(m0, m1, mk);
      const lx0 = H0.bx + LAMP[0] * m0, ly0 = H0.by + LAMP[1] * m0, lx = lerp(lx0, ROOT[0], mk), ly = lerp(ly0, ROOT[1], mk);
      scG.setAttribute('transform', `translate(${fx(lx - LAMP[0] * m, 2)} ${fx(ly - LAMP[1] * m, 2)}) scale(${fx(m, 4)})`);
      const lb = Sc.draw(T, red, sm(e / .4));
      Sc.R('bg').setAttribute('opacity', fx(1 - sm((e - .15) / .45), 3)); Sc.R('glow').setAttribute('opacity', '0');
      const gr = lerp(30 * m0, 30, mk); lglow.setAttribute('cx', fx(lx, 2)); lglow.setAttribute('cy', fx(ly, 2)); lglow.setAttribute('r', fx(gr, 2)); lglow.setAttribute('opacity', fx(lb * (1 - .55 * sm((e - .6) / .4)), 3));
      const b0 = H0.box, cr = [lerp(b0[0], PANEL[0], mk), lerp(b0[1], PANEL[1], mk), lerp(b0[2], PANEL[2], mk), lerp(b0[3], PANEL[3], mk), lerp(0, PANEL[4], mk)];
      [clip, panel].forEach(r => { r.setAttribute('x', fx(cr[0], 2)); r.setAttribute('y', fx(cr[1], 2)); r.setAttribute('width', fx(cr[2], 2)); r.setAttribute('height', fx(cr[3], 2)); r.setAttribute('rx', fx(cr[4], 2)); });
      panel.setAttribute('stroke-opacity', fx(sm((e - .7) / .3), 2));
      drawTree(e);
    } else {
      scG.setAttribute('transform', 'translate(-9999 0)'); lglow.setAttribute('cx', ROOT[0]); lglow.setAttribute('cy', ROOT[1]); lglow.setAttribute('r', 30); lglow.setAttribute('opacity', '.45');
      [clip, panel].forEach(r => { r.setAttribute('x', PANEL[0]); r.setAttribute('y', PANEL[1]); r.setAttribute('width', PANEL[2]); r.setAttribute('height', PANEL[3]); r.setAttribute('rx', PANEL[4]); }); panel.setAttribute('stroke-opacity', 1);
      drawTree(1); } };
  const fadeUI = (on, ms) => { fade.style.transition = `opacity ${ms}ms ease`; fade.style.opacity = on ? 1 : 0; ctx.fadeHeader(on, ms); };
  const run = (dir, done) => { busy = true; const tA = performance.now(), D = dir > 0 ? 1500 : 1300; const f = t => { const mm = Math.min(1, (t - tA) / D); e = dir > 0 ? mm : 1 - mm; frame(t); if (mm < 1) raf = requestAnimationFrame(f); else { busy = false; done && done(); } }; f(tA); raf = requestAnimationFrame(f); };
  const mapHero = gg => { const m = ctx.heroMap(svg, gg); if (!m) return null; m.g = gg; H0 = m; m.box = box(); return m; };
  showW(); curText(); info(); setOut();
  if (!red && geo) { mapHero(geo); e = 0; fadeUI(false, 0); frame(performance.now()); run(1, () => fadeUI(true, 500)); }
  else { e = 1; frame(performance.now()); }
  ctx.onBack = done => { cancelAnimationFrame(raf); stopPlay(); clearTimeout(tm); M.keyOff(); sel = null; path = ''; drawTree(1); fadeUI(false, 250); setTimeout(() => { mapHero(ctx.backGeo()); run(-1, done); }, 260); };
  return () => { cancelAnimationFrame(raf); stopPlay(); clearTimeout(tm); M.keyOff(); };
}

App.titelbild('morse', { title: 'Der Morse-Baum', hero, view });
}
