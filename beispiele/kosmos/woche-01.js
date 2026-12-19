/* Woche 1 – Grundlagen und Maßstäbe
   Aufbau einer Wochen-Datei:
   App.addWeek({ n, planet, intro, lessons:[{id,title,min,lead,blocks,cards,quiz}], quiz, merkzettel })
   Block-Typen: p, h, ul, table, vor (Zum Vorstellen), phy (Physik, f = Formel), ges (Geschichte), fact, merk, w (Widget)
   Quizfragen: {q, o:[Optionen], a:Index der richtigen, e:Erklärung}
   Eigene Schaubilder: App.widget('name', (el, params) => { ...; return stopFunktion }) */
{
const P = App.planet, fmt = App.fmt;
const SVGW = 'style="width:100%;max-width:560px;display:block;margin:0 auto;overflow:visible"';
const C = 299792.458; // km/s
/* Gemeinsame (vergrößerte) Größen der Himmelskörper: Reihenfolge stimmt, Maßstab nicht */
const SZ = { sonne: 9, jupiter: 5.2, saturn: 4.6, uranus: 3.7, neptun: 3.6, erde: 3, venus: 2.9, mars: 2.4, merkur: 2, mond: 1.6 };
const HALO = 'stroke="#1c2029" stroke-width="3" stroke-linejoin="round" paint-order="stroke"';

/* ---------- Hilfen ---------- */
function rng(seed){ let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function dur(sec){
  if (sec < 59.95) return fmt(sec, sec < 10 ? 2 : 1) + ' s';
  if (Math.round(sec) < 3600){ const S = Math.round(sec); return Math.floor(S/60) + ' min ' + (S%60) + ' s'; }
  if (sec < 172800){ const M = Math.round(sec/60); return Math.floor(M/60) + ' h ' + (M%60) + ' min'; }
  if (sec < 3.156e7*2) return fmt(sec/86400, 0) + ' Tage';
  return fmt(sec/3.15576e7, 2) + ' Jahre';
}
function bigKm(km){
  if (km >= 1e12) return fmt(km/1e12, 2) + ' Billionen km';
  if (km >= 1e9) return fmt(km/1e9, 2) + ' Mrd. km';
  if (km >= 1e6) return fmt(km/1e6, 1) + ' Mio. km';
  return fmt(km, 0) + ' km';
}
if (!document.getElementById('w1css')){
  const st = document.createElement('style'); st.id = 'w1css';
  st.textContent = '@keyframes zin{from{transform:scale(2.4);opacity:0}to{transform:scale(1);opacity:1}}.zin{transform-origin:180px 150px;animation:zin .8s cubic-bezier(.2,.7,.2,1)}@keyframes zout{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}.zout{transform-origin:180px 150px;animation:zout .8s cubic-bezier(.2,.7,.2,1)}@media(prefers-reduced-motion:reduce){.zin,.zout{animation:none}}svg text{font-family:Jost,system-ui,sans-serif}';
  document.head.appendChild(st);
}

/* ---------- Widget: Kosmischer Zoom ---------- */
App.widget('zoom', el => {
  const cx = 180, cy = 150;
  const spiral = (x0, y0, R, n, seed, col) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++){ const arm = i % 2, t = r() * 1, ang = arm * Math.PI + t * 5.2, rr = 6 + t * R, jx = (r()-.5) * R * .18, jy = (r()-.5) * R * .18; s += `<circle cx="${(x0+Math.cos(ang)*rr+jx).toFixed(1)}" cy="${(y0+Math.sin(ang)*rr*.75+jy).toFixed(1)}" r="${(r()*1.1+.4).toFixed(2)}" fill="${col}" opacity="${(.35+r()*.6).toFixed(2)}"/>`; } return s + `<ellipse cx="${x0}" cy="${y0}" rx="${R*.11}" ry="${R*.08}" fill="#f3dca0" opacity=".85"/>`; };
  const web = (seed, n, spread) => { const r = rng(seed); const nodes = Array.from({length: 14}, () => { const an = r()*2*Math.PI, rr = 22 + Math.sqrt(r())*100; return [cx + Math.cos(an)*rr, cy + Math.sin(an)*rr]; }); let s = ''; nodes.forEach((a, i) => { const b = nodes[(i*5+3) % nodes.length], c2 = nodes[(i*3+1) % nodes.length]; [b, c2].forEach(bb => { for (let k = 0; k < n; k++){ const t = r(); s += `<circle cx="${(a[0]+(bb[0]-a[0])*t+(r()-.5)*spread).toFixed(1)}" cy="${(a[1]+(bb[1]-a[1])*t+(r()-.5)*spread).toFixed(1)}" r="${(r()*.9+.3).toFixed(2)}" fill="#cfd8ea" opacity="${(.3+r()*.5).toFixed(2)}"/>`; } }); s += `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="3" fill="#f3dca0" opacity=".7"/>`; }); return s; };
  const here = (x, y, t = 'Du bist hier') => `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#f3c96b" stroke-width="1.5"/><text x="${x+11}" y="${y-8}" fill="#f3c96b" font-size="11" ${HALO}>${t}</text>`;
  const L = [
    { n: 'Erde', s: 'Ø 12.742 km', t: 'Unser Heimatplanet. Er dreht sich in knapp 24 Stunden einmal um sich selbst – am Äquator mit über 1.600 km/h.',
      d: () => { const R = 92, land = x0 => `<g transform="translate(${x0} 0)"><path d="M-70 -48 q22 -26 50 -10 q14 18 -6 36 q-10 26 -30 20 q-26 -8 -14 -46z" fill="#8fbf80"/><path d="M-44 6 q18 -4 22 14 q-2 30 -16 46 q-14 -18 -6 -60z" fill="#8fbf80"/><path d="M14 -56 q30 -14 62 0 q16 14 -2 30 q-18 6 -24 22 q-10 14 -24 -2 q-8 -24 -12 -50z" fill="#8fbf80"/><path d="M30 8 q20 -8 30 10 q4 22 -14 34 q-18 -12 -16 -44z" fill="#8fbf80"/><ellipse cx="66" cy="44" rx="14" ry="8" fill="#a8cc92"/></g>`;
        return `<defs><clipPath id="zec"><circle r="${R}"/></clipPath></defs><g transform="translate(${cx} ${cy})"><g clip-path="url(#zec)"><circle r="${R}" fill="#6fa3d8"/><g data-spin>${land(-2*R)}${land(0)}${land(2*R)}</g><g data-cl opacity=".55"><ellipse cx="-60" cy="-14" rx="40" ry="5" fill="#fff"/><ellipse cx="40" cy="26" rx="50" ry="5" fill="#fff"/><ellipse cx="120" cy="-30" rx="36" ry="4" fill="#fff"/><ellipse cx="-140" cy="40" rx="40" ry="5" fill="#fff"/></g><ellipse cy="-89" rx="46" ry="10" fill="#fff" opacity=".9"/><ellipse cy="90" rx="40" ry="8" fill="#fff" opacity=".85"/><path d="M${-R*1.01} 0a${R*1.01} ${R*1.01} 0 1 0 ${R*2.02} 0a${R*1.01} ${R*1.01} 0 1 0 ${-R*2.02} 0M${-R*.2-R*1.02} ${-R*.17}a${R*1.02} ${R*1.02} 0 1 0 ${R*2.04} 0a${R*1.02} ${R*1.02} 0 1 0 ${-R*2.04} 0" fill="#0b0f18" fill-rule="evenodd" opacity=".26"/></g><circle r="${R-.6}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.2" stroke-dasharray="${R*1.4} ${R*9}" transform="rotate(195)"/></g>`; },
      tick: (g, T) => { const R = 92, x = (T * 14) % (2*R); g.querySelector('[data-spin]').setAttribute('transform', `translate(${x.toFixed(1)} 0)`); g.querySelector('[data-cl]').setAttribute('transform', `translate(${((T * 20) % (2*R)).toFixed(1)} 0)`); } },
    { n: 'Erde und Mond', s: '384.400 km Abstand', t: 'Zwischen Erde und Mond passen etwa 30 Erden nebeneinander. Der Mond umrundet die Erde in 27,3 Tagen. Erde und Mond sind vergrößert gezeichnet, der Abstand stimmt.',
      d: () => `<circle cx="${cx}" cy="${cy}" r="125" fill="none" stroke="#fff" stroke-opacity=".18" stroke-dasharray="3 4"/><g transform="translate(${cx} ${cy})">${P('erde', 4.2)}</g><g data-m><g>${P('mond', 2.2)}</g><text x="8" y="-6" fill="#a4abba" font-size="12">Mond</text></g>` + here(cx, cy, 'Erde'),
      tick: (g, T) => { const a = -0.8 - T * 2*Math.PI / 12; g.querySelector('[data-m]').setAttribute('transform', `translate(${(cx + Math.cos(a)*125).toFixed(1)} ${(cy + Math.sin(a)*125).toFixed(1)})`); } },
    { n: 'Das Sonnensystem', s: 'Neptun: 30 AE ≈ 4,5 Mrd. km', t: 'Die Sonne enthält 99,86 % der gesamten Masse. Abstände gestaucht, Tempo stark beschleunigt: Je weiter draußen, desto langsamer.',
      o: [[.387,'merkur','Merkur',.241],[.723,'venus','Venus',.615],[1,'erde','Erde',1],[1.524,'mars','Mars',1.881],[5.2,'jupiter','Jupiter',11.86],[9.58,'saturn','Saturn',29.46],[19.2,'uranus','Uranus',84.0],[30.1,'neptun','Neptun',164.8]],
      rad: a => 30 + 102 * Math.pow(a/30.1, .45),
      d: function(){ let s = `<g transform="translate(${cx} ${cy})">${P('sonne', 7)}</g>`; this.o.forEach(([a, k, n], i) => { const r = this.rad(a); s += `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="#fff" stroke-opacity=".12"/><g data-p="${i}"><g>${P(k, SZ[k], {flat:1})}</g>${k==='erde'?'<circle r="5.5" fill="none" stroke="#f3c96b" stroke-width="1.3"/>':''}<text x="8" y="3.5" fill="${k==='erde'?'#f3c96b':'#a4abba'}" font-size="${i>3?10.5:9.5}" ${HALO}>${n}</text></g>`; }); return s; },
      tick: function(g, T){ const pos = this.o.map(([a, k, n, per], i) => { const r = this.rad(a), an = i*0.9 + 0.3 - T * 2*Math.PI / (3.2 * per / .241); return [cx + Math.cos(an)*r, cy + Math.sin(an)*r, k, n]; });
        /* Beschriftungen weichen Planeten, Sonne und einander aus */
        const box = [[cx-11, cy-11, cx+11, cy+11]]; pos.forEach(([x, y, k]) => { const rr = SZ[k]*(k==='saturn'?2.3:1) + (k==='erde'?3:1.5); box.push([x-rr, y-rr, x+rr, y+rr]); });
        const hit = b => box.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
        pos.forEach(([x, y, k, n], i) => { const e = g.querySelector(`[data-p="${i}"]`); if (!e) return; e.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
          const t = e.querySelector('text'), w = n.length * (i>3?5.8:5.3), o = SZ[k]*(k==='saturn'?2.3:1) + (k==='erde'?5:3), h = i>3?10:9;
          const opts = [[o, 3.5, 'start', [x+o, y-h+3, x+o+w, y+3]], [-o, 3.5, 'end', [x-o-w, y-h+3, x-o, y+3]], [0, -o-2, 'middle', [x-w/2, y-o-h-1, x+w/2, y-o]], [0, o+h, 'middle', [x-w/2, y+o, x+w/2, y+o+h+1]]];
          const c = opts.find(q => !hit(q[3])) || opts[0]; box.push(c[3]); t.setAttribute('x', c[0]); t.setAttribute('y', c[1]); t.setAttribute('text-anchor', c[2]); }); } },
    { n: 'Unsere Sternnachbarn', s: 'Proxima Centauri: 4,24 Lichtjahre', t: 'Der Kreis hat einen Radius von 10 Lichtjahren. Dazwischen: fast nichts.',
      d: () => { const k = 130/10, st = [[4.24,-2.3,'Proxima Cen.','#f0a88a','end',-7,4],[4.37,-2.15,'Alpha Cen. A/B','#f5dc8a','start',7,-4],[5.96,.5,'Barnards Stern','#f0a88a','start',6,4],[7.86,2.2,'Wolf 359','#f0a88a','end',-6,4],[8.31,1.35,'Lalande 21185','#f0a88a','start',6,4],[8.6,-.9,'Sirius','#dfe8ff','start',6,4]]; let s = `<circle cx="${cx}" cy="${cy}" r="${5*k}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-dasharray="2 4"/><circle cx="${cx}" cy="${cy}" r="${10*k}" fill="none" stroke="#fff" stroke-opacity=".15"/><text x="${cx+5*k+3}" y="${cy+4}" fill="#7d8596" font-size="10">5 Lj</text><text x="${cx+10*k+3}" y="${cy+4}" fill="#7d8596" font-size="10">10 Lj</text><circle cx="${cx}" cy="${cy}" r="3.5" fill="#f5cf6a"/>`; st.forEach(([d, a, n, col, anc, dx, dy]) => { const x = cx + Math.cos(a)*d*k, y = cy + Math.sin(a)*d*k; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${n==='Sirius'?3.2:2.4}" fill="${col}"/><text x="${(x+dx).toFixed(1)}" y="${(y+dy).toFixed(1)}" fill="#a4abba" font-size="11" text-anchor="${anc}" ${HALO}>${n}</text>`; }); return s + here(cx, cy, 'Sonne'); } },
    { n: 'Die Milchstraße', s: 'Scheibe: rund 100.000 Lichtjahre', t: '100 bis 400 Milliarden Sterne. Die Sonne liegt etwa 26.000 Lichtjahre vom Zentrum entfernt.',
      d: () => spiral(cx, cy, 130, 900, 7, '#dfe6f5') + `<text x="${cx}" y="${cy+24}" fill="#a4abba" font-size="11" text-anchor="middle" ${HALO}>Zentrum</text>` + here(cx + 68*Math.cos(2.3), cy + 68*Math.sin(2.3)*.75, 'Sonne') },
    { n: 'Die Lokale Gruppe', s: 'rund 10 Millionen Lichtjahre', t: 'Über 80 Galaxien, meist Zwerggalaxien. Die größte ist Andromeda, 2,5 Mio. Lichtjahre entfernt.',
      d: () => { const r = rng(3); let s = spiral(120, 175, 16, 110, 11, '#dfe6f5') + spiral(220, 120, 20, 140, 12, '#e9dcc0') + spiral(255, 150, 8, 50, 13, '#cfd8ea'); for (let i = 0; i < 50; i++){ const g = i%2 ? [120,175] : [220,120]; s += `<circle cx="${(g[0]+(r()-.5)*110).toFixed(1)}" cy="${(g[1]+(r()-.5)*90).toFixed(1)}" r="${(r()*1+.5).toFixed(2)}" fill="#cfd8ea" opacity=".5"/>`; } s += `<text x="232" y="96" fill="#a4abba" font-size="11" ${HALO}>Andromeda</text><text x="266" y="154" fill="#a4abba" font-size="11" ${HALO}>Dreiecksgalaxie</text><text x="16" y="290" fill="#7d8596" font-size="10">Kleine Punkte: Zwerggalaxien</text>`; return s + here(120, 175, 'Milchstraße'); } },
    { n: 'Laniakea-Superhaufen', s: 'rund 500 Millionen Lichtjahre', t: 'Etwa 100.000 Galaxien. Der Name ist hawaiianisch und bedeutet „unermesslicher Himmel“.',
      d: () => { const r = rng(21); let s = ''; for (let a = 0; a < 9; a++){ const an = a/9*Math.PI*2, len = 90 + r()*40; for (let k = 0; k < 70; k++){ const t = k/70, w = Math.sin(t*3+a)*14; const x = cx + 20 + Math.cos(an)*len*t + Math.cos(an+1.57)*w*t + (r()-.5)*8, y = cy + Math.sin(an)*len*t*.85 + Math.sin(an+1.57)*w*t + (r()-.5)*8; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r()*.9+.3).toFixed(2)}" fill="#cfd8ea" opacity="${(.3+r()*.6).toFixed(2)}"/>`; } } return s + `<circle cx="${cx+20}" cy="${cy}" r="5" fill="#f3dca0" opacity=".8"/><text x="${cx+30}" y="${cy+18}" fill="#a4abba" font-size="11" ${HALO}>Großer Attraktor</text>` + here(cx - 62, cy - 40, 'Lokale Gruppe'); } },
    { n: 'Das beobachtbare Universum', s: 'Durchmesser rund 93 Mrd. Lichtjahre', t: 'Einige hundert Milliarden bis etwa zwei Billionen Galaxien, angeordnet in einem riesigen Netz.',
      d: () => web(5, 18, 10) + `<circle cx="${cx}" cy="${cy}" r="140" fill="none" stroke="#f3c96b" stroke-opacity=".3" stroke-dasharray="4 5"/><text x="${cx}" y="${cy-146}" fill="#f3c96b" fill-opacity=".75" font-size="10" text-anchor="middle">Grenze des Beobachtbaren</text><text x="16" y="296" fill="#7d8596" font-size="10">Goldene Knoten: Galaxienhaufen</text>` + here(cx, cy, 'Laniakea') }
  ];
  let i = 0;
  el.innerHTML = `<svg viewBox="0 0 360 300" ${SVGW} role="img" aria-label="Kosmischer Zoom"><g class="st"></g><g class="lv"></g></svg>
    <div style="text-align:center;margin-top:6px"><div class="small" style="color:var(--sun)" data-k="step"></div><h3 data-k="n" style="margin:2px 0"></h3><div style="font-weight:500" data-k="s"></div><p class="small mute" data-k="t" style="margin:6px 0 12px;min-height:44px"></p></div>
    <div style="display:grid;grid-template-columns:1fr 2fr;gap:8px"><button class="btn" data-k="prev">Zurück</button><button class="btn pri" data-k="next">Weiter rauszoomen</button></div>`;
  const q = k => el.querySelector(`[data-k="${k}"]`), st = el.querySelector('.st'), lv = el.querySelector('.lv');
  const r0 = rng(99); let bg = ''; for (let k = 0; k < 60; k++) bg += `<circle cx="${(r0()*360).toFixed(1)}" cy="${(r0()*300).toFixed(1)}" r="${(r0()*.8+.2).toFixed(2)}" fill="#fff" opacity="${(r0()*.35+.1).toFixed(2)}"/>`; st.innerHTML = bg;
  const draw = anim => { const l = L[i]; lv.innerHTML = `<g class="${anim||''}">${l.d()}</g>`; if (l.tick) l.tick(lv, red ? 0 : (performance.now() - t0) / 1000); q('step').textContent = `Stufe ${i+1} von ${L.length}`; q('n').textContent = l.n; q('s').textContent = l.s; q('t').textContent = l.t; q('prev').disabled = i === 0; q('prev').style.opacity = i === 0 ? .4 : 1; q('next').textContent = i === L.length-1 ? 'Wieder zur Erde' : 'Weiter rauszoomen'; };
  const red = matchMedia('(prefers-reduced-motion: reduce)').matches, t0 = performance.now(); let raf;
  const loop = t => { const l = L[i]; if (l.tick) l.tick(lv, red ? 0 : (t - t0) / 1000); if (!red) raf = requestAnimationFrame(loop); };
  q('next').onclick = () => { i = (i + 1) % L.length; draw(i === 0 ? 'zout' : 'zin'); };
  q('prev').onclick = () => { if (i > 0){ i--; draw('zout'); } };
  draw(''); raf = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(raf);
});

/* ---------- Widget: Spaziergang im Fußball-Modell ---------- */
App.widget('walk', el => {
  const K = 0.22 / 1392700; // Meter im Modell pro echtem km (Sonne = 22 cm)
  const pl = [['Merkur','merkur',57.9e6],['Venus','venus',108.2e6],['Erde','erde',149.6e6],['Mars','mars',227.9e6],['Jupiter','jupiter',778.5e6],['Saturn','saturn',1432e6],['Uranus','uranus',2867e6],['Neptun','neptun',4515e6]];
  const MAX = 760, X = m => 22 + 318 * Math.sqrt(m / MAX);
  let marks = '';
  pl.forEach(([n, k, km], i) => { const m = km*K, x = X(m); marks += `<line x1="${x.toFixed(1)}" y1="62" x2="${x.toFixed(1)}" y2="72" stroke="#fff" stroke-opacity=".25"/><g transform="translate(${x.toFixed(1)} 62)">${P(k, SZ[k], {flat:1})}</g>${i===1||i===3 ? `<text transform="translate(${(x-2).toFixed(1)} 84) rotate(62)" fill="#a4abba" font-size="10.5">${n}</text>` : `<text transform="translate(${(x+3).toFixed(1)} 52) rotate(-62)" fill="#a4abba" font-size="10.5">${n}</text>`}`; });
  el.innerHTML = `<svg viewBox="0 -6 360 136" ${SVGW} role="img" aria-label="Modellstrecke"><line x1="22" y1="72" x2="348" y2="72" stroke="#fff" stroke-opacity=".2"/><g transform="translate(14 62)">${P('sonne', 8)}</g>${marks}<g class="wk"><circle r="6" fill="none" stroke="#8fd3e8" stroke-width="1.5"/><circle r="2.4" fill="#8fd3e8"/><text y="20" fill="#8fd3e8" font-size="11" text-anchor="middle" ${HALO}>Du</text></g></svg>
  <label class="small mute" for="wks" style="display:block;margin-top:8px">Spazier los: Wie weit bist du von der Fußball-Sonne entfernt?</label>
  <input id="wks" type="range" min="0" max="1000" value="177">
  <div class="readout"><div><b data-k="m"></b><span>im Modell</span></div><div><b data-k="km"></b><span>in echt</span></div><div><b data-k="ae"></b><span>Astronomische Einheiten</span></div><div><b data-k="lt"></b><span>braucht das Licht</span></div></div>
  <p class="small" style="margin:10px 0 0" data-k="nx"></p>`;
  const q = k => el.querySelector(`[data-k="${k}"]`), s = el.querySelector('#wks'), wk = el.querySelector('.wk');
  const up = () => { const m = MAX * (s.value/1000)**2, km = m / K; wk.setAttribute('transform', `translate(${X(m).toFixed(1)} 72)`);
    q('m').textContent = (m < 10 ? fmt(m, 1) : fmt(m, 0)) + ' m'; q('km').textContent = bigKm(km); q('ae').textContent = fmt(km/149597870.7, km < 3e8 ? 2 : 1) + ' AE'; q('lt').textContent = dur(km/C);
    const passed = pl.filter(p => p[2] <= km*1.02).pop(), next = pl.find(p => p[2] > km*1.02);
    q('nx').innerHTML = (passed ? `Zuletzt vorbei an: <b>${passed[0]}</b>. ` : 'Du stehst noch an der Sonne. ') + (next ? `Bis ${next[0]}: noch ${fmt((next[2]-km)*K, (next[2]-km)*K < 20 ? 1 : 0)} m.` : 'Du hast Neptun hinter dir gelassen – willkommen im Kuipergürtel.'); };
  s.oninput = up; up();
});

/* ---------- Widget: Parallaxe ---------- */
App.widget('parallax', el => {
  el.innerHTML = `<svg viewBox="0 -16 360 266" ${SVGW} role="img" aria-label="Parallaxe"><rect x="10" y="8" width="340" height="26" rx="8" fill="#2a303d"/><g class="bgst"></g><text x="16" y="-3" fill="#7d8596" font-size="10.5">Himmel mit fernen Hintergrundsternen (bewegen sich nicht)</text><line class="ray" stroke="#f3c96b" stroke-opacity=".55" stroke-dasharray="3 3"/><ellipse cx="180" cy="200" rx="70" ry="22" fill="none" stroke="#fff" stroke-opacity=".2"/><g transform="translate(180 200)">${P('sonne', 7)}</g><text x="180" y="219" fill="#a4abba" font-size="10" text-anchor="middle" ${HALO}>Sonne</text><g class="star"><circle r="4.5" fill="#f0a88a"/><text x="9" y="4" fill="#a4abba" font-size="11">naher Stern</text></g><rect class="span" y="14" height="14" rx="4" fill="#f3c96b" fill-opacity=".3" stroke="#f3c96b" stroke-opacity=".6"/><g class="appg"><circle r="5.5" cy="21" fill="none" stroke="#f0a88a" stroke-width="1.6" stroke-dasharray="2.5 2"/></g><text class="apl" y="47" fill="#f0a88a" font-size="10.5" ${HALO}>hier sehen wir ihn</text><g class="earth">${P('erde', 5, {flat:1})}<text class="elb" y="4" fill="#a4abba" font-size="10" ${HALO}>Erde</text></g><text x="180" y="240" fill="#7d8596" font-size="10.5" text-anchor="middle">Erdbahn (von schräg oben)</text></svg>
  <label class="small mute" for="pxs" style="display:block;margin-top:8px">Abstand des nahen Sterns</label><input id="pxs" type="range" min="0" max="100" value="25">
  <p class="small" data-k="o" style="margin:4px 0 0"></p>`;
  const r = rng(4); el.querySelector('.bgst').innerHTML = Array.from({length: 26}, () => `<circle cx="${(16+r()*328).toFixed(1)}" cy="${(13+r()*16).toFixed(1)}" r="${(r()*1+.6).toFixed(2)}" fill="#fff" opacity=".6"/>`).join('');
  const sl = el.querySelector('#pxs'), star = el.querySelector('.star'), app = el.querySelector('.appg'), apl = el.querySelector('.apl'), ray = el.querySelector('.ray'), sp = el.querySelector('.span'), earth = el.querySelector('.earth'), out = el.querySelector('[data-k="o"]');
  const red = matchMedia('(prefers-reduced-motion: reduce)').matches; let raf, t0 = performance.now(), sy;
  const proj = (ex, ey) => ex + (180 - ex) * (21 - ey) / (sy - ey);
  const ext = y => { sy = y; let lo = 1e9, hi = -1e9; for (let k = 0; k < 120; k++){ const th = k / 120 * 2*Math.PI, p = proj(180 + Math.cos(th)*70, 200 + Math.sin(th)*22); lo = Math.min(lo, p); hi = Math.max(hi, p); } return [lo, hi]; };
  let near = 40; for (let y = 40; y <= 170; y += 1){ const [lo, hi] = ext(y); if (lo >= 22 && hi <= 338) near = y; else break; }
  const setS = () => { const y = near - (near - 80) * sl.value / 100, [lo, hi] = ext(y); star.setAttribute('transform', `translate(180 ${sy})`); sp.setAttribute('x', (lo - 5).toFixed(1)); sp.setAttribute('width', (hi - lo + 10).toFixed(1)); out.textContent = sl.value < 35 ? 'Nah: Der Stern wandert im Lauf eines Jahres deutlich hin und her.' : sl.value < 75 ? 'Weiter weg: Die Verschiebung wird kleiner.' : 'Noch weiter weg: Die Verschiebung schrumpft weiter. Bei echten Sternen ist sie winzig – selbst bei Proxima Centauri nur 0,77 Bogensekunden.'; };
  const f = t => { const th = red ? 0.6 : -(t - t0) / 1000 * 0.9, ex = 180 + Math.cos(th) * 70, ey = 200 + Math.sin(th) * 22, ax = proj(ex, ey);
    earth.setAttribute('transform', `translate(${ex.toFixed(1)} ${ey.toFixed(1)})`); app.setAttribute('transform', `translate(${ax.toFixed(1)} 0)`); const rx45 = ax + (ex - ax) * (47 - 21) / (ey - 21), left = rx45 > ax; apl.setAttribute('text-anchor', left ? 'end' : 'start'); apl.setAttribute('x', (left ? Math.max(100, ax - 6) : Math.min(260, ax + 6)).toFixed(1)); const elb = earth.querySelector('.elb'), rt = ax > ex; elb.setAttribute('x', rt ? -8 : 8); elb.setAttribute('text-anchor', rt ? 'end' : 'start'); ray.setAttribute('x1', ex.toFixed(1)); ray.setAttribute('y1', ey.toFixed(1)); ray.setAttribute('x2', ax.toFixed(1)); ray.setAttribute('y2', 21);
    if (!red) raf = requestAnimationFrame(f); };
  sl.oninput = setS; setS(); f(t0);
  return () => cancelAnimationFrame(raf);
});

/* ---------- Widget: Wettlauf mit dem Licht ---------- */
App.widget('light', el => {
  const T = [['Erde → Mond', 384400, 'erde', 'mond'], ['Sonne → Erde', 149.6e6, 'sonne', 'erde'], ['Erde → Mars (nah)', 54.6e6, 'erde', 'mars'], ['Erde → Mars (fern)', 401e6, 'erde', 'mars'], ['Sonne → Jupiter', 778.5e6, 'sonne', 'jupiter'], ['Sonne → Neptun', 4515e6, 'sonne', 'neptun'], ['Erde → Voyager 1', 25.9e9, 'erde', 'v'], ['Sonne → Proxima Centauri', 4.24*9.4607e12, 'sonne', 'p']];
  el.innerHTML = `<div class="seg" data-k="seg">${T.map((t, i) => `<button data-i="${i}">${t[0]}</button>`).join('')}</div>
  <svg viewBox="0 0 360 96" ${SVGW} role="img" aria-label="Lichtstrahl"><line x1="34" y1="45" x2="326" y2="45" stroke="#fff" stroke-opacity=".15" stroke-dasharray="2 5"/><line class="trail" x1="34" y1="45" y2="45" stroke="#f3c96b" stroke-width="2.5" stroke-linecap="round"/><g class="a"></g><g class="b"></g><circle class="ph" cy="45" r="5" fill="#fff6d8"/><circle class="ph2" cy="45" r="11" fill="#f3c96b" opacity=".25"/></svg>
  <div class="readout"><div><b data-k="clk">0 s</b><span data-k="cl">Uhr</span></div><div><b data-k="tot"></b><span>Gesamtzeit</span></div></div>
  <div class="box b-phy" style="margin:12px 0 0"><div class="bh"><i></i>So rechnet man</div><p data-k="calc" style="font-size:15px"></p></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px"><button class="btn pri" data-k="go">Losschicken</button><button class="btn" data-k="rt">Echtzeit</button></div>`;
  const q = k => el.querySelector(`[data-k="${k}"]`); let sel = 1, raf, real = false;
  const NM = { sonne: 'Sonne', erde: 'Erde', mond: 'Mond', mars: 'Mars', jupiter: 'Jupiter', neptun: 'Neptun', v: 'Voyager 1', p: 'Proxima Cen.' }, ISZ = { sonne: 14, jupiter: 10, neptun: 7.5, erde: 6.5, mars: 5, mond: 3.6 };
  let xa = 34, xb = 326;
  const icon = k => k === 'v' ? `<g><rect x="-3" y="-3" width="6" height="6" fill="#cfd8ea"/><circle cx="-8" cy="0" r="5" fill="none" stroke="#cfd8ea" stroke-width="1.6"/><line x1="3" y1="0" x2="12" y2="-6" stroke="#cfd8ea"/></g>` : k === 'p' ? `<circle r="6" fill="#f0a88a"/>` : P(k, ISZ[k], {flat:1});
  const rad = k => k === 'v' ? 13 : k === 'p' ? 6 : ISZ[k] * (k === 'sonne' ? 1.3 : 1);
  const setup = () => { const t = T[sel], sec = t[1]/C; el.querySelectorAll('[data-k="seg"] button').forEach((b, i) => b.classList.toggle('on', i === sel));
    el.querySelector('.a').innerHTML = `<g transform="translate(22 45)">${icon(t[2])}</g><text x="22" y="86" fill="#a4abba" font-size="10.5" text-anchor="${t[2]==='sonne'?'start':'middle'}" ${t[2]==='sonne'?'dx="-14"':''}>${NM[t[2]]}</text>`; el.querySelector('.b').innerHTML = `<g transform="translate(336 45)">${icon(t[3])}</g><text x="${t[3]==='v'||t[3]==='p'?350:336}" y="86" fill="#a4abba" font-size="10.5" text-anchor="${t[3]==='v'||t[3]==='p'?'end':'middle'}">${NM[t[3]]}</text>`;
    xa = 22 + rad(t[2]) + 11; xb = 336 - rad(t[3]) - 11; el.querySelector('.trail').setAttribute('x1', xa);
    q('tot').textContent = dur(sec); q('clk').textContent = '0 s'; move(0);
    q('calc').innerHTML = `t = s / c = ${bigKm(t[1])} ÷ 299.792 km/s ≈ <b>${fmt(sec, sec < 100 ? 2 : 0)} Sekunden</b> = ${dur(sec)}`;
    const canRT = sec <= 3600; q('rt').disabled = !canRT; q('rt').style.opacity = canRT ? 1 : .4; q('rt').textContent = canRT ? 'In Echtzeit' : 'Nur Zeitraffer'; q('cl').textContent = 'Uhr'; };
  const move = p => { const x = xa + (xb - xa) * p; el.querySelector('.ph').setAttribute('cx', x); el.querySelector('.ph2').setAttribute('cx', x); el.querySelector('.trail').setAttribute('x2', x); };
  const run = rt => { cancelAnimationFrame(raf); const sec = T[sel][1]/C, D = rt || sec < 6 ? sec : 6, t0 = performance.now(), sp = sec / D;
    const fx = sp < 1e3 ? fmt(sp, 0) : sp < 1e6 ? fmt(sp/1e3, 0) + ' Tsd.' : sp < 1e9 ? fmt(sp/1e6, 0) + ' Mio.' : fmt(sp/1e9, 0) + ' Mrd.'; q('cl').textContent = D === sec ? 'Uhr (Echtzeit)' : `Uhr (×${fx})`;
    const f = t => { const p = Math.min(1, (t - t0) / 1000 / D); move(p); q('clk').textContent = dur(p * sec); if (p < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); };
  el.querySelectorAll('[data-k="seg"] button').forEach(b => b.onclick = () => { cancelAnimationFrame(raf); sel = +b.dataset.i; setup(); });
  q('go').onclick = () => run(false); q('rt').onclick = () => run(true);
  setup();
  return () => cancelAnimationFrame(raf);
});

/* ---------- Widget: Kepler-Bahn ---------- */
App.widget('kepler', el => {
  el.innerHTML = `<svg viewBox="0 0 360 230" ${SVGW} role="img" aria-label="Keplerbahn"><g class="wd"></g><ellipse class="orb" fill="none" stroke="#fff" stroke-opacity=".35"/><g class="sun"></g><g class="vx"></g><g class="pl"><circle r="5.5" fill="#a9b8d0"/><circle r="5.5" fill="none" stroke="#fff" stroke-opacity=".25"/><text x="9" y="-6" fill="#a4abba" font-size="10.5" ${HALO}>Planet</text></g><text class="lp" fill="#a4abba" font-size="11" ${HALO}>Perihel</text><text class="la" fill="#a4abba" font-size="11" text-anchor="end" ${HALO}>Aphel</text></svg>
  <label class="small mute" for="kes" style="display:block;margin-top:6px">Wie elliptisch ist die Bahn? Exzentrizität e = <b data-k="e"></b></label><input id="kes" type="range" min="0" max="95" value="50">
  <div class="readout"><div><b data-k="v"></b><span>Tempo gerade (1 = Tempo auf einer Kreisbahn)</span></div><div><b data-k="r"></b><span>Abstand zur Sonne (1 = mittel)</span></div></div>
  <p class="note" style="margin-top:8px">Die farbigen Flächen hat der Planet jeweils in derselben Zeit überstrichen – sie sind alle gleich groß. Zum Vergleich: Erde e = 0,017 · Merkur e = 0,21 · Komet Halley e = 0,97.</p>`;
  const s = el.querySelector('#kes'), q = k => el.querySelector(`[data-k="${k}"]`); const a = 106, cx = 180, cy = 112; let e, b, raf, t0 = performance.now();
  const red = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const solve = M => { let E = M; for (let k = 0; k < 12; k++) E -= (E - e*Math.sin(E) - M) / (1 - e*Math.cos(E)); return E; };
  const pos = M => { const E = solve(M); return [cx + a*Math.cos(E), cy - b*Math.sin(E), 1 - e*Math.cos(E)]; };
  const set = () => { e = s.value/100; b = a*Math.sqrt(1 - e*e); const fx = cx + a*e; q('e').textContent = fmt(e, 2);
    el.querySelector('.orb').setAttribute('cx', cx); el.querySelector('.orb').setAttribute('cy', cy); el.querySelector('.orb').setAttribute('rx', a); el.querySelector('.orb').setAttribute('ry', b.toFixed(1));
    el.querySelector('.sun').innerHTML = `<g transform="translate(${fx.toFixed(1)} ${cy})">${P('sonne', 7)}</g><text x="${fx.toFixed(1)}" y="${cy+22}" fill="#a4abba" font-size="10.5" text-anchor="middle" ${HALO}>Sonne</text>`;
    let w = ''; const N = 12; for (let k = 0; k < N; k++){ let d = `M${fx.toFixed(1)} ${cy}`; for (let j = 0; j <= 10; j++){ const p = pos(2*Math.PI*(k + j/10)/N); d += ` L${p[0].toFixed(1)} ${p[1].toFixed(1)}`; } w += `<path d="${d}Z" fill="${k%2 ? '#8fb7e6' : '#b9a8ea'}" opacity="${k%2 ? .22 : .3}"/>`; }
    el.querySelector('.wd').innerHTML = w;
    const lp = el.querySelector('.lp'), la = el.querySelector('.la'), show = e >= .05; lp.style.display = la.style.display = show ? '' : 'none';
    el.querySelector('.vx').innerHTML = show ? `<circle cx="${cx + a}" cy="${cy}" r="2.2" fill="#eceef3"/><circle cx="${cx - a}" cy="${cy}" r="2.2" fill="#eceef3"/>` : '';
    if (e > .6){ lp.setAttribute('x', cx + a); lp.setAttribute('y', cy - 17); lp.setAttribute('text-anchor', 'middle'); } else { lp.setAttribute('x', cx + a + 6); lp.setAttribute('y', cy + 4); lp.setAttribute('text-anchor', 'start'); } la.setAttribute('x', cx - a - 6); la.setAttribute('y', cy + 4); };
  const f = t => { const M = red ? 1 : ((t - t0)/1000) * 2*Math.PI/7; const p = pos(M); el.querySelector('.pl').setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`);
    q('v').textContent = fmt(Math.sqrt(2/p[2] - 1), 2) + '×'; q('r').textContent = fmt(p[2], 2); if (!red) raf = requestAnimationFrame(f); };
  s.oninput = set; set(); f(t0);
  return () => cancelAnimationFrame(raf);
});

/* ---------- Widget: Rechner T² = a³ ---------- */
App.widget('kepler3', el => {
  const pre = [['Merkur', .387], ['Venus', .723], ['Erde', 1], ['Mars', 1.524], ['Jupiter', 5.203], ['Saturn', 9.537], ['Uranus', 19.19], ['Neptun', 30.07], ['Halley', 17.8]];
  el.innerHTML = `<div class="seg">${pre.map(p => `<button data-a="${p[1]}">${p[0]}</button>`).join('')}</div>
  <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><label for="k3a">Große Halbachse a =</label><input id="k3a" type="text" inputmode="decimal" value="5,203" style="font:inherit;font-size:16px;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px 10px;width:110px"><span>AE</span></div>
  <div class="formula" data-k="f"></div><div class="readout"><div><b data-k="y"></b><span>Umlaufzeit in Jahren</span></div><div><b data-k="d"></b><span>in Tagen</span></div></div>`;
  const inp = el.querySelector('#k3a'), q = k => el.querySelector(`[data-k="${k}"]`);
  const up = () => { const a = Math.max(0.01, parseFloat(String(inp.value).replace(',', '.')) || 0), T = Math.pow(a, 1.5); el.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', +b.dataset.a === a));
    const dec = Math.min(3, ((String(inp.value).replace(',', '.').split('.')[1]) || '').length); q('f').innerHTML = `T = √(a³) = √(${fmt(a, dec)}³) = <b>${fmt(T, 2)}</b>`; q('y').textContent = fmt(T, 2) + ' Jahre'; q('d').textContent = fmt(T*365.25, 0) + ' Tage'; };
  el.querySelectorAll('.seg button').forEach(b => b.onclick = () => { inp.value = b.dataset.a.replace('.', ','); up(); });
  inp.oninput = up; up();
});

/* ---------- Widget: Elektromagnetisches Spektrum ---------- */
App.widget('spectrum', el => {
  const B = [
    ['Radio', 'Zentimeter bis Kilometer', 'kommt größtenteils durch (sehr lange Wellen nicht)', .85, 'Kalten Wasserstoff zwischen den Sternen, Pulsare, Materiestrahlen von Schwarzen Löchern.', 'Radioteleskope wie das 100-Meter-Teleskop Effelsberg in der Eifel', '#8fb7e6'],
    ['Mikrowellen', 'etwa Millimeter bis Zentimeter', 'teilweise', .5, 'Das Nachglühen des Urknalls: die kosmische Hintergrundstrahlung (Woche 11).', 'Satellit Planck, Teleskop ALMA in der chilenischen Atacama-Wüste', '#94d6bf'],
    ['Infrarot', 'etwa 0,00075 bis 1 mm', 'größtenteils blockiert', .25, 'Wärme: Infrarot dringt durch Staubwolken, zeigt entstehende Sterne und sehr ferne, junge Galaxien.', 'James-Webb-Weltraumteleskop', '#e8937a'],
    ['Sichtbares Licht', '380 bis 750 Nanometer', 'kommt durch', 1, 'Sterne, Planeten, Galaxien – das, was auch unser Auge sieht.', 'Hubble, Großteleskope auf Bergen, dein Auge', '#f3c96b'],
    ['Ultraviolett', 'etwa 10 bis 380 nm', 'größtenteils blockiert (Ozon)', .15, 'Sehr heiße, junge Sterne und die äußeren Schichten der Sonne.', 'Hubble (kann auch UV), Sonnenobservatorien im All', '#b9a8ea'],
    ['Röntgen', 'etwa 0,01 bis 10 nm', 'blockiert', 0, 'Millionen Grad heißes Gas, Materie kurz vor dem Sturz in ein Schwarzes Loch, Überreste von Sternexplosionen.', 'Röntgenteleskop Chandra (seit 1999)', '#cfd8ea'],
    ['Gamma', 'kürzer als etwa 0,01 nm', 'blockiert', 0, 'Die heftigsten Explosionen im All: Gammablitze, Supernovae, aktive Galaxienkerne.', 'Fermi-Gammastrahlen-Teleskop (seit 2008)', '#f0a8c8']];
  let wave = 'M10 70'; for (let x = 10; x <= 348; x += .25){ const ph = Math.pow((x - 10) / 340, 2.2) * 95; wave += ` L${x} ${(70 - Math.sin(ph) * 22).toFixed(1)}`; }
  const W = 340 / B.length;
  el.innerHTML = `<svg viewBox="0 0 360 150" ${SVGW} role="img" aria-label="Spektrum">${B.map((b, i) => `<rect class="bd" data-i="${i}" x="${10 + i*W}" y="36" width="${W - 2}" height="68" rx="6" fill="${b[6]}" opacity=".12"/>`).join('')}<path d="${wave}" fill="none" stroke="#eceef3" stroke-width="1.6"/>
  ${B.map((b, i) => `<rect x="${10 + i*W}" y="112" width="${W - 2}" height="10" rx="3" fill="#94d6bf" opacity="${.15 + b[3]*.75}"/>`).join('')}<text x="10" y="138" fill="#7d8596" font-size="10.5">Durchlässigkeit der Erdatmosphäre (hell = kommt durch)</text>
  ${B.map((b, i) => `<text x="${10 + i*W + W/2 - 1}" y="28" fill="#a4abba" font-size="10" text-anchor="middle">${['Radio','Mikro','IR','Licht','UV','Röntgen','Gamma'][i]}</text>`).join('')}<text x="10" y="14" fill="#7d8596" font-size="10">← lange Wellen, wenig Energie</text><text x="350" y="14" fill="#7d8596" font-size="10" text-anchor="end">kurze Wellen, viel Energie →</text></svg>
  <div class="seg">${B.map((b, i) => `<button data-i="${i}">${b[0]}</button>`).join('')}</div>
  <div class="card" data-k="info" style="padding:14px"></div>`;
  const info = el.querySelector('[data-k="info"]');
  const pick = i => { const b = B[i]; el.querySelectorAll('.seg button').forEach((x, k) => x.classList.toggle('on', k === i)); el.querySelectorAll('.bd').forEach((x, k) => x.setAttribute('opacity', k === i ? .55 : .12));
    info.innerHTML = `<h3 style="color:${b[6]}">${b[0]}</h3><p class="small mute" style="margin:2px 0 8px">Wellenlänge ${b[1]} · Atmosphäre: ${b[2]}</p><p style="margin-bottom:6px"><b>Zeigt uns:</b> ${b[4]}</p><p class="small" style="margin:0"><b>Beobachtet mit:</b> ${b[5]}</p>`; };
  el.querySelectorAll('.seg button, .bd').forEach(x => x.addEventListener('click', () => pick(+x.dataset.i)));
  pick(3);
});

/* ---------- Widget: Fingerabdrücke der Elemente ---------- */
App.widget('lines', el => {
  const rgb = w => { let r = 0, g = 0, b = 0; if (w < 440){ r = -(w-440)/60; b = 1; } else if (w < 490){ g = (w-440)/50; b = 1; } else if (w < 510){ g = 1; b = -(w-510)/20; } else if (w < 580){ r = (w-510)/70; g = 1; } else if (w < 645){ r = 1; g = -(w-645)/65; } else r = 1;
    const f = w < 420 ? .35 + .65*(w-380)/40 : w > 680 ? .35 + .65*(700-w)/20 : 1; return `rgb(${Math.round(255*r*f)},${Math.round(255*g*f)},${Math.round(255*b*f)})`; };
  const X = w => 10 + (w - 380) / 320 * 340;
  const S = { 'Wasserstoff': [[410.2],[434.0],[486.1],[656.3]], 'Helium': [[447.1],[471.3],[492.2],[501.6],[587.6],[667.8]], 'Natrium': [[589.0],[589.6]], 'Sonne': [[393.4],[396.8],[410.2],[434.0],[486.1],[517.3],[518.4],[527.0],[589.0],[589.6],[656.3]] };
  const T = { 'Wasserstoff': 'Vier sichtbare Linien – das Muster von Wasserstoff, dem häufigsten Element im Universum.', 'Helium': 'Die gelbe Linie bei 587,6 nm fand man 1868 im Sonnenlicht, bevor jemand Helium auf der Erde kannte.', 'Natrium': 'Zwei gelbe Linien bei 589,0 und 589,6 nm – so eng beieinander, dass sie hier wie eine aussehen. Dasselbe Gelb leuchtet in alten Straßenlaternen.', 'Sonne': 'Im Sonnenlicht fehlen genau die Farben, die Gase in der Sonnenatmosphäre verschlucken. Du erkennst darin Wasserstoff, Natrium, Calcium, Magnesium und Eisen wieder.' };
  let stops = ''; for (let w = 380; w <= 700; w += 10) stops += `<stop offset="${((w-380)/320*100).toFixed(1)}%" stop-color="${rgb(w)}"/>`;
  el.innerHTML = `<div class="seg">${Object.keys(S).map(k => `<button data-k="${k}">${k}</button>`).join('')}</div>
  <svg viewBox="0 0 360 98" ${SVGW} role="img" aria-label="Spektrallinien"><defs><linearGradient id="rbw">${stops}</linearGradient></defs><rect class="bg" x="10" y="8" width="340" height="44" rx="6"/><g class="ln"></g><g class="lb"></g></svg>
  <p class="small" data-k="t" style="margin:8px 0 0"></p>`;
  const pick = k => { el.querySelectorAll('.seg button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); const sun = k === 'Sonne';
    el.querySelector('.bg').setAttribute('fill', sun ? 'url(#rbw)' : '#0b0e14');
    el.querySelector('.ln').innerHTML = S[k].map(([w]) => `<rect x="${(X(w) - 1).toFixed(1)}" y="8" width="${sun ? 1.6 : 2.4}" height="44" fill="${sun ? '#0b0e14' : rgb(w)}" opacity="${sun ? .85 : 1}"/>`).join('');
    const lab = sun ? [[393.4,'Ca'],[410.2,'H'],[434.0,'H'],[486.1,'H'],[517.3,'Mg'],[527.0,'Fe'],[589.0,'Na'],[656.3,'H']] : S[k].filter((x, i, a) => i === 0 || x[0] - a[i-1][0] > 1).map(x => [x[0], fmt(x[0], 0)]);
    /* zu enge Beschriftungen kommen in eine zweite Zeile */
    const rowEnd = [-1e9, -1e9]; const placed = lab.map(([w, t]) => { const x = X(w), hw = t.length * 3 + 2; const r = x - hw > rowEnd[0] ? 0 : x - hw > rowEnd[1] ? 1 : 0; rowEnd[r] = x + hw; return [x, t, r]; });
    el.querySelector('.lb').innerHTML = placed.map(([x, t, r]) => `${r ? `<line x1="${x.toFixed(1)}" y1="53" x2="${x.toFixed(1)}" y2="69" stroke="#a4abba" stroke-opacity=".35"/>` : ''}<text x="${x.toFixed(1)}" y="${r ? 79 : 66}" fill="#a4abba" font-size="10" text-anchor="middle">${t}</text>`).join('') + `<text x="10" y="94" fill="#7d8596" font-size="9.5">380 nm (violett)</text><text x="350" y="94" fill="#7d8596" font-size="9.5" text-anchor="end">700 nm (rot)</text>`;
    el.querySelector('[data-k="t"]').textContent = T[k]; };
  el.querySelectorAll('.seg button').forEach(b => b.onclick = () => pick(b.dataset.k));
  pick('Wasserstoff');
});

/* =================== Inhalte =================== */
App.addWeek({
  n: 1, planet: 'erde',
  intro: 'Bevor wir die Planeten einzeln besuchen, brauchen wir Werkzeuge: ein Gefühl für die riesigen Größen, die richtigen Maßeinheiten, die Lichtgeschwindigkeit, die Schwerkraft – und wie wir überhaupt etwas über so ferne Dinge wissen können.',
  lessons: [
  /* ---------------- Lektion 1 ---------------- */
  { id: 'w1-l1', title: 'Unser Platz im Kosmos', min: 12, lead: 'Von der Erde bis zum Rand des Sichtbaren',
    blocks: [
      { t: 'p', h: `Wenn du einen Brief an jemanden ganz weit draußen schicken wolltest, bräuchte er eine lange Adresse: <b>Erde, Sonnensystem, Milchstraße, Lokale Gruppe, Laniakea-Superhaufen, beobachtbares Universum.</b>` },
      { t: 'p', h: `In dieser Lektion zoomen wir einmal ganz hinaus. Es geht noch nicht um Details, sondern um ein Gefühl für die Größenordnungen, die dich durch den ganzen Kurs begleiten.` },
      { t: 'w', name: 'zoom', cap: 'Tippe auf „Weiter rauszoomen“. Jede Stufe ist so groß, dass die vorige darin winzig wird. Die Bilder sind schematisch.' },
      { t: 'h', h: 'Die Stationen im Einzelnen' },
      { t: 'p', h: `<b>Das Sonnensystem.</b> Die Sonne ist mit 1,39 Millionen km Durchmesser 109-mal so breit wie die Erde und enthält rund 99,86 % der Masse des ganzen Sonnensystems. Alles andere – Planeten, Monde, Asteroiden, Kometen – ist Krümel. Der äußerste Planet, Neptun, ist 30-mal so weit von der Sonne entfernt wie die Erde. Dahinter folgen noch der Kuipergürtel und vermutlich die riesige Oortsche Wolke aus Kometen (Woche 6).` },
      { t: 'p', h: `<b>Die Milchstraße.</b> Unsere Galaxie ist eine flache, sich drehende Scheibe aus 100 bis 400 Milliarden Sternen, rund 100.000 Lichtjahre im Durchmesser. Die Sonne sitzt in einem Nebenarm, etwa 26.000 Lichtjahre vom Zentrum entfernt. Mit rund 230 km/s umrundet sie es einmal in etwa 230 Millionen Jahren.` },
      { t: 'fact', h: `<p>Als die Sonne das letzte Mal an derselben Stelle ihrer Bahn um das Milchstraßenzentrum stand, tauchten auf der Erde gerade die ersten Dinosaurier auf.</p>` },
      { t: 'p', h: `<b>Die Lokale Gruppe.</b> Die Milchstraße hat Nachbarn: über 80 Galaxien, die meisten davon kleine Zwerggalaxien, bilden zusammen die Lokale Gruppe, etwa 10 Millionen Lichtjahre groß. Die größte ist die Andromedagalaxie, 2,5 Millionen Lichtjahre entfernt. Sie gehört zu den fernsten Objekten, die man überhaupt mit bloßem Auge sehen kann.` },
      { t: 'p', h: `<b>Laniakea.</b> Die Lokale Gruppe ist wiederum Teil eines Superhaufens aus rund 100.000 Galaxien, etwa 500 Millionen Lichtjahre groß. Astronomen haben seine Grenzen 2014 bestimmt und ihn Laniakea genannt, hawaiianisch für „unermesslicher Himmel“.` },
      { t: 'p', h: `<b>Das beobachtbare Universum.</b> So weit wir überhaupt sehen können, reicht unser Blick rund 46 Milliarden Lichtjahre in jede Richtung – ein Durchmesser von etwa 93 Milliarden Lichtjahren. Darin stecken nach heutigen Schätzungen einige hundert Milliarden bis etwa zwei Billionen Galaxien. Warum der Radius größer ist als das Alter des Universums (13,8 Milliarden Jahre) mal Lichtgeschwindigkeit, klären wir in Woche 11: Der Raum selbst hat sich in der Zwischenzeit ausgedehnt.` },
      { t: 'vor', h: `<p>Stell dir die Sonne als <b>Fußball</b> vor (22 cm). Dann ist:</p><ul><li>die <b>Erde</b> ein Pfefferkorn (2 mm) in <b>23,6 m</b> Entfernung,</li><li>der <b>Mond</b> ein Sandkorn (0,5 mm), nur 6 cm neben dem Pfefferkorn,</li><li><b>Jupiter</b> eine Murmel (2,3 cm) in 123 m,</li><li><b>Neptun</b> eine Erbse (8 mm) in 713 m,</li><li>der nächste Stern, <b>Proxima Centauri</b>, ein Tischtennisball – über <b>6.300 km</b> entfernt, fast so weit wie von München nach New York.</li></ul><p>Das Weltall besteht vor allem aus einem: Leere.</p>` },
      { t: 'phy', title: 'Zehnerpotenzen', f: '<span style="font-size:.8em">10³ = Tausend · 10⁶ = Million<br>10⁹ = Milliarde · 10¹² = Billion</span>', h: `<p>Astronomen schreiben große Zahlen als Zehnerpotenzen: Die hochgestellte Zahl sagt, wie viele Nullen nach der 1 kommen. Die Erde misst etwa 1,3 · 10⁴ km, das beobachtbare Universum etwa 8,8 · 10²³ km. Der Unterschied ist ein Faktor von rund 10²⁰ – eine 1 mit 20 Nullen.</p><p class="small mute">Achtung, Falle: Das englische „billion“ ist unsere Milliarde, „trillion“ unsere Billion.</p>` },
      { t: 'merk', items: [`Kosmische Adresse: Erde → Sonnensystem → Milchstraße → Lokale Gruppe → Laniakea → beobachtbares Universum.`, `Die Sonne hat 99,86 % der Masse des Sonnensystems.`, `Milchstraße: rund 100.000 Lichtjahre, 100–400 Mrd. Sterne; die Sonne liegt 26.000 Lichtjahre vom Zentrum.`, `Andromeda: nächste große Galaxie, 2,5 Mio. Lichtjahre.`, `Beobachtbares Universum: rund 93 Mrd. Lichtjahre Durchmesser.`] }
    ],
    quellen: [
      { t: 'NASA: Sun Fact Sheet', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html' },
      { t: 'Tully et al. (2014): The Laniakea supercluster of galaxies, Nature', u: 'https://www.nature.com/articles/nature13674' },
      { t: 'Wikipedia: Milchstraße', u: 'https://de.wikipedia.org/wiki/Milchstra%C3%9Fe' },
      { t: 'Wikipedia: Lokale Gruppe', u: 'https://de.wikipedia.org/wiki/Lokale_Gruppe' },
      { t: 'Wikipedia: Beobachtbares Universum', u: 'https://de.wikipedia.org/wiki/Beobachtbares_Universum' }
    ],
    cards: [
      { q: 'Wie lautet unsere „kosmische Adresse“ vom Kleinen zum Großen?', typ: 'reihenfolge', schritte: ['Erde', 'Sonnensystem', 'Milchstraße', 'Lokale Gruppe', 'Laniakea-Superhaufen', 'Beobachtbares Universum'], a: 'Erde → Sonnensystem → Milchstraße → Lokale Gruppe → Laniakea-Superhaufen → beobachtbares Universum', at: 'lange Adresse' },
      { q: 'Wie viel Prozent der Masse des Sonnensystems steckt in der Sonne?', kurz: 'Rund 99,86 %', wahl: ['Rund 75 %', 'Rund 50 %'], a: 'Rund 99,86 %', at: 'rund 99,86 %' },
      { q: 'Wie groß ist die Milchstraße und wie viele Sterne hat sie?', a: 'Scheibe rund 100.000 Lichtjahre, 100 bis 400 Milliarden Sterne', at: '100 bis 400 Milliarden Sternen' },
      { q: 'Wie weit ist die Sonne vom Zentrum der Milchstraße entfernt – und wie lange dauert ein Umlauf?', kurz: 'Rund 26.000 Lichtjahre; ein Umlauf dauert etwa 230 Mio. Jahre', wahl: ['Rund 2.600 Lichtjahre; ein Umlauf dauert etwa 23.000 Jahre', 'Rund 260.000 Lichtjahre; ein Umlauf dauert etwa 2,3 Mrd. Jahre'], a: 'Rund 26.000 Lichtjahre; ein Umlauf dauert etwa 230 Millionen Jahre', at: 'Mit rund 230 km/s' },
      { q: 'Welche große Galaxie ist unser Nachbar – und wie weit ist sie weg?', kurz: 'Die Andromedagalaxie, 2,5 Millionen Lichtjahre', wahl: ['Die Andromedagalaxie, 25.000 Lichtjahre', 'Die Andromedagalaxie, 2,5 Milliarden Lichtjahre'], a: 'Die Andromedagalaxie, 2,5 Millionen Lichtjahre', at: 'Die größte ist die Andromedagalaxie' },
      { q: 'Was ist Laniakea?', a: 'Unser Superhaufen: rund 100.000 Galaxien, etwa 500 Mio. Lichtjahre groß; hawaiianisch für „unermesslicher Himmel“', at: 'unermesslicher Himmel' },
      { q: 'Wie groß ist das beobachtbare Universum?', kurz: 'Rund 93 Milliarden Lichtjahre Durchmesser', wahl: ['Rund 13,8 Milliarden Lichtjahre Durchmesser', 'Rund 1 Milliarde Lichtjahre Durchmesser'], a: 'Rund 93 Milliarden Lichtjahre Durchmesser; es ist 13,8 Milliarden Jahre alt', at: 'Durchmesser von etwa 93 Milliarden' },
      { q: 'Fußball-Modell: Wie weit ist die Erde von der Fußball-Sonne entfernt?', kurz: '23,6 Meter', wahl: ['2,4 Meter', '236 Meter'], a: '23,6 Meter – und sie ist nur ein 2-mm-Pfefferkorn', at: 'Stell dir die Sonne als' }
    ],
    quiz: [
      { q: 'Welche dieser Strukturen ist die größte?', o: ['Die Lokale Gruppe', 'Die Milchstraße', 'Der Laniakea-Superhaufen', 'Das Sonnensystem'], a: 2, e: 'Laniakea enthält rund 100.000 Galaxien, darunter die ganze Lokale Gruppe mit der Milchstraße.' },
      { q: 'Wäre die Sonne ein Fußball, wie weit wäre die Erde entfernt?', o: ['2,4 m', '23,6 m', '236 m', '2,4 km'], a: 1, e: 'Etwa 23,6 m – als 2 mm kleines Pfefferkorn.' },
      { q: 'Wie viele Galaxien gibt es nach heutigen Schätzungen im beobachtbaren Universum?', o: ['Rund 100', 'Rund 100.000', 'Einige hundert Milliarden bis etwa zwei Billionen', 'Genau eine'], a: 2, e: 'Die Schätzungen schwanken, liegen aber zwischen einigen hundert Milliarden und etwa zwei Billionen.' }
    ] },

  /* ---------------- Lektion 2 ---------------- */
  { id: 'w1-l2', title: 'Entfernungen: AE, Lichtjahr, Parsec', min: 13, lead: 'Die drei Maßbänder der Astronomie',
    blocks: [
      { t: 'p', h: `Der nächste Stern ist etwa 40 Billionen Kilometer entfernt – eine 4 mit 13 Nullen. Mit Kilometern kommt man im All nicht weit. Darum haben Astronomen drei größere Maßbänder.` },
      { t: 'h', h: '1. Die Astronomische Einheit (AE)' },
      { t: 'p', h: `Eine AE ist der mittlere Abstand zwischen Erde und Sonne: <b>rund 149,6 Millionen km</b>. Seit 2012 ist sie exakt festgelegt auf 149.597.870,7 km. Die AE ist das Maßband für das Sonnensystem: Man sieht sofort, wie viel weiter ein Planet draußen ist als wir.` },
      { t: 'table', head: ['Planet', 'Abstand zur Sonne', 'Vergleich'], right: [1], rows: [['Merkur', '0,39 AE', 'gut ⅓ des Erdabstands'], ['Venus', '0,72 AE', 'knapp ¾'], ['Erde', '1 AE', '–'], ['Mars', '1,52 AE', 'eineinhalbmal so weit'], ['Jupiter', '5,2 AE', 'gut 5-mal'], ['Saturn', '9,6 AE', 'fast 10-mal'], ['Uranus', '19,2 AE', 'fast 20-mal'], ['Neptun', '30,1 AE', '30-mal']] },
      { t: 'vor', h: `<p>Die Reihenfolge der Planeten merkst du dir mit: <b>M</b>ein <b>V</b>ater <b>e</b>rklärt <b>m</b>ir <b>j</b>eden <b>S</b>onntag <b>u</b>nseren <b>N</b>achthimmel – Merkur, Venus, Erde, Mars, Jupiter, Saturn, Uranus, Neptun.</p><p>Und: Die vier inneren Planeten liegen dicht beieinander. Zwischen Mars und Jupiter klafft eine große Lücke (dort liegt der Asteroidengürtel), danach verdoppeln sich die Abstände grob von Planet zu Planet.</p>` },
      { t: 'w', name: 'walk', cap: 'Im Fußball-Modell (Sonne = 22 cm) wird das Sonnensystem zu einem Spaziergang. Die Planeten sind zur Sichtbarkeit vergrößert gezeichnet, die Strecke ist gestaucht.' },
      { t: 'h', h: '2. Das Lichtjahr (Lj)' },
      { t: 'p', h: `Ein Lichtjahr ist <b>keine Zeit, sondern eine Strecke</b>: die Entfernung, die Licht in einem Jahr zurücklegt. Das sind rund <b>9,46 Billionen km</b> oder etwa 63.000 AE. Entsprechend gibt es Lichtsekunden (knapp 300.000 km), Lichtminuten und Lichtstunden. Die Sonne ist gut 8 Lichtminuten entfernt.` },
      { t: 'table', head: ['Nächste Sterne', 'Entfernung'], right: [1], rows: [['Proxima Centauri', '4,24 Lj'], ['Alpha Centauri A und B', '4,37 Lj'], ['Barnards Stern', '5,96 Lj'], ['Wolf 359', '7,9 Lj'], ['Lalande 21185', '8,3 Lj'], ['Sirius, hellster Stern am Nachthimmel', '8,6 Lj']] },
      { t: 'p', h: `Proxima Centauri gehört zusammen mit Alpha Centauri A und B zum selben Sternsystem – einem Dreifachsystem. Mehr zu Systemen mit mehreren Sonnen in Woche 7.` },
      { t: 'h', h: '3. Das Parsec (pc)' },
      { t: 'p', h: `Profis rechnen meist in Parsec. Der Name kommt von „Parallaxensekunde“ und hängt direkt damit zusammen, <b>wie</b> man Entfernungen zu Sternen misst. Mach einen kleinen Versuch: Streck den Daumen aus und schau abwechselnd mit dem linken und dem rechten Auge. Der Daumen springt vor dem Hintergrund hin und her. Je näher der Daumen, desto größer der Sprung.` },
      { t: 'p', h: `Genau das macht die Erde im Großen: Im Januar und im Juli steht sie auf gegenüberliegenden Seiten ihrer Bahn, 2 AE auseinander. Ein naher Stern scheint sich dadurch vor den viel ferneren Hintergrundsternen ein winziges Stück zu verschieben. Diese Verschiebung heißt <b>Parallaxe</b>.` },
      { t: 'w', name: 'parallax', cap: 'Der nahe Stern selbst steht still. Weil die Erde um die Sonne läuft, schauen wir aber aus wechselnden Richtungen auf ihn. Deshalb sehen wir ihn vor dem Himmelshintergrund an wechselnden Stellen (gestrichelter Kreis). Der gelbe Bereich zeigt, wie weit er im Lauf eines Jahres scheinbar hin und her wandert. Die fernen Hintergrundsterne bleiben dabei praktisch an ihrem Platz. Schiebe den nahen Stern weiter weg: Die scheinbare Wanderung schrumpft.' },
      { t: 'phy', title: 'Parallaxe und Parsec', f: 'd [pc] = 1 / p<br><span style="font-size:.7em">p in Bogensekunden</span>', h: `<p>Eine Bogensekunde ist 1/3600 Grad – so groß erscheint eine 1-Euro-Münze aus rund 5 km Entfernung. Ein Stern mit einer Parallaxe von genau 1 Bogensekunde ist <b>1 Parsec</b> entfernt: <b>3,26 Lichtjahre</b> oder 206.265 AE.</p><p>Beispiel Proxima Centauri: p = 0,768″ → d = 1 / 0,768 = 1,30 pc = 4,24 Lj. Kein Stern außer der Sonne ist so nah, dass seine Parallaxe 1″ erreicht.</p>` },
      { t: 'ges', h: `<p>1838 gelang es Friedrich Wilhelm Bessel in Königsberg als Erstem, die Parallaxe eines Sterns zu messen: 61 Cygni, gut 11 Lichtjahre entfernt. Damit war bewiesen, dass Sterne ferne Sonnen sind. Heute hat die ESA-Raumsonde Gaia (2013–2025) die Parallaxen von weit über einer Milliarde Sternen vermessen und damit die genaueste 3D-Karte der Milchstraße geliefert.</p>` },
      { t: 'merk', items: [`1 AE ≈ 149,6 Mio. km (Erde–Sonne)`, `1 Lichtjahr ≈ 9,46 Billionen km – eine Strecke, keine Zeit`, `1 Parsec = 3,26 Lichtjahre`, `Nächster Stern: Proxima Centauri, 4,24 Lj`, `Je näher ein Stern, desto größer seine Parallaxe`] }
    ],
    quellen: [
      { t: 'IAU-Resolution B2 (2012): Neudefinition der Astronomischen Einheit', u: 'https://www.iau.org/static/resolutions/IAU2012_English.pdf' },
      { t: 'NASA: Planetary Fact Sheet', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' },
      { t: 'ESA: Gaia', u: 'https://www.esa.int/Science_Exploration/Space_Science/Gaia' },
      { t: 'Wikipedia: Parallaxe', u: 'https://de.wikipedia.org/wiki/Parallaxe' },
      { t: 'Wikipedia: Proxima Centauri', u: 'https://de.wikipedia.org/wiki/Proxima_Centauri' },
      { t: 'Wikipedia: Friedrich Wilhelm Bessel', u: 'https://de.wikipedia.org/wiki/Friedrich_Wilhelm_Bessel' }
    ],
    cards: [
      { q: 'Was ist eine Astronomische Einheit (AE)?', a: 'Der mittlere Abstand Erde–Sonne: rund 149,6 Millionen km', at: 'mittlere Abstand zwischen Erde und Sonne' },
      { q: 'Was ist ein Lichtjahr?', kurz: 'Eine Strecke: rund 9,46 Billionen km', wahl: ['Eine Zeitspanne: ein Jahr', 'Eine Strecke: rund 9,46 Milliarden km'], a: 'Eine Strecke (keine Zeit!): die Entfernung, die Licht in einem Jahr zurücklegt – rund 9,46 Billionen km', at: 'keine Zeit, sondern eine Strecke' },
      { q: 'Wie viele Lichtjahre sind 1 Parsec?', kurz: '3,26 Lichtjahre', wahl: ['1 Lichtjahr', '32,6 Lichtjahre'], a: '3,26 Lichtjahre (= 206.265 AE)', at: '3,26 Lichtjahre' },
      { q: 'Eselsbrücke für die Reihenfolge der Planeten?', a: 'Mein Vater erklärt mir jeden Sonntag unseren Nachthimmel: Merkur, Venus, Erde, Mars, Jupiter, Saturn, Uranus, Neptun', at: 'Mein Vater erklärt' },
      { q: 'Welcher Stern ist der Sonne am nächsten – und wie weit ist er weg?', kurz: 'Proxima Centauri, 4,24 Lichtjahre', wahl: ['Sirius, 8,6 Lichtjahre', 'Proxima Centauri, 42 Lichtjahre'], a: 'Proxima Centauri, 4,24 Lichtjahre', at: 'Proxima Centauri' },
      { q: 'Wie weit sind Mars, Jupiter und Neptun von der Sonne entfernt (in AE)?', kurz: 'Mars 1,5 · Jupiter 5,2 · Neptun 30 AE', wahl: ['Mars 3 · Jupiter 10 · Neptun 100 AE', 'Mars 1,1 · Jupiter 2 · Neptun 8 AE'], a: 'Mars 1,5 AE · Jupiter 5,2 AE · Neptun 30 AE', at: '0,39 AE' },
      { q: 'Was ist die Parallaxe?', svg: App.kosmosBild.parallax, a: 'Die scheinbare Verschiebung eines nahen Sterns vor dem Hintergrund, weil die Erde um die Sonne läuft. Je kleiner die Parallaxe, desto weiter weg der Stern.', at: 'Diese Verschiebung heißt' },
      { q: 'Wer maß 1838 als Erster eine Sternparallaxe?', kurz: 'Friedrich Wilhelm Bessel', wahl: ['Johannes Kepler', 'Galileo Galilei'], a: 'Friedrich Wilhelm Bessel (Stern 61 Cygni)', at: 'Friedrich Wilhelm Bessel' }
    ],
    quiz: [
      { q: 'Was ist ein Lichtjahr?', o: ['Eine Zeitspanne', 'Eine Strecke', 'Eine Geschwindigkeit', 'Ein Maß für Helligkeit'], a: 1, e: 'Ein Lichtjahr ist die Strecke, die Licht in einem Jahr zurücklegt.' },
      { q: 'Wie viel weiter als die Erde ist Mars ungefähr von der Sonne entfernt?', o: ['Halb so weit', 'Etwa 1,5-mal so weit', 'Etwa 5-mal so weit', 'Etwa 15-mal so weit'], a: 1, e: 'Mars: 1,52 AE.' },
      { q: 'Ein Stern ist weiter entfernt als ein anderer. Seine Parallaxe ist …', o: ['größer', 'kleiner', 'gleich groß', 'rötlicher'], a: 1, e: 'Wie beim Daumenversuch: Je weiter weg, desto kleiner die Verschiebung.' }
    ] },

  /* ---------------- Lektion 3 ---------------- */
  { id: 'w1-l3', title: 'Licht als Zeitmaschine', min: 12, lead: 'Warum jeder Blick ins All ein Blick in die Vergangenheit ist',
    blocks: [
      { t: 'p', h: `Licht ist das Schnellste, was es gibt: <b>299.792,458 km pro Sekunde</b>, gerundet 300.000 km/s. In einer Sekunde könnte ein Lichtstrahl siebeneinhalbmal um die Erde laufen. Nach Einsteins Relativitätstheorie kann sich nichts, das Information oder Masse transportiert, schneller bewegen.` },
      { t: 'p', h: `Trotzdem ist das Weltall so groß, dass selbst Licht lange unterwegs ist. Und genau das macht Teleskope zu Zeitmaschinen.` },
      { t: 'phy', title: 'Die wichtigste Formel dieser Lektion', f: 't = s / c', h: `<p>Zeit = Strecke geteilt durch Geschwindigkeit. Für die Sonne: t = 149.600.000 km ÷ 299.792 km/s ≈ <b>499 Sekunden = 8 Minuten 19 Sekunden</b>.</p>` },
      { t: 'w', name: 'light', cap: 'Wähle eine Strecke und schick das Licht los. Kurze Strecken laufen in Echtzeit, lange im Zeitraffer.' },
      { t: 'h', h: 'Funkverkehr mit Verzögerung' },
      { t: 'p', h: `Funkwellen sind auch Licht – nur mit anderer Wellenlänge – und genauso schnell. Bei Apollo-Gesprächen mit dem Mond lagen rund 2,6 Sekunden zwischen Frage und frühester Antwort. Zum Mars braucht ein Signal je nach Stellung der Planeten <b>3 bis 22 Minuten</b> – eine Strecke. Darum fährt kein Marsrover per Joystick: Er bekommt Befehle für den ganzen Tag und weicht Hindernissen selbstständig aus.` },
      { t: 'fact', h: `<p>Am 18. November 2026 hat die Raumsonde <b>Voyager 1</b> als erstes menschengemachtes Objekt eine Entfernung von <b>einem Lichttag</b> erreicht: rund 25,9 Milliarden km. Gestartet ist sie 1977. Ein Befehl von der Erde ist jetzt einen ganzen Tag unterwegs – und die Antwort noch einen.</p>` },
      { t: 'h', h: 'Blick in die Vergangenheit' },
      { t: 'p', h: `Weil Licht Zeit braucht, sehen wir nie, wie etwas <b>jetzt</b> ist, sondern wie es <b>war</b>, als das Licht losgeschickt wurde:` },
      { t: 'ul', items: [`Den Mond siehst du so, wie er vor 1,3 Sekunden war.`, `Die Sonne so, wie sie vor gut 8 Minuten war.`, `Proxima Centauri so, wie er vor 4,2 Jahren war.`, `Die Andromedagalaxie so, wie sie vor 2,5 Millionen Jahren war – damals gab es auf der Erde gerade die ersten Vertreter der Gattung Mensch.`, `Die fernsten Galaxien, die das James-Webb-Teleskop findet, so, wie sie wenige hundert Millionen Jahre nach dem Urknall waren.`] },
      { t: 'vor', h: `<p>Würde die Sonne in diesem Moment verschwinden, würden wir es erst nach gut 8 Minuten merken. Erst dann ginge das Licht aus – und erst dann würde die Erde ihre Bahn verlassen, denn auch Schwerkraft breitet sich mit Lichtgeschwindigkeit aus.</p>` },
      { t: 'ges', h: `<p>Lange hielt man Licht für unendlich schnell. 1676 bemerkte der dänische Astronom <b>Ole Rømer</b>, dass die Verfinsterungen des Jupitermonds Io mal früher, mal später eintraten – je nachdem, ob die Erde gerade näher an Jupiter war oder weiter weg. Seine Erklärung: Das Licht braucht für die längere Strecke mehr Zeit. Es war der erste Beweis, dass Licht eine endliche Geschwindigkeit hat.</p>` },
      { t: 'merk', items: [`Lichtgeschwindigkeit c ≈ 300.000 km/s`, `t = s / c`, `Sonne → Erde: 8 min 19 s · Erde → Mond: 1,3 s · Erde → Mars: 3 bis 22 min · Sonne → Neptun: gut 4 h`, `Je weiter wir ins All schauen, desto weiter schauen wir in die Vergangenheit.`] }
    ],
    quellen: [
      { t: 'NIST: Lichtgeschwindigkeit im Vakuum (exakter Wert)', u: 'https://physics.nist.gov/cgi-bin/cuu/Value?c' },
      { t: 'NASA: Voyager', u: 'https://science.nasa.gov/mission/voyager/' },
      { t: 'NASA: Planetary Fact Sheet (Abstände)', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' },
      { t: 'Wikipedia: Ole Rømer', u: 'https://de.wikipedia.org/wiki/Ole_R%C3%B8mer' }
    ],
    cards: [
      { q: 'Wie schnell ist das Licht?', kurz: 'Rund 300.000 km/s', wahl: ['Rund 30.000 km/s', 'Rund 3 Millionen km/s'], a: 'Rund 300.000 km/s (exakt 299.792,458 km/s)', at: '299.792,458 km pro Sekunde' },
      { q: 'Wie lange braucht Licht von der Sonne zur Erde?', kurz: 'Gut 8 Minuten', wahl: ['Gut 8 Sekunden', 'Gut 8 Stunden'], a: '8 Minuten 19 Sekunden (gut 8 Minuten)', at: '8 Minuten 19 Sekunden' },
      { q: 'Wie lange braucht Licht von der Erde zum Mond?', kurz: 'Etwa 1,3 Sekunden', wahl: ['Etwa 13 Sekunden', 'Etwa 8 Minuten'], a: 'Etwa 1,3 Sekunden', at: '1,3 Sekunden' },
      { q: 'Wie lange braucht ein Funksignal zum Mars?', kurz: '3 bis 22 Minuten', wahl: ['3 bis 22 Sekunden', '3 bis 22 Stunden'], a: 'Je nach Stellung der Planeten 3 bis 22 Minuten (eine Strecke)', at: '3 bis 22 Minuten' },
      { q: 'Mit welcher Formel berechnet man die Laufzeit des Lichts?', a: 't = s / c (Zeit = Strecke ÷ Lichtgeschwindigkeit)', at: 't = s / c' },
      { q: 'Was erreichte Voyager 1 am 18. November 2026?', a: 'Als erstes menschengemachtes Objekt eine Entfernung von einem Lichttag (rund 25,9 Mrd. km)', at: 'einem Lichttag' },
      { q: 'Warum ist ein Blick ins All ein Blick in die Vergangenheit?', a: 'Licht braucht Zeit. Wir sehen Objekte so, wie sie waren, als ihr Licht losgeschickt wurde.', at: 'Weil Licht Zeit braucht' },
      { q: 'Wer bewies 1676, dass Licht eine endliche Geschwindigkeit hat – und wie?', kurz: 'Ole Rømer – über die Verfinsterungen des Jupitermonds Io', wahl: ['Isaac Newton – mit einem Prisma', 'Galileo Galilei – mit Laternen auf zwei Hügeln'], a: 'Ole Rømer – über die schwankenden Zeitpunkte der Verfinsterungen des Jupitermonds Io', at: 'Ole Rømer' }
    ],
    quiz: [
      { q: 'Wie lange braucht das Sonnenlicht bis zur Erde?', o: ['8 Sekunden', 'Gut 8 Minuten', 'Gut 8 Stunden', '8 Tage'], a: 1, e: '149,6 Mio. km ÷ 299.792 km/s ≈ 499 s ≈ 8 min 19 s.' },
      { q: 'Warum steuert niemand einen Marsrover live per Joystick?', o: ['Der Rover ist zu langsam', 'Funksignale brauchen je Strecke 3 bis 22 Minuten', 'Funk funktioniert auf dem Mars nicht', 'Es ist verboten'], a: 1, e: 'Bis das Bild ankommt und der Befehl zurück ist, vergehen bis zu 44 Minuten.' },
      { q: 'Das Licht der Andromedagalaxie war 2,5 Millionen Jahre unterwegs. Was sehen wir?', o: ['Andromeda, wie sie heute ist', 'Andromeda, wie sie vor 2,5 Millionen Jahren war', 'Andromeda in 2,5 Millionen Jahren', 'Ein Spiegelbild der Milchstraße'], a: 1, e: 'Wir sehen das Licht, das vor 2,5 Millionen Jahren losgeschickt wurde.' }
    ] },

  /* ---------------- Lektion 4 ---------------- */
  { id: 'w1-l4', title: 'Gravitation und Umlaufbahnen', min: 14, lead: 'Die Kraft, die das Universum zusammenhält',
    blocks: [
      { t: 'p', h: `Die Schwerkraft ist eigentlich die schwächste der vier Grundkräfte der Physik. Ein kleiner Magnet kann eine Büroklammer gegen die Anziehung der ganzen Erde hochheben. Trotzdem beherrscht sie das Weltall: Sie wirkt über unendliche Entfernungen und zieht immer nur an – sie hebt sich nie auf. Bei Planeten, Sternen und Galaxien summiert sie sich zu der Kraft, die alles formt.` },
      { t: 'phy', title: 'Newtons Gravitationsgesetz (1687)', f: 'F = G · m₁ · m₂ / r²', h: `<p>Zwei Massen m₁ und m₂ ziehen sich an. Die Kraft F wächst mit den Massen und sinkt mit dem <b>Quadrat</b> des Abstands r. G ist die Gravitationskonstante, eine winzige Zahl: 6,674 · 10⁻¹¹ N·m²/kg².</p><p>Das Quadrat ist der Clou: <b>doppelter Abstand → nur noch ¼ der Kraft</b>, dreifacher Abstand → 1/9.</p>` },
      { t: 'h', h: 'Warum fällt der Mond nicht herunter?' },
      { t: 'p', h: `Er fällt ständig – und verfehlt die Erde dabei immer wieder. Newton erklärte das mit einem Gedankenexperiment: Schießt man auf einem hohen Berg eine Kanonenkugel waagerecht ab, landet sie ein Stück entfernt. Schießt man schneller, landet sie weiter weg. Ist sie schnell genug, krümmt sich die Erdoberfläche unter ihr genauso schnell weg, wie sie fällt. Sie fällt dann für immer um die Erde herum: Sie ist in einer <b>Umlaufbahn</b>.` },
      { t: 'p', h: `Die Internationale Raumstation ISS fliegt in rund 400 km Höhe mit etwa <b>28.000 km/h</b> und umrundet die Erde in rund 90 Minuten – die Crew erlebt etwa 16 Sonnenaufgänge am Tag. Astronauten schweben dort nicht, weil es keine Schwerkraft gäbe: In 400 km Höhe ist sie noch knapp 90 % so stark wie am Boden. Sie schweben, weil sie gemeinsam mit der Station im freien Fall sind.` },
      { t: 'h', h: 'Die drei Keplerschen Gesetze' },
      { t: 'p', h: `Schon vor Newton hatte Johannes Kepler aus den extrem genauen Beobachtungen des Dänen Tycho Brahe drei Regeln abgeleitet, nach denen sich die Planeten bewegen (1609 und 1619). Newton konnte später zeigen, dass alle drei aus seinem Gravitationsgesetz folgen.` },
      { t: 'p', h: `<b>1. Planeten laufen auf Ellipsen</b>, und die Sonne steht in einem der beiden Brennpunkte. Die meisten Planetenbahnen sind aber fast Kreise. Die Erde ist Anfang Januar am sonnennächsten Punkt (Perihel, rund 147 Mio. km) und Anfang Juli am sonnenfernsten (Aphel, rund 152 Mio. km). Die Jahreszeiten hängen also nicht vom Abstand ab, sondern von der Neigung der Erdachse (Woche 3).` },
      { t: 'p', h: `<b>2. Flächensatz:</b> Die Verbindungslinie Sonne–Planet überstreicht in gleichen Zeiten gleich große Flächen. Daraus folgt: Nahe der Sonne ist ein Planet schneller, weit weg langsamer. Die Erde ist im Januar mit gut 30 km/s etwa 1 km/s schneller als im Juli.` },
      { t: 'w', name: 'kepler', cap: 'Ein Planet auf einer elliptischen Bahn. Verändere die Exzentrizität: Bei 0 ist die Bahn ein Kreis, nahe 1 eine lang gestreckte Ellipse wie bei Kometen.' },
      { t: 'p', h: `<b>3. Je weiter draußen, desto länger das Jahr</b> – und zwar nach einer festen Regel: Das Quadrat der Umlaufzeit T ist proportional zur dritten Potenz der großen Halbachse a (dem mittleren Abstand). Misst man T in Erdjahren und a in AE, gilt ganz einfach <b>T² = a³</b>.` },
      { t: 'phy', title: 'Rechnen mit dem 3. Keplerschen Gesetz', f: 'T² = a³  →  T = √(a³)', h: `<p>Jupiter: a = 5,2 AE → a³ = 140,6 → T = √140,6 ≈ <b>11,9 Jahre</b>. Stimmt mit der Beobachtung überein. Der Komet Halley hat a ≈ 17,8 AE → T ≈ 75 Jahre. Er war zuletzt 1986 in Sonnennähe und kommt 2061 wieder.</p>` },
      { t: 'w', name: 'kepler3', cap: 'Probier es aus: Gib einen mittleren Abstand in AE ein.' },
      { t: 'vor', h: `<p>Deine <b>Masse</b> ist überall gleich – dein <b>Gewicht</b>, also wie stark die Schwerkraft an dir zieht, nicht. Wer auf der Erde 70 kg auf die Waage bringt, würde auf dem Mond nur rund 12 kg anzeigen (⅙), auf dem Mars etwa 27 kg (0,38) und auf Jupiter – könnte man dort stehen – rund 177 kg (2,5-fach).</p>` },
      { t: 'fact', h: `<p>Ein winziges Detail der Merkurbahn passte nie ganz zu Newtons Rechnung: Ihr sonnennächster Punkt wandert langsam ein bisschen zu schnell weiter. Erst Einstein erklärte das 1915 mit seiner Allgemeinen Relativitätstheorie, nach der Masse den Raum selbst krümmt. Mehr dazu bei den Schwarzen Löchern in Woche 8.</p>` },
      { t: 'merk', items: [`F = G · m₁ · m₂ / r²: doppelter Abstand → ¼ der Kraft.`, `Eine Umlaufbahn ist ein Dauerfall, der sein Ziel verfehlt.`, `Kepler 1: Ellipsen, Sonne im Brennpunkt. Kepler 2: nahe der Sonne schneller. Kepler 3: T² = a³.`, `Die Erde ist im Januar der Sonne am nächsten.`] }
    ],
    quellen: [
      { t: 'NASA: Orbits and Kepler’s Laws', u: 'https://science.nasa.gov/resource/orbits-and-keplers-laws/' },
      { t: 'NASA: Earth Fact Sheet (Perihel, Aphel, Bahngeschwindigkeit)', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html' },
      { t: 'NASA: Space Station Facts and Figures', u: 'https://www.nasa.gov/international-space-station/space-station-facts-and-figures/' },
      { t: 'Wikipedia: 1P/Halley', u: 'https://de.wikipedia.org/wiki/1P/Halley' }
    ],
    cards: [
      { q: 'Wie lautet Newtons Gravitationsgesetz – und was passiert bei doppeltem Abstand?', a: 'F = G · m₁ · m₂ / r². Doppelter Abstand → nur noch ¼ der Kraft.', at: 'doppelter Abstand' },
      { q: 'Keplers 1. Gesetz?', a: 'Planeten bewegen sich auf Ellipsen; die Sonne steht in einem Brennpunkt.', at: 'Planeten laufen auf Ellipsen' },
      { q: 'Keplers 2. Gesetz?', svg: App.kosmosBild.kepler, a: 'Flächensatz: In gleichen Zeiten werden gleiche Flächen überstrichen – nahe der Sonne ist ein Planet schneller.', at: 'Flächensatz:' },
      { q: 'Keplers 3. Gesetz (einfache Form)?', kurz: 'T² = a³', wahl: ['T = a²', 'T³ = a²'], a: 'T² = a³ (T in Erdjahren, a in AE)', at: 'T² = a³' },
      { q: 'Warum schweben Astronauten in der ISS?', kurz: 'Sie fallen mit der Station frei um die Erde', wahl: ['Dort oben gibt es keine Schwerkraft', 'Die Station schirmt die Schwerkraft ab'], a: 'Sie sind mit der Station im freien Fall um die Erde. Die Schwerkraft ist dort noch knapp 90 % so stark wie am Boden.', at: 'im freien Fall' },
      { q: 'Wie schnell ist die ISS und wie lange dauert ein Umlauf?', kurz: 'Etwa 28.000 km/h, ein Umlauf in rund 90 Minuten', wahl: ['Etwa 2.800 km/h, ein Umlauf in rund 9 Stunden', 'Etwa 280.000 km/h, ein Umlauf in rund 9 Minuten'], a: 'Etwa 28.000 km/h, ein Umlauf in rund 90 Minuten (in ca. 400 km Höhe)', at: '28.000 km/h' },
      { q: 'Wann ist die Erde der Sonne am nächsten?', kurz: 'Anfang Januar', wahl: ['Anfang Juli', 'Ende März'], a: 'Anfang Januar (Perihel, rund 147 Mio. km). Am fernsten Anfang Juli (rund 152 Mio. km).', at: 'Anfang Januar' },
      { q: 'Wie stark ist die Schwerkraft auf Mond und Mars im Vergleich zur Erde?', kurz: 'Mond etwa ⅙, Mars etwa 0,38', wahl: ['Mond etwa ½, Mars etwa 0,9', 'Mond etwa ⅙, Mars etwa 0,9'], a: 'Mond etwa ⅙, Mars etwa 0,38', at: 'auf dem Mond nur rund 12 kg' },
      { q: 'Wann ist die Erde der Sonne am nächsten (Perihel) und wann am fernsten (Aphel) – und warum ist der Juli trotzdem bei uns der wärmste Monat?', a: 'Perihel Anfang Januar (rund 147 Mio. km), Aphel Anfang Juli (rund 152 Mio. km). Der Abstand schwankt nur um gut 3 % (die Einstrahlung um knapp 7 %); die Jahreszeiten macht die Neigung der Erdachse (rund 23,4°).', at: 'Anfang Januar am sonnennächsten' }
    ],
    quiz: [
      { q: 'Zwei Körper sind plötzlich doppelt so weit voneinander entfernt. Wie stark ziehen sie sich jetzt an?', o: ['Halb so stark', 'Ein Viertel so stark', 'Doppelt so stark', 'Genauso stark'], a: 1, e: 'Die Kraft sinkt mit dem Quadrat des Abstands: (1/2)² = 1/4.' },
      { q: 'Wo ist ein Planet auf seiner Bahn am schnellsten?', o: ['Am sonnenfernsten Punkt', 'Am sonnennächsten Punkt', 'Überall gleich schnell', 'Wenn er hinter der Sonne steht'], a: 1, e: 'Das folgt aus Keplers Flächensatz.' },
      { q: 'Im Januar ist die Erde der Sonne am nächsten. Warum ist bei uns trotzdem Winter?', o: ['Wegen der Neigung der Erdachse', 'Weil die Sonne im Januar schwächer leuchtet', 'Weil der Mond die Sonne abschattet', 'Das stimmt gar nicht'], a: 0, e: 'Die Nordhalbkugel ist im Januar von der Sonne weggeneigt. Der Abstandsunterschied ist dagegen klein (147 vs. 152 Mio. km).' }
    ] },

  /* ---------------- Lektion 5 ---------------- */
  { id: 'w1-l5', title: 'Wie man das All beobachtet', min: 14, lead: 'Licht, Spektren und Teleskope',
    blocks: [
      { t: 'p', h: `Außer einigen hundert Kilo Mondgestein, Meteoriten und einigen Staubproben von Asteroiden und Kometen haben wir nie etwas aus dem All in der Hand gehabt. Fast alles, was wir über Sterne und Galaxien wissen, steckt im <b>Licht</b>, das bei uns ankommt. Die Kunst der Astronomie besteht darin, dieses Licht zum Sprechen zu bringen.` },
      { t: 'phy', title: 'Asteroid, Komet, Meteor – was ist was?', h: `<p>Die Begriffe klingen ähnlich, meinen aber verschiedene Dinge – teils sogar dasselbe Stück in verschiedenen Stadien:</p><ul><li><b>Asteroid:</b> ein Kleinkörper aus Gestein und/oder Metall, der um die Sonne kreist – von wenigen Metern bis zu Hunderten Kilometern groß. Die meisten kreisen im Asteroidengürtel zwischen Mars und Jupiter (Woche 4).</li><li><b>Komet:</b> ein „schmutziger Schneeball“ aus Eis, Staub und Gestein, meist einige Kilometer groß. Kommt er der Sonne nahe, verdampft Eis: Es entstehen eine Gashülle (Koma) und oft ein langer Schweif. Kometen kommen aus dem Kuipergürtel und der fernen Oortschen Wolke (Woche 6).</li><li><b>Meteoroid:</b> ein kleiner Brocken im All, laut Internationaler Astronomischer Union etwa 30 Mikrometer bis 1 Meter groß – meist Bruchstücke von Asteroiden oder Staub, den Kometen verlieren.</li><li><b>Meteor:</b> kein Gegenstand, sondern die Leuchterscheinung, wenn ein Meteoroid in der Lufthülle verglüht – die Sternschnuppe. Sie leuchtet meist in etwa 80 bis 120 km Höhe.</li><li><b>Meteorit:</b> der Rest, der den Sturz übersteht und auf dem Boden landet. Die allermeisten stammen von Asteroiden, einige wenige vom Mond oder vom Mars.</li></ul><p>Die Proben von Asteroiden und Kometen – Staub und kleine Steinchen – haben Raumsonden geholt: <b>Stardust</b> brachte 2006 Staub vom Kometen Wild 2, <b>Hayabusa</b> 2010 winzige Körnchen vom Asteroiden Itokawa, <b>Hayabusa2</b> 2020 rund 5,4 g vom Asteroiden Ryugu und <b>OSIRIS-REx</b> 2023 rund 122 g vom Asteroiden Bennu.</p>` },
      { t: 'h', h: 'Licht ist mehr als das, was wir sehen' },
      { t: 'p', h: `Licht ist eine elektromagnetische Welle. Unser Auge sieht nur einen schmalen Ausschnitt mit Wellenlängen von etwa 380 bis 750 Nanometern (Millionstel Millimeter) – von Violett bis Rot. Längere und kürzere Wellen sind genauso „Licht“, nur unsichtbar: Radiowellen, Mikrowellen und Infrarot auf der einen Seite, Ultraviolett, Röntgen- und Gammastrahlen auf der anderen. Je kürzer die Welle, desto mehr Energie trägt sie.` },
      { t: 'w', name: 'spectrum', cap: 'Tippe auf einen Bereich des Spektrums. Unten siehst du, wie viel davon durch die Erdatmosphäre kommt. Die Grenzen zwischen den Bereichen sind fließend.' },
      { t: 'p', h: `Die Atmosphäre schützt uns vor Röntgen-, Gamma- und dem meisten UV-Licht – gut für uns, schlecht für Astronomen. Darum fliegen viele Teleskope ins All. Ein zweiter Grund: Luftunruhe lässt Sterne flimmern und macht Bilder unscharf.` },
      { t: 'h', h: 'Fingerabdrücke im Licht' },
      { t: 'p', h: `Zerlegt man Licht mit einem Prisma in seine Farben, entsteht ein Spektrum. Darin tauchen feine Linien auf: Jedes chemische Element leuchtet oder schluckt bei ganz bestimmten Wellenlängen – ein unverwechselbarer <b>Fingerabdruck</b>. So lässt sich aus Billionen Kilometern Entfernung ablesen, woraus ein Stern besteht, wie heiß er ist und ob er sich bewegt.` },
      { t: 'w', name: 'lines', cap: 'Die sichtbaren Spektrallinien einiger Elemente – und das Sonnenspektrum, in dem dieselben Linien als dunkle Lücken auftauchen.' },
      { t: 'ges', title: 'Ein Element aus dem All', h: `<p>1814 entdeckte der bayerische Optiker Joseph von Fraunhofer Hunderte dunkle Linien im Sonnenlicht. 1859 erkannten Kirchhoff und Bunsen, dass es Fingerabdrücke chemischer Elemente sind. 1868 fand man bei einer Sonnenfinsternis eine gelbe Linie, die zu keinem bekannten Element passte. Man nannte das neue Element nach dem griechischen Sonnengott Helios: <b>Helium</b>. Auf der Erde wurde es erst 1895 nachgewiesen.</p>` },
      { t: 'p', h: `Bewegt sich ein Stern oder eine Galaxie von uns weg, rutschen alle Linien ein Stück Richtung Rot – <b>Rotverschiebung</b>. Kommt sie auf uns zu, rutschen sie Richtung Blau. Das ist derselbe Effekt wie beim Martinshorn, das tiefer klingt, sobald der Krankenwagen an dir vorbei ist (Doppler-Effekt). Mit der Rotverschiebung wurde entdeckt, dass sich das Universum ausdehnt (Woche 11), und man findet damit Planeten um andere Sterne (Woche 10).` },
      { t: 'h', h: 'Teleskope: Lichteimer' },
      { t: 'p', h: `Ein Teleskop ist vor allem ein Eimer, der Licht sammelt. Je größer seine Öffnung, desto schwächere und fernere Dinge sieht es und desto schärfer kann das Bild werden. 1610 richtete Galileo Galilei ein selbst gebautes Fernrohr mit wenigen Zentimetern Öffnung auf Jupiter und entdeckte dessen vier große Monde. Heute haben Großteleskope Spiegel von 8 bis 10 Metern.` },
      { t: 'table', head: ['Teleskop', 'Seit', 'Spiegel', 'Besonderheit'], rows: [['Hubble', '1990', '2,4 m', 'Erdumlauf in rund 500 km Höhe; sichtbares Licht, UV, nahes Infrarot'], ['James Webb (JWST)', '2021', '6,5 m', 'Infrarot; 1,5 Mio. km von der Erde entfernt; kälter als −220 °C'], ['Vera C. Rubin', '2025', '8,4 m', 'Chile; fotografiert den ganzen Südhimmel alle paar Nächte'], ['ELT', 'im Bau', '39 m', 'Chile; erstes Licht für 2029 geplant – dann das größte optische Teleskop der Welt']] },
      { t: 'fact', h: `<p>Der Spiegel des James-Webb-Teleskops besteht aus 18 sechseckigen, mit Gold beschichteten Segmenten. Gold reflektiert Infrarot besonders gut. Damit das Teleskop seine eigene Wärme nicht „sieht“, schützt es ein fünflagiger Sonnenschild von der Größe eines Tennisplatzes.</p>` },
      { t: 'merk', items: [`Spektrum, von lang nach kurz: Radio, Mikrowellen, Infrarot, sichtbar, UV, Röntgen, Gamma.`, `Spektrallinien sind Fingerabdrücke der Elemente.`, `Rotverschiebung = Objekt entfernt sich; Blauverschiebung = es kommt näher.`, `Weltraumteleskope umgehen die Atmosphäre: Hubble (1990), James Webb (2021, Infrarot).`] }
    ],
    quellen: [
      { t: 'NASA: James Webb Space Telescope', u: 'https://science.nasa.gov/mission/webb/' },
      { t: 'NASA: Hubble Space Telescope', u: 'https://science.nasa.gov/mission/hubble/' },
      { t: 'ESO: Extremely Large Telescope', u: 'https://elt.eso.org/' },
      { t: 'Vera C. Rubin Observatory', u: 'https://rubinobservatory.org/' },
      { t: 'Wikipedia: Fraunhoferlinie', u: 'https://de.wikipedia.org/wiki/Fraunhoferlinie' },
      { t: 'Wikipedia: Helium', u: 'https://de.wikipedia.org/wiki/Helium' },
      { t: 'IAU/IMO: Definitionen von Meteoroid, Meteor und Meteorit', u: 'https://imo.net/definitions-of-terms-in-meteor-astronomy-iau' }
    ],
    cards: [
      { q: 'Nenne das elektromagnetische Spektrum von langen zu kurzen Wellen.', typ: 'reihenfolge', schritte: ['Radio', 'Mikrowellen', 'Infrarot', 'Sichtbares Licht', 'Ultraviolett', 'Röntgen', 'Gamma'], a: 'Radio – Mikrowellen – Infrarot – sichtbares Licht – Ultraviolett – Röntgen – Gamma', at: 'Radiowellen, Mikrowellen und Infrarot' },
      { q: 'Welchen Wellenlängenbereich sieht das menschliche Auge?', kurz: 'Etwa 380 bis 750 Nanometer', wahl: ['Etwa 38 bis 75 Nanometer', 'Etwa 3.800 bis 7.500 Nanometer'], a: 'Etwa 380 bis 750 Nanometer (Violett bis Rot)', at: '380 bis 750 Nanometern' },
      { q: 'Warum schickt man Teleskope ins All?', a: 'Die Atmosphäre blockiert viele Wellenlängen (Röntgen, Gamma, viel UV und Infrarot) und lässt Sterne flimmern.', at: 'Die Atmosphäre schützt uns' },
      { q: 'Was verraten Spektrallinien?', svg: App.kosmosBild.lines, a: 'Sie sind Fingerabdrücke der Elemente: Zusammensetzung, Temperatur und Bewegung eines Objekts', at: 'Fingerabdruck' },
      { q: 'Wo und wann wurde Helium entdeckt?', kurz: '1868 im Sonnenspektrum', wahl: ['1868 in einem Bergwerk', '1920 in einem Meteoriten'], a: '1868 im Sonnenspektrum (benannt nach Helios); auf der Erde erst 1895', at: 'nach dem griechischen Sonnengott' },
      { q: 'Was bedeutet Rotverschiebung?', kurz: 'Das Objekt bewegt sich von uns weg', wahl: ['Das Objekt kommt auf uns zu', 'Das Objekt ist besonders heiß'], a: 'Die Spektrallinien sind zum Roten verschoben: Das Objekt bewegt sich von uns weg.', at: 'Rotverschiebung' },
      { q: 'James-Webb-Teleskop: Start, Spiegel, Wellenlänge?', kurz: '2021 gestartet, 6,5-m-Spiegel, Infrarot', wahl: ['1990 gestartet, 2,4-m-Spiegel, sichtbares Licht', '2021 gestartet, 2,4-m-Spiegel, Röntgenlicht'], a: 'Gestartet am 25.12.2021, 6,5-m-Spiegel aus 18 Goldsegmenten, beobachtet im Infrarot, 1,5 Mio. km von der Erde', at: 'James Webb (JWST)' },
      { q: 'Hubble-Teleskop: Start und Spiegel?', kurz: '1990 gestartet, 2,4-m-Spiegel', wahl: ['2021 gestartet, 6,5-m-Spiegel', '1975 gestartet, 1-m-Spiegel'], a: 'Gestartet 1990, 2,4-m-Spiegel, umkreist die Erde in rund 500 km Höhe', at: '2,4 m' },
      { q: 'Meteoroid, Meteor, Meteorit – was ist was?', a: 'Meteoroid: kleiner Brocken im All. Meteor: die Leuchtspur, wenn er in der Luft verglüht (Sternschnuppe). Meteorit: der Rest, der am Boden ankommt.', at: 'kein Gegenstand, sondern die Leuchterscheinung' },
      { q: 'Was unterscheidet einen Kometen von einem Asteroiden?', a: 'Asteroiden sind aus Gestein und/oder Metall, meist im Gürtel zwischen Mars und Jupiter. Kometen sind eisreich; nahe der Sonne bilden sie eine Koma und oft einen Schweif. Sie kommen aus Kuipergürtel und Oortscher Wolke.', at: 'schmutziger Schneeball' }
    ],
    quiz: [
      { q: 'In welchem Bereich beobachtet das James-Webb-Teleskop vor allem?', o: ['Röntgen', 'Infrarot', 'Radio', 'Gamma'], a: 1, e: 'Infrarot dringt durch Staub und zeigt sehr ferne, stark rotverschobene Galaxien.' },
      { q: 'Woran erkennt man, aus welchen Elementen ein Stern besteht?', o: ['An seiner Helligkeit', 'An seinen Spektrallinien', 'An seiner Entfernung', 'Am Flimmern'], a: 1, e: 'Jedes Element hat ein eigenes Linienmuster.' },
      { q: 'Welche Strahlung kommt praktisch gar nicht durch die Erdatmosphäre?', o: ['Sichtbares Licht', 'Radiowellen', 'Röntgenstrahlung', 'Alle kommen gleich gut durch'], a: 2, e: 'Röntgen- und Gammastrahlen werden komplett abgeschirmt – Röntgenteleskope müssen ins All.' }
    ] }
  ],

  /* Zusätzliche Fragen fürs Wochenquiz */
  quiz: [
    { q: 'Welche Reihenfolge der Planeten (von der Sonne aus) stimmt?', o: ['Merkur, Venus, Erde, Mars, Jupiter, Saturn, Uranus, Neptun', 'Merkur, Venus, Erde, Mars, Saturn, Jupiter, Neptun, Uranus', 'Venus, Merkur, Erde, Mars, Jupiter, Saturn, Uranus, Neptun', 'Merkur, Erde, Venus, Mars, Jupiter, Uranus, Saturn, Neptun'], a: 0, e: 'Mein Vater erklärt mir jeden Sonntag unseren Nachthimmel.' },
    { q: 'Wie lange braucht Sonnenlicht ungefähr bis zum Neptun?', o: ['8 Minuten', 'Gut 4 Stunden', 'Rund 4 Tage', 'Rund 4 Jahre'], a: 1, e: '30 AE × 8,3 Minuten ≈ 250 Minuten ≈ 4,2 Stunden.' },
    { q: 'Ein Planet hat einen mittleren Abstand von 4 AE. Wie lange dauert sein Jahr?', o: ['4 Jahre', '8 Jahre', '16 Jahre', '64 Jahre'], a: 1, e: 'T² = a³ = 64 → T = 8 Jahre.' },
    { q: 'Wie viele Lichtjahre ist 1 Parsec?', o: ['1', '3,26', '9,46', '206.265'], a: 1, e: '1 pc = 3,26 Lj = 206.265 AE.' },
    { q: 'Wie weit ist Jupiter von der Sonne entfernt?', o: ['1,5 AE', '5,2 AE', '9,6 AE', '30 AE'], a: 1, e: 'Rund 778 Mio. km = 5,2 AE.' },
    { q: 'Wo liegt die Sonne in der Milchstraße?', o: ['Genau im Zentrum', 'Rund 26.000 Lichtjahre vom Zentrum, in einem Nebenarm', 'Am äußersten Rand', 'Außerhalb, in einer Zwerggalaxie'], a: 1, e: 'Wir sitzen in einem Seitenarm, etwa auf halbem Weg nach draußen.' }
  ],

  merkzettel: [
    ['Lichtgeschwindigkeit', '≈ 300.000 km/s'],
    ['1 AE (Erde–Sonne)', '≈ 149,6 Mio. km'],
    ['1 Lichtjahr', '≈ 9,46 Bio. km'],
    ['1 Parsec', '3,26 Lj'],
    ['Licht Sonne → Erde', '8 min 19 s'],
    ['Licht Erde → Mond', '1,3 s'],
    ['Nächster Stern (Proxima Centauri)', '4,24 Lj'],
    ['Andromedagalaxie', '2,5 Mio. Lj'],
    ['Milchstraße (Durchmesser)', '≈ 100.000 Lj'],
    ['Sonne – Milchstraßenzentrum', '≈ 26.000 Lj'],
    ['Beobachtbares Universum', '≈ 93 Mrd. Lj'],
    ['Alter des Universums', '13,8 Mrd. Jahre'],
    ['Gravitation', 'F = G·m₁·m₂/r²'],
    ['3. Keplersches Gesetz', 'T² = a³'],
    ['Lichtlaufzeit', 't = s / c']
  ]
});
}
