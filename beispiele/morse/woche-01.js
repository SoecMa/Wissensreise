/* Kurs „Morsen lernen“ – Woche 1: Takt und die ersten Zeichen (K M R S U A)
   Widgets dieser Woche tragen das Präfix „morse-w1-“. Der Morse-Baukasten App.morse steht in content/morse/kurs.js. */
{
const M = App.morse;
const SVGW = 'style="width:100%;max-width:560px;display:block;margin:0 auto;overflow:visible"';
const RED = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = { sun: '#f3c96b', blue: '#8fb7e6', coral: '#e8937a', mint: '#94d6bf', lila: '#b9a8ea', ok: '#8fd3a8', bad: '#ec8f8f', txt: '#eceef3', mute: '#a4abba', dim: '#7d8596', panel: '#2a303d', panel2: '#323947', bg2: '#232834', mark: '#ff8a8a' };
const lab = (x, y, t, o = {}) => `<text x="${x}" y="${y}" fill="${o.c || C.txt}" font-size="${o.s || 10.5}" text-anchor="${o.a || 'middle'}"${o.w ? ` font-weight="${o.w}"` : ''}>${t}</text>`;
const seg = (items, on, k = '') => `<div class="seg"${k ? ` data-seg="${k}"` : ''}>${items.map((t, i) => `<button data-i="${i}"${i === on ? ' class="on"' : ''}>${t}</button>`).join('')}</div>`;
const segOn = (box, i) => box.querySelectorAll('button[data-i]').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
const ms = s => Math.round(s * 1000).toLocaleString('de-DE');
const sec = (s, d = 1) => s.toFixed(d).replace('.', ',');
const pct = q => Math.round(q * 100) + ' %';
const noAudio = () => !(window.AudioContext || window.webkitAudioContext);
const AUDIOHINT = '<p class="note" style="margin:6px 0 0">Ton an? Stell das Handy auf laut (Stummschalter aus).</p>';

/* Einstellungen als aufklappbare Zeile – für alle Trainer gleich */
function settings(host, onChange) {
  host.innerHTML = `<details class="mset" style="margin:4px 0 10px"><summary class="small mute" style="cursor:pointer;list-style:none"><span data-k="sum"></span> <span style="color:${C.sun};white-space:nowrap">⚙ Einstellen</span></summary>
    <div style="padding:8px 2px 2px"><div class="small">Zeichentempo: <b data-k="w"></b></div><input type="range" min="10" max="35" step="1" data-k="rw">
    <div class="small">Pausen wie bei: <b data-k="e"></b></div><input type="range" min="5" max="35" step="1" data-k="re">
    <div class="small">Tonhöhe: <b data-k="h"></b></div><input type="range" min="400" max="900" step="50" data-k="rh">
    <p class="note" style="margin:4px 0 0">Empfehlung zum Start: Zeichen 20 WpM, Pausen wie 12 WpM. Die Pausen später Schritt für Schritt kürzen, bis beide Werte gleich sind.</p></div></details>`;
  const q = k => host.querySelector(`[data-k="${k}"]`);
  const show = () => { const s = M.get(); q('sum').textContent = `Zeichen ${s.wpm} WpM · Pausen wie ${Math.min(s.eff, s.wpm)} WpM · Ton ${s.hz} Hz`; q('w').textContent = s.wpm + ' WpM'; q('e').textContent = Math.min(s.eff, s.wpm) + ' WpM' + (s.eff >= s.wpm ? ' (normale Pausen)' : ''); q('h').textContent = s.hz + ' Hz'; q('rw').value = s.wpm; q('re').max = s.wpm; q('re').value = Math.min(s.eff, s.wpm); q('rh').value = s.hz; };
  q('rw').oninput = e => { const w = +e.target.value, s = M.get(); M.set({ wpm: w, eff: Math.min(s.eff, w) }); };
  q('re').oninput = e => M.set({ eff: +e.target.value });
  q('rh').oninput = e => M.set({ hz: +e.target.value });
  show();
  return M.onSet(() => { show(); if (onChange) onChange(); });
}

/* ---------- Widget: Der Takt – ein Wort als Zeitstrahl in Einheiten ---------- */
App.widget('morse-w1-takt', el => {
  const WORDS = ['A', 'K', 'S', 'MARS', 'AM ARM'], SP = [5, 12, 20];
  let wi = 3, si = 0, raf, cur = null;
  el.innerHTML = seg(WORDS, wi, 'w') + `<svg viewBox="0 0 360 150" ${SVGW} role="img" aria-label="Morsezeichen als Zeitstrahl in Einheiten"><g class="z"></g><line class="ph" x1="0" x2="0" y1="30" y2="96" stroke="${C.mark}" stroke-width="2" opacity="0"/></svg>
    <div style="display:flex;gap:8px;align-items:center;margin-top:6px"><button class="btn pri" data-k="pl" style="flex:none;width:5.4em;padding:10px 6px;white-space:nowrap">▶ Start</button><div style="flex:1">${seg(SP.map(v => v + ' WpM'), si, 's').replace('class="seg"', 'class="seg" style="margin:0"').replace(/<button /g, '<button style="padding:7px 10px;white-space:nowrap" ')}</div></div>
    <div class="readout"><div><b data-k="u"></b><span>Einheiten</span></div><div><b data-k="d"></b><span>Dauer</span></div><div><b data-k="e"></b><span>eine Einheit</span></div></div>${noAudio() ? '<p class="note">Dieses Gerät kann keinen Ton erzeugen.</p>' : ''}`;
  const g = el.querySelector('.z'), ph = el.querySelector('.ph'), q = k => el.querySelector(`[data-k="${k}"]`);
  const X0 = 14, W = 332;
  const draw = () => {
    const word = WORDS[wi], tl = M.timeline(word, { wpm: 1.2, eff: 1.2 }); /* 1,2 WpM → Einheit = 1 s: Zeiten in Einheiten */
    const total = tl.dur, k = Math.min(26, W / total); let s = '';
    /* Einheitenraster */
    for (let i = 0; i <= total; i++) s += `<line x1="${(X0 + i * k).toFixed(1)}" x2="${(X0 + i * k).toFixed(1)}" y1="54" y2="${i % 5 === 0 ? 74 : 70}" stroke="${C.dim}" stroke-width="${i % 5 === 0 ? 1 : .6}"/>`;
    s += `<line x1="${X0}" x2="${(X0 + total * k).toFixed(1)}" y1="70" y2="70" stroke="${C.dim}" stroke-width=".6"/>`;
    const h = Math.max(6, Math.min(14, k * 1.4));
    tl.ev.forEach(e => { s += `<rect x="${(X0 + e.t * k).toFixed(1)}" y="${62 - h}" width="${(e.d * k).toFixed(1)}" height="${h}" rx="${Math.min(h / 2, e.d * k / 2).toFixed(1)}" fill="${C.sun}"/>`; });
    /* Buchstaben über ihren Zeichen, Pausen darunter */
    const T = word; let prev = null;
    for (let i = 0; i < T.length; i++) { if (T[i] === ' ') continue; const ev = tl.ev.filter(e => e.ci === i), a = ev[0].t, b = ev[ev.length - 1].t + ev[ev.length - 1].d;
      s += lab((X0 + (a + b) / 2 * k).toFixed(1), 40, T[i], { s: 13, w: 600 });
      if (prev) { const gap = a - prev.end, x = X0 + (prev.end + gap / 2) * k, col = gap > 5 ? C.coral : C.blue;
        s += `<path d="M${(X0 + prev.end * k + 1).toFixed(1)} 84 H${(X0 + a * k - 1).toFixed(1)}" stroke="${col}" stroke-width="2" stroke-linecap="round"/>` + lab(x.toFixed(1), 98, gap > 5 ? '7' : '3', { c: col, s: 10.5, w: 600 }); }
      prev = { end: b }; }
    /* innere Pausen (1 Einheit) nur zeigen, wenn genug Platz */
    if (k > 7) tl.ev.forEach((e, j) => { const n = tl.ev[j + 1]; if (n && n.ci === e.ci) s += lab((X0 + (e.t + e.d + .5) * k).toFixed(1), 98, '1', { c: C.mute, s: 9.5 }); });
    s += lab(X0, 120, 'Punkt = 1 · Strich = 3 · Pause im Zeichen = 1', { a: 'start', s: 11, c: C.mute });
    s += `<rect x="${X0}" y="128" width="10" height="3" rx="1.5" fill="${C.blue}"/>` + lab(X0 + 14, 133, 'zwischen Zeichen = 3', { a: 'start', s: 11, c: C.blue }) + `<rect x="${X0 + 150}" y="128" width="10" height="3" rx="1.5" fill="${C.coral}"/>` + lab(X0 + 164, 133, 'zwischen Wörtern = 7', { a: 'start', s: 11, c: C.coral });
    g.innerHTML = s;
    const wpm = SP[si], u = M.unit(wpm);
    q('u').textContent = total; q('d').textContent = sec(total * u, 2) + ' s'; q('e').textContent = ms(u) + ' ms';
    return { total, k };
  };
  let geo = draw();
  const stopPlay = () => { cancelAnimationFrame(raf); ph.setAttribute('opacity', 0); q('pl').textContent = '▶ Start'; };
  const anim = () => { if (!cur || M.cur !== cur) { stopPlay(); return; } const t = cur.now() / M.unit(SP[si]); if (t >= 0) { ph.setAttribute('opacity', 1); const x = X0 + Math.min(t, geo.total) * geo.k; ph.setAttribute('x1', x); ph.setAttribute('x2', x); } raf = requestAnimationFrame(anim); };
  q('pl').onclick = () => { if (cur && M.cur === cur) { M.stop(); stopPlay(); return; } const wpm = SP[si]; cur = M.play(WORDS[wi], { wpm, eff: wpm }, () => stopPlay()); if (cur) { q('pl').textContent = '■ Stopp'; if (!RED()) anim(); } };
  el.querySelector('[data-seg="w"]').onclick = e => { const b = e.target.closest('button'); if (!b) return; wi = +b.dataset.i; segOn(e.currentTarget, wi); M.stop(); stopPlay(); geo = draw(); };
  el.querySelector('[data-seg="s"]').onclick = e => { const b = e.target.closest('button'); if (!b) return; si = +b.dataset.i; segOn(e.currentTarget, si); M.stop(); stopPlay(); geo = draw(); };
  return () => { cancelAnimationFrame(raf); if (cur && M.cur === cur) M.stop(); };
});

/* ---------- Widget: Die Tipptaste – eigenen Rhythmus sehen ---------- */
App.widget('morse-w1-taste', el => {
  const SP = [8, 12, 15];
  let si = 1, down = null, els = [], txt = '', tm = null, raf, letter = '', off = 0, lastT = 0, glide = false;
  const REV = {}; Object.keys(M.CODE).forEach(k => { REV[M.CODE[k]] = k; });
  const TID = 'tk' + Math.random().toString(36).slice(2, 8);
  el.innerHTML = seg(SP.map(v => 'Ziel ' + v + ' WpM'), si) + `<svg viewBox="0 0 360 114" ${SVGW} role="img" aria-label="Deine getippten Töne als Balken, darunter K, M und S zum Nachschauen"><defs><clipPath id="${TID}c"><rect x="10" y="30" width="340" height="46"/></clipPath><linearGradient id="${TID}f"><stop offset="0" stop-color="${C.bg2}"/><stop offset="1" stop-color="${C.bg2}" stop-opacity="0"/></linearGradient></defs><g class="z"></g></svg>
    <div class="hand-row" style="display:flex;align-items:center;gap:14px;margin-top:8px"><button data-k="key" aria-label="Morsetaste: gedrückt halten" style="flex:none;width:96px;height:96px;border-radius:50%;border:3px solid ${C.sun};background:${C.panel2};color:${C.sun};font-weight:600;font-size:15px;touch-action:none;user-select:none;-webkit-user-select:none">Taste</button>
    <div style="flex:1;min-width:0"><div class="small mute">Erkannt:</div><div data-k="out" style="font-size:24px;font-weight:600;letter-spacing:.12em;min-height:36px;word-break:break-all"></div><div class="small" data-k="info" style="color:${C.mute}">Halte die Taste kurz für dit, länger für dah.</div></div></div>
    <div style="display:flex;gap:8px;margin-top:10px"><button class="btn" data-k="clr">Löschen</button></div>`;
  const g = el.querySelector('.z'), q = k => el.querySelector(`[data-k="${k}"]`), key = q('key');
  const u = () => M.unit(SP[si]);
  const wOf = (e, k) => Math.max(3, Math.min(70, e.d * k));
  const draw = () => { const now = performance.now(), U = u() * 1000; let s = '';
    /* Raster: Ziel-Länge von Punkt und Strich */
    s += lab(10, 15, 'Ziel:', { a: 'start', s: 11, c: C.mute }) + M.bars('.', 46, 11, 11, 8, C.sun) + lab(62, 15, 'dit', { a: 'start', s: 11, c: C.mute }) + M.bars('-', 90, 11, 11, 8, C.blue) + lab(128, 15, 'dah', { a: 'start', s: 11, c: C.mute }) + lab(350, 15, '1 Einheit = ' + Math.round(U) + ' ms', { a: 'end', s: 11, c: C.mute });
    const k = 11 / U; /* 11 px pro Einheit */
    /* Laufband: alle Töne liegen auf einer durchgehenden Spur; ist sie länger als das Bild, gleitet sie weich nach links, sodass der neueste (und der gerade gehaltene) Ton immer sichtbar bleibt */
    const items = els.map(e => ({ w: wOf(e, k), dah: e.d > 2 * U, gap: e.end ? 16 : 6 }));
    if (down) items.push({ w: wOf({ d: now - down }, k), live: true, gap: 0 });
    /* Rechts bleibt immer Platz für den nächsten Ton (längster Balken 70 px + Abstand): die Spur rückt nach jedem fertigen Ton weich nach, während der gehaltene Ton in den freien Platz hineinwächst */
    let ax = 0, next = 0; items.forEach(it => { it.x = ax; ax += it.w; if (!it.live) next = ax + it.gap; ax += it.gap; });
    const lastEnd = items.length ? items[items.length - 1].x + items[items.length - 1].w : 0;
    /* Die Spur reicht fast bis rechts; ein schmaler Puffer (24 px) nimmt einen neuen Ton auf, bis das Band weich nachgerückt ist */
    const target = Math.max(0, lastEnd + 24 - 340), dt = Math.min(34, Math.max(0, now - lastT)); lastT = now;
    off += (target - off) * (1 - Math.exp(-dt / 110)); if (Math.abs(target - off) < .3 || RED()) off = target;
    off = Math.max(off, lastEnd - 336); glide = off !== target;
    let band = '';
    items.forEach(it => { const x = 10 + it.x - off; if (x + it.w < 0 || x > 360) return; band += `<rect x="${x.toFixed(1)}" y="40" width="${it.w.toFixed(1)}" height="12" rx="6" fill="${it.live ? C.mark : it.dah ? C.blue : C.sun}"/>`; if (!it.live) band += lab((x + it.w / 2).toFixed(1), 68, it.dah ? 'dah' : 'dit', { s: 9.5, c: C.mute }); });
    s += `<g clip-path="url(#${TID}c)">${band}</g>` + (off > 1 ? `<rect x="10" y="30" width="28" height="46" fill="url(#${TID}f)"/>` : '');
    if (!els.length && !down) s += lab(180, 52, 'Hier erscheinen deine Töne.', { s: 11, c: C.dim });
    /* Spickzettel: K, M und S klein unter dem Diagramm; das zuletzt erkannte Zeichen leuchtet grün */
    s += `<line x1="10" x2="350" y1="80" y2="80" stroke="${C.txt}" stroke-opacity=".08"/>`;
    const last = txt.slice(-1);
    ['K', 'M', 'S'].forEach((ch, i) => { const cx = 60 + i * 120, code = M.CODE[ch], uu = 4, w = M.width(code, uu), on = ch === last;
      let px = cx - w / 2 + 8; s += lab((cx - w / 2 - 6).toFixed(1), 97, ch, { s: 14, w: 600, c: on ? C.ok : C.txt });
      code.split('').forEach((e, j) => { if (j) px += uu; const bw = (e === '-' ? 3 : 1) * uu; s += `<rect x="${px.toFixed(1)}" y="90" width="${bw}" height="5" rx="2.5" fill="${e === '-' ? C.blue : C.sun}"/>`; px += bw; });
      s += lab(cx + 4, 110, M.sound(ch), { s: 9.5, c: on ? C.ok : C.mute }); });
    g.innerHTML = s; };
  const ratio = () => { const d = els.filter(e => e.d > 2 * u() * 1000).map(e => e.d), p = els.filter(e => e.d <= 2 * u() * 1000).map(e => e.d); if (!d.length || !p.length) return null; const av = a => a.reduce((x, y) => x + y, 0) / a.length; return av(d) / av(p); };
  const finish = () => { tm = null; if (!letter) return; const ch = REV[letter]; txt += ch || '?'; if (txt.length > 24) txt = txt.slice(-24); letter = ''; if (els.length) els[els.length - 1].end = true;
    q('out').textContent = txt; const r = ratio(); q('info').innerHTML = ch ? `${ch} = ${M.sound(ch)}` + (r ? ` · Strich ≈ ${sec(r)} × Punkt (Ziel: 3)` : '') : 'Unbekanntes Zeichen – nochmal versuchen.'; loop(); };
  const press = e => { e.preventDefault(); if (down) return; try { key.setPointerCapture(e.pointerId); } catch (x) {} clearTimeout(tm); down = performance.now(); M.keyOn(); key.style.background = C.sun; key.style.color = '#1c2029'; loop(); };
  const release = () => { if (!down) return; const d = performance.now() - down; down = null; M.keyOff(); key.style.background = C.panel2; key.style.color = C.sun;
    els.push({ d }); if (els.length > 60) { const k = 11 / (u() * 1000), cut = els.length - 60; els.slice(0, cut).forEach(e => { off -= wOf(e, k) + (e.end ? 16 : 6); }); els = els.slice(-60); off = Math.max(0, off); } letter += d > 2 * u() * 1000 ? '-' : '.'; if (letter.length > 7) letter = letter.slice(-7); loop(); tm = setTimeout(finish, u() * 1000 * 3); };
  const loop = () => { cancelAnimationFrame(raf); draw(); if (down || glide) raf = requestAnimationFrame(loop); };
  key.addEventListener('pointerdown', press); key.addEventListener('pointerup', release); key.addEventListener('pointercancel', release); key.addEventListener('lostpointercapture', release);
  key.addEventListener('contextmenu', e => e.preventDefault());
  el.querySelector('.seg').onclick = e => { const b = e.target.closest('button'); if (!b) return; si = +b.dataset.i; segOn(e.currentTarget, si); draw(); };
  q('clr').onclick = () => { els = []; txt = ''; letter = ''; off = 0; q('out').textContent = ''; q('info').textContent = 'Halte die Taste kurz für dit, länger für dah.'; draw(); };
  draw();
  return () => { cancelAnimationFrame(raf); clearTimeout(tm); M.keyOff(); };
});

/* ---------- Widget: Tempo – PARIS, WpM und Farnsworth ---------- */
App.widget('morse-w1-tempo', el => {
  let wpm = 20, far = false, eff = 10, cur = null, raf;
  el.innerHTML = `<div class="small">Zeichentempo: <b data-k="w"></b></div><input type="range" min="5" max="40" step="1" value="20" data-k="rw">
    ${seg(['Normale Pausen', 'Farnsworth: Pausen dehnen'], 0, 'f')}
    <div data-k="fb" style="display:none"><div class="small">Gesamttempo (mit gedehnten Pausen): <b data-k="e"></b></div><input type="range" min="5" max="20" step="1" value="10" data-k="re"></div>
    <svg viewBox="0 0 360 154" ${SVGW} role="img" aria-label="Das Wort PARIS als Zeitstrahl"><g class="z"></g><line class="ph" x1="0" x2="0" y1="22" y2="74" stroke="${C.mark}" stroke-width="2" opacity="0"/></svg>
    <button class="btn pri" data-k="pl">▶ „PARIS“ abspielen</button>
    <div class="readout"><div><b data-k="dit"></b><span>Punkt (dit)</span></div><div><b data-k="dah"></b><span>Strich (dah)</span></div><div><b data-k="bpm"></b><span>Buchstaben pro Minute</span></div><div><b data-k="par"></b><span>„PARIS“ mit Wortpause</span></div></div>`;
  const g = el.querySelector('.z'), ph = el.querySelector('.ph'), q = k => el.querySelector(`[data-k="${k}"]`);
  const X0 = 14, W = 332, TMAX = 12; /* Zeitachse 0–12 s: bei 5 WpM passt „PARIS “ genau hinein */
  const opts = () => ({ wpm, eff: far ? Math.min(eff, wpm) : wpm });
  const draw = () => { const o = opts(), tl = M.timeline('PARIS', o), word = tl.dur + 7 * tl.fu, k = W / TMAX; let s = '';
    for (let i = 0; i <= TMAX; i++) s += `<line x1="${X0 + i * k}" x2="${X0 + i * k}" y1="80" y2="85" stroke="${C.dim}"/>` + (i % 2 === 0 ? lab(X0 + i * k, 98, i + ' s', { s: 9.5, c: C.mute }) : '');
    s += `<line x1="${X0}" x2="${X0 + W}" y1="80" y2="80" stroke="${C.dim}" stroke-width=".8"/>`;
    /* Pausen zwischen Zeichen hinterlegen: blau, gedehnt = kräftiger */
    const T = 'PARIS'; let prevEnd = null;
    for (let i = 0; i < 5; i++) { const ev = tl.ev.filter(e => e.ci === i), a = ev[0].t, b = ev[ev.length - 1].t + ev[ev.length - 1].d;
      if (prevEnd != null) s += `<rect x="${(X0 + prevEnd * k).toFixed(1)}" y="64" width="${((a - prevEnd) * k).toFixed(1)}" height="5" rx="2.5" fill="${C.blue}" opacity=".9"/>`;
      s += lab((X0 + (a + b) / 2 * k).toFixed(1), 34, T[i], { s: 12, w: 600 }); prevEnd = b; }
    s += `<rect x="${(X0 + tl.dur * k).toFixed(1)}" y="64" width="${(7 * tl.fu * k).toFixed(1)}" height="5" rx="2.5" fill="${C.coral}" opacity=".9"/>`;
    tl.ev.forEach(e => { s += `<rect x="${(X0 + e.t * k).toFixed(1)}" y="44" width="${Math.max(1.2, e.d * k).toFixed(1)}" height="10" rx="${Math.min(5, e.d * k / 2).toFixed(1)}" fill="${C.sun}"/>`; });
    const end = Math.min(X0 + W, X0 + word * k);
    s += `<path d="M${X0} 112 H${end.toFixed(1)}" stroke="${C.mute}" stroke-width="1"/><path d="M${end.toFixed(1)} 108 V116 M${X0} 108 V116" stroke="${C.mute}"/>` + lab(X0, 128, `„PARIS“ mit Wortpause = ${sec(word, 2)} s`, { a: 'start', s: 11, c: C.mute });
    s += `<rect x="${X0}" y="141" width="12" height="5" rx="2.5" fill="${C.blue}"/>` + lab(X0 + 17, 147, 'Pause zwischen Zeichen', { a: 'start', s: 11, c: C.blue }) + `<rect x="${X0 + 175}" y="141" width="12" height="5" rx="2.5" fill="${C.coral}"/>` + lab(X0 + 192, 147, 'Wortpause', { a: 'start', s: 11, c: C.coral });
    g.innerHTML = s;
    q('w').textContent = wpm + ' WpM'; q('e').textContent = Math.min(eff, wpm) + ' WpM';
    q('dit').textContent = ms(tl.u) + ' ms'; q('dah').textContent = ms(3 * tl.u) + ' ms'; q('bpm').textContent = (5 * o.eff); q('par').textContent = sec(word, 2) + ' s';
    return { k };
  };
  let geo = draw();
  const stopPlay = () => { cancelAnimationFrame(raf); ph.setAttribute('opacity', 0); q('pl').textContent = '▶ „PARIS“ abspielen'; };
  const anim = () => { if (!cur || M.cur !== cur) { stopPlay(); return; } const t = cur.now(); if (t >= 0) { const x = X0 + Math.min(t, TMAX) * geo.k; ph.setAttribute('opacity', 1); ph.setAttribute('x1', x); ph.setAttribute('x2', x); } raf = requestAnimationFrame(anim); };
  q('pl').onclick = () => { if (cur && M.cur === cur) { M.stop(); stopPlay(); return; } cur = M.play('PARIS', opts(), () => stopPlay()); if (cur) { q('pl').textContent = '■ Stopp'; if (!RED()) anim(); } };
  q('rw').oninput = e => { wpm = +e.target.value; q('re').max = Math.min(20, wpm); if (eff > wpm) { eff = wpm; q('re').value = eff; } M.stop(); stopPlay(); geo = draw(); };
  q('re').oninput = e => { eff = +e.target.value; M.stop(); stopPlay(); geo = draw(); };
  el.querySelector('[data-seg="f"]').onclick = e => { const b = e.target.closest('button'); if (!b) return; far = b.dataset.i === '1'; segOn(e.currentTarget, far ? 1 : 0); q('fb').style.display = far ? '' : 'none'; if (far && eff > wpm) { eff = Math.min(10, wpm); q('re').value = eff; } M.stop(); stopPlay(); geo = draw(); };
  return () => { cancelAnimationFrame(raf); if (cur && M.cur === cur) M.stop(); };
});

/* ---------- Widget: Gestaltzerfall – dasselbe K in fünf Tempi ---------- */
App.widget('morse-w1-zerfall', el => {
  const SP = [5, 10, 12, 20, 30], TMAX = 2.4, X0 = 58, W = 288;
  let cur = null, raf, on = -1;
  el.innerHTML = `<svg viewBox="0 0 360 ${36 + SP.length * 34}" ${SVGW} role="img" aria-label="Das Zeichen K in fünf Tempi auf einer gemeinsamen Zeitachse"><g class="z"></g><line class="ph" x1="0" x2="0" y1="0" y2="0" stroke="${C.mark}" stroke-width="2" opacity="0"/></svg><p class="note" style="margin:2px 0 0">Tippe eine Zeile an, um sie zu hören.</p>`;
  const g = el.querySelector('.z'), ph = el.querySelector('.ph'), k = W / TMAX;
  const draw = () => { let s = '';
    for (let i = 0; i <= 4; i++) { const t = i * .6, x = X0 + t * k; s += `<line x1="${x}" x2="${x}" y1="14" y2="${22 + SP.length * 34}" stroke="${C.dim}" stroke-width=".5" stroke-dasharray="2 3"/>` + lab(x, 10, sec(t) + ' s', { s: 9.5, c: C.mute }); }
    SP.forEach((w, i) => { const y = 36 + i * 34, tl = M.timeline('K', { wpm: w, eff: w }), sel = on === i;
      s += `<g data-r="${i}" style="cursor:pointer"><rect x="2" y="${y - 15}" width="356" height="30" rx="8" fill="${sel ? C.panel2 : 'transparent'}"/>` + lab(8, y + 4, w + ' WpM', { a: 'start', s: 10.5, c: w < 10 ? C.coral : C.txt, w: 600 });
      tl.ev.forEach(e => { s += `<rect x="${(X0 + e.t * k).toFixed(1)}" y="${y - 5}" width="${(e.d * k).toFixed(1)}" height="10" rx="5" fill="${w < 10 ? C.coral : C.sun}"/>`; });
      s += lab((X0 + tl.dur * k + 6).toFixed(1), y + 4, sec(tl.dur, 2) + ' s', { a: 'start', s: 9.5, c: C.mute }) + '</g>'; });
    g.innerHTML = s; };
  draw();
  const stopPlay = () => { cancelAnimationFrame(raf); ph.setAttribute('opacity', 0); on = -1; draw(); };
  const anim = () => { if (!cur || M.cur !== cur) { stopPlay(); return; } const t = cur.now(), y = 36 + on * 34; if (t >= 0) { const x = X0 + Math.min(t, TMAX) * k; ph.setAttribute('opacity', 1); ph.setAttribute('x1', x); ph.setAttribute('x2', x); ph.setAttribute('y1', y - 12); ph.setAttribute('y2', y + 12); } raf = requestAnimationFrame(anim); };
  g.onclick = e => { const r = e.target.closest('[data-r]'); if (!r) return; const i = +r.dataset.r; M.stop(); cancelAnimationFrame(raf); on = i; draw(); cur = M.play('K', { wpm: SP[i], eff: SP[i] }, () => stopPlay()); if (cur && !RED()) anim(); };
  return () => { cancelAnimationFrame(raf); if (cur && M.cur === cur) M.stop(); };
});

/* ---------- Widget: Hör-Trainer – Zeichen hören und antippen ---------- */
App.widget('morse-w1-drill', (el, p) => {
  const set = (p.set || 'KM').split('');
  let ch = null, last = null, busy = false, run = false, tm = null, sess = [], unsub;
  el.innerHTML = `<div data-k="cards" style="display:grid;grid-template-columns:repeat(${Math.min(set.length, 3)},1fr);gap:8px"></div>
    <div data-k="set"></div>
    <div class="card" style="margin-top:6px;padding:14px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b data-k="st">Hör-Training</b><span class="small mute" data-k="cnt"></span></div>
      <div data-k="fb" style="min-height:44px;font-size:15px;margin:6px 0;color:${C.mute}">Starte und tippe an, welches Zeichen du hörst. Nicht zählen – auf den Klang hören.</div>
      <div data-k="ans" style="display:grid;grid-template-columns:repeat(${Math.min(set.length, 3)},1fr);gap:8px"></div>
      <div style="display:flex;gap:8px;margin-top:10px"><button class="btn pri" data-k="go" style="flex:1">▶ Training starten</button><button class="btn" data-k="rep" disabled>↻ Nochmal</button></div>
      <svg viewBox="0 0 320 36" style="width:100%;display:block;margin-top:10px;overflow:visible"><g data-k="bar"></g></svg>
      <div class="small mute" data-k="per" style="margin-top:4px"></div></div>${AUDIOHINT}`;
  const q = k => el.querySelector(`[data-k="${k}"]`);
  /* Zeichenkarten zum Anhören */
  q('cards').innerHTML = set.map(c => { const code = M.CODE[c], u = Math.min(6, 64 / M.width(code, 1)), w = M.width(code, u);
    return `<button data-c="${c}" style="border:1px solid rgba(255,255,255,.09);background:${C.panel};border-radius:14px;padding:8px 4px;min-height:84px"><div style="font-size:24px;font-weight:600;line-height:1.1">${c}</div><svg viewBox="0 0 80 12" style="width:80px;height:12px;display:block;margin:4px auto">${M.bars(code, 40 - w / 2, 6, u, 6, C.sun)}</svg><div class="small mute">${M.sound(c)}</div></button>`; }).join('');
  q('ans').innerHTML = set.map(c => `<button class="btn" data-a="${c}" style="font-size:20px;font-weight:600;min-height:52px" disabled>${c}</button>`).join('');
  unsub = settings(q('set'));
  const bar = () => { const last20 = sess.slice(-20), n = last20.length, okq = n ? last20.reduce((a, b) => a + b, 0) / n : 0; let s = `<rect x="0" y="8" width="320" height="10" rx="5" fill="${C.panel2}"/>`;
    if (n) s += `<rect x="0" y="8" width="${(320 * okq).toFixed(1)}" height="10" rx="5" fill="${okq >= .9 ? C.ok : C.sun}"/>`;
    s += `<line x1="288" x2="288" y1="4" y2="22" stroke="${C.mint}" stroke-width="1.5"/>` + lab(288, 33, '90 %', { s: 10.5, c: C.mint }) + lab(0, 33, n ? `Letzte ${n}: ${pct(okq)}` : 'Trefferquote der letzten 20', { a: 'start', s: 10.5, c: C.mute });
    q('bar').innerHTML = s;
    q('cnt').textContent = sess.length ? sess.length + ' gehört' : '';
    q('per').innerHTML = set.map(c => { const v = M.quote(c); return `${c}: ${v == null ? '–' : pct(v)}`; }).join(' · ') + ' <span style="opacity:.7">(zählt auch für „Heute trainieren“)</span>';
    if (n >= 20 && okq >= .9) q('st').innerHTML = `<span style="color:${C.ok}">Geschafft: über 90 %!</span>`; };
  const enable = on => el.querySelectorAll('[data-a]').forEach(b => { b.disabled = !on; });
  const next = () => { if (!run) return; ch = M.pick(set, last); last = ch; busy = true; enable(false); q('fb').innerHTML = '<span style="color:' + C.sun + '">♪ hör zu …</span>';
    M.play(ch, {}, stopped => { if (stopped && !run) return; busy = false; enable(true); q('fb').textContent = 'Welches Zeichen war das?'; }); };
  const answer = a => { if (!run || busy || !ch) return; const ok = a === ch; M.rec(ch, ok); if (!ok && M.verwechselt) M.verwechselt(ch, a); sess.push(ok ? 1 : 0); enable(false);
    q('fb').innerHTML = ok ? `<span style="color:${C.ok}">✓ ${ch}</span> <span class="mute">${M.sound(ch)}</span>` : `<span style="color:${C.bad}">✗ Das war ${ch}</span> <span class="mute">(${M.sound(ch)}), nicht ${a}</span>`;
    bar(); const c = ch; ch = null;
    if (!ok) { tm = setTimeout(() => { M.play(c, {}, () => { tm = setTimeout(next, 700); }); }, 500); } else tm = setTimeout(next, 650); };
  q('ans').onclick = e => { const b = e.target.closest('[data-a]'); if (b) answer(b.dataset.a); };
  q('cards').onclick = e => { const b = e.target.closest('[data-c]'); if (!b || run) return; M.play(b.dataset.c); };
  q('go').onclick = () => { if (run) { run = false; clearTimeout(tm); M.stop(); enable(false); q('go').textContent = '▶ Weiter trainieren'; q('rep').disabled = true; q('fb').textContent = 'Pause. Deine Werte sind gespeichert.'; return; }
    run = true; q('go').textContent = '■ Anhalten'; q('rep').disabled = false; next(); };
  q('rep').onclick = () => { if (run && ch && !busy) { busy = true; enable(false); M.play(ch, {}, () => { busy = false; enable(true); }); } };
  bar();
  return () => { run = false; clearTimeout(tm); M.stop(); if (unsub) unsub(); };
});

/* ---------- Widget: Verwechsler – ähnliche Zeichen nebeneinander ---------- */
App.widget('morse-w1-paare', el => {
  const PAIRS = [['K', 'R', 'genau umgekehrt'], ['S', 'U', 'nur das Ende ist anders'], ['A', 'R', 'R hat ein dit mehr'], ['M', 'K', 'gleicher Anfang, K ist länger'], ['U', 'R', 'Strich am Ende oder in der Mitte']];
  let pi = 0, round = 0, okN = 0, target = null, busy = false, tm = null;
  el.innerHTML = seg(PAIRS.map(p => p[0] + ' / ' + p[1]), 0) + `<svg viewBox="0 0 360 120" ${SVGW} role="img" aria-label="Zwei ähnliche Morsezeichen übereinander"><g class="z"></g></svg>
    <div class="card" style="padding:14px;margin-top:6px"><b>Welches von beiden?</b> <span class="small mute" data-k="sc"></span>
      <div data-k="fb" class="small mute" style="min-height:24px;margin:6px 0">10 Runden: Du hörst eins der beiden Zeichen.</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px" data-k="ans"></div>
      <button class="btn pri full" data-k="go" style="margin-top:10px">▶ Duell starten</button></div>`;
  const g = el.querySelector('.z'), q = k => el.querySelector(`[data-k="${k}"]`);
  const draw = () => { const [a, b, why] = PAIRS[pi], ca = M.CODE[a], cb = M.CODE[b], u = 16; let s = '';
    [[a, ca, 34], [b, cb, 78]].forEach(([c, code, y], r) => { const other = r ? ca : cb; let x = 70;
      s += `<g data-p="${c}" style="cursor:pointer"><rect x="6" y="${y - 20}" width="348" height="40" rx="10" fill="${C.panel}"/>` + lab(30, y + 8, c, { s: 22, w: 600 });
      code.split('').forEach((e, j) => { if (j) x += u; const w = (e === '-' ? 3 : 1) * u, diff = other[j] !== e; s += `<rect x="${x}" y="${y - 7}" width="${w}" height="14" rx="7" fill="${diff ? C.coral : C.sun}"/>`; x += w; });
      s += lab(346, y + 4, M.sound(c), { a: 'end', s: 10.5, c: C.mute }) + '</g>'; });
    s += lab(180, 116, `Koralle = hier unterscheiden sie sich · ${why}`, { s: 10, c: C.mute });
    g.innerHTML = s;
    q('ans').innerHTML = [a, b].map(c => `<button class="btn" data-a="${c}" style="font-size:20px;font-weight:600" disabled>${c}</button>`).join(''); };
  const reset = () => { clearTimeout(tm); M.stop(); round = 0; okN = 0; target = null; busy = false; q('sc').textContent = ''; q('fb').textContent = '10 Runden: Du hörst eins der beiden Zeichen.'; q('go').disabled = false; q('go').textContent = '▶ Duell starten'; draw(); };
  const enable = on => el.querySelectorAll('[data-a]').forEach(b => { b.disabled = !on; });
  const next = () => { if (round >= 10) { q('fb').innerHTML = `Ergebnis: <b>${okN} von 10</b>${okN >= 9 ? ' – sicher unterschieden!' : ' – nochmal? Hör auf das ' + (pi === 1 ? 'Ende.' : 'Muster.')}`; q('go').disabled = false; q('go').textContent = '↻ Nochmal'; q('sc').textContent = ''; target = null; return; }
    const pr = PAIRS[pi]; target = pr[Math.random() < .5 ? 0 : 1]; busy = true; enable(false); q('fb').textContent = `Runde ${round + 1} von 10 …`;
    M.play(target, {}, () => { busy = false; enable(true); }); };
  q('ans').onclick = e => { const b = e.target.closest('[data-a]'); if (!b || busy || !target) return; const ok = b.dataset.a === target; round++; if (ok) okN++; M.rec(target, ok); enable(false);
    q('fb').innerHTML = ok ? `<span style="color:${C.ok}">✓ richtig, ${target}</span>` : `<span style="color:${C.bad}">✗ das war ${target}</span>`; q('sc').textContent = `· ${okN} von ${round}`; target = null; tm = setTimeout(next, 800); };
  q('go').onclick = () => { reset(); q('go').disabled = true; q('go').textContent = 'läuft …'; next(); };
  g.onclick = e => { const r = e.target.closest('[data-p]'); if (r && !target) M.play(r.dataset.p); };
  el.querySelector('.seg').onclick = e => { const b = e.target.closest('button'); if (!b) return; pi = +b.dataset.i; segOn(e.currentTarget, pi); reset(); };
  draw();
  return () => { clearTimeout(tm); M.stop(); };
});

/* ---------- Widget: Fünfergruppen – der Koch-Test ---------- */
App.widget('morse-w1-gruppen', el => {
  const ALL = M.KOCH.slice(0, 6);
  let lvl = 6, groups = [], gi = 0, input = '', res = [], busy = false, run = false, wait = false, tm = null, unsub, played = 0;
  el.innerHTML = `<div class="small">Zeichenvorrat (Koch-Stufe):</div>${seg([2, 3, 4, 5, 6].map(n => ALL.slice(0, n).join(' ')), 4, 'l')}<div data-k="set"></div>
    <div class="card" style="padding:14px"><div style="display:flex;justify-content:space-between;gap:8px"><b data-k="hd">5 Gruppen à 5 Zeichen</b><span class="small mute" data-k="gn"></span></div>
      <div data-k="fb" class="small mute" style="min-height:22px;margin:6px 0">Hör eine Gruppe, dann tippe die fünf Zeichen ein. Nicht erkannt? „?“ tippen und weiter – nicht hängen bleiben.</div>
      <div data-k="inp" style="display:flex;gap:6px;justify-content:center;margin:8px 0"></div>
      <div data-k="ans" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px"></div>
      <div style="display:flex;gap:8px;margin-top:10px"><button class="btn pri" data-k="go" style="flex:1">▶ Test starten</button><button class="btn" data-k="rep" disabled>↻ Gruppe nochmal</button></div>
      <div data-k="oh" class="small mute" style="margin-top:10px"></div><div data-k="out"></div></div>
    <h3 style="margin:16px 0 4px">Deine Zeichen</h3><svg viewBox="0 0 360 ${20 + ALL.length * 22}" ${SVGW}><g data-k="st"></g></svg>
    <div style="display:flex;gap:8px;align-items:center;margin-top:6px"><button class="btn" data-k="rs" style="min-height:38px;font-size:14px">Statistik zurücksetzen</button><span class="note">Letzte 20 Antworten je Zeichen, aus allen Übungen dieser Woche.</span></div>${AUDIOHINT}`;
  const q = k => el.querySelector(`[data-k="${k}"]`);
  unsub = settings(q('set'));
  const set = () => ALL.slice(0, lvl);
  const keys = () => { q('ans').innerHTML = set().concat(['?', '⌫']).map(c => `<button class="btn" data-a="${c}" style="font-size:19px;font-weight:600;min-height:48px;padding:6px"${run ? '' : ' disabled'}>${c}</button>`).join(''); };
  const boxes = () => { q('inp').innerHTML = [0, 1, 2, 3, 4].map(i => `<div style="width:42px;height:48px;border-radius:10px;border:1.5px solid ${i === input.length && run ? C.sun : 'rgba(255,255,255,.12)'};display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:600">${input[i] || ''}</div>`).join(''); };
  const stats = () => { let s = ''; ALL.forEach((c, i) => { const v = M.quote(c), e = M.stats()[c], y = 14 + i * 22, act = i < lvl;
      s += lab(14, y + 4, c, { s: 13, w: 600, c: act ? C.txt : C.dim }) + `<rect x="34" y="${y - 5}" width="240" height="10" rx="5" fill="${C.panel2}"/>`;
      if (v != null) s += `<rect x="34" y="${y - 5}" width="${(240 * v).toFixed(1)}" height="10" rx="5" fill="${v >= .9 ? C.ok : v >= .7 ? C.sun : C.coral}"/>`;
      s += `<line x1="${34 + 240 * .9}" x2="${34 + 240 * .9}" y1="${y - 8}" y2="${y + 8}" stroke="${C.mint}" stroke-width="1.2"/>` + lab(282, y + 4, v == null ? 'noch offen' : `${pct(v)} · ${e.n}×`, { a: 'start', s: 10.5, c: C.mute }); });
    q('st').innerHTML = s; };
  const playG = () => { if (!run || gi >= groups.length) return; wait = false; busy = true; q('fb').innerHTML = `<span style="color:${C.sun}">♪ Gruppe ${gi + 1} …</span>`; played++;
    M.play(groups[gi], {}, stopped => { if (stopped && !run) return; busy = false; q('fb').textContent = 'Jetzt eintippen, was du gehört hast.'; }); };
  const finishGroup = () => { const g = groups[gi]; let line = ''; for (let i = 0; i < 5; i++) { const ok = input[i] === g[i]; M.rec(g[i], ok); res.push(ok ? 1 : 0); line += `<span style="display:inline-block;width:20px;text-align:center;font-weight:600;color:${ok ? C.ok : C.bad}">${ok ? g[i] : (input[i] || '·')}</span>`; }
    q('out').innerHTML += `<div style="display:flex;gap:8px;align-items:center;font-size:17px;white-space:nowrap"><span class="small mute" style="width:16px">${gi + 1}</span><span>${line}</span>${input === g ? `<span class="small" style="color:${C.ok}">✓</span>` : `<span class="small mute">→ ${g}</span>`}</div>`;
    stats(); input = ''; gi++; wait = true; clearTimeout(tm); boxes();
    if (gi >= groups.length) { run = false; wait = false; keys(); boxes(); const k = res.reduce((a, b) => a + b, 0) / res.length; q('rep').disabled = true; q('go').textContent = '▶ Neu'; q('gn').textContent = '';
      const nextCh = M.KOCH[lvl]; q('fb').innerHTML = `Ergebnis: <b style="color:${k >= .9 ? C.ok : C.sun}">${pct(k)}</b> richtig. ` + (k >= .9 ? (lvl < 6 ? `Bereit für das nächste Zeichen: ${M.KOCH[lvl]}.` : `Stark! Nächste Woche kommt ${nextCh} dazu.`) : 'Unter 90 %: auf dieser Stufe weiterüben – das ist normal und gehört dazu.'); return; }
    q('gn').textContent = `Gruppe ${gi + 1} von 5`; tm = setTimeout(playG, 700); };
  q('ans').onclick = e => { const b = e.target.closest('[data-a]'); if (!b || !run || wait) return; const a = b.dataset.a; if (a === '⌫') { input = input.slice(0, -1); boxes(); return; } if (input.length >= 5) return; input += a; boxes(); if (input.length === 5) { M.stop(); finishGroup(); } };
  q('go').onclick = () => { clearTimeout(tm); M.stop(); const s = set(); groups = [...Array(5)].map(() => { let g = '', l = null; for (let i = 0; i < 5; i++) { l = M.pick(s, l); g += l; } return g; });
    gi = 0; input = ''; res = []; run = true; wait = false; q('out').innerHTML = ''; q('oh').textContent = 'Deine Eingabe → gesendet'; q('rep').disabled = false; q('go').textContent = '↻ Neu'; q('gn').textContent = 'Gruppe 1 von 5'; keys(); boxes(); playG(); };
  q('rep').onclick = () => { if (run && !busy) playG(); };
  q('rs').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { M.resetStats(); stats(); b.textContent = 'Zurückgesetzt'; delete b.dataset.sure; } else { b.dataset.sure = 1; b.textContent = 'Wirklich? Nochmal tippen'; } };
  el.querySelector('[data-seg="l"]').onclick = e => { const b = e.target.closest('button'); if (!b) return; lvl = +b.dataset.i + 2; segOn(e.currentTarget, lvl - 2); run = false; clearTimeout(tm); M.stop(); input = ''; q('go').textContent = '▶ Test starten'; q('rep').disabled = true; q('gn').textContent = ''; q('out').innerHTML = ''; keys(); boxes(); stats(); };
  keys(); boxes(); stats();
  return () => { run = false; clearTimeout(tm); M.stop(); if (unsub) unsub(); };
});

/* ================= Inhalte ================= */
App.addWeek({
  kurs: 'morse', n: 1,
  intro: 'Morsen ist eine Fertigkeit wie ein Instrument: Man lernt es nicht durch Lesen, sondern durch Hören und Üben. In dieser Woche lernst du den Takt, nach dem jedes Morsezeichen gebaut ist, wie man das Tempo misst, warum du von Anfang an schnelle Zeichen hörst – und deine ersten sechs Zeichen: K, M, R, S, U und A. Jede Lektion endet mit einer Übung; plane dafür ein paar Minuten extra ein.',
  lessons: [
  /* ---------------- Lektion 1 ---------------- */
  { id: 'morse-w1-l1', title: 'Morsen ist Rhythmus', min: 13, lead: 'Kurz, lang und die richtigen Pausen',
    blocks: [
      { t: 'p', h: `Ein Morsezeichen besteht aus nur zwei Bausteinen: einem <b>kurzen</b> und einem <b>langen</b> Ton. Geschrieben sieht das aus wie Punkt und Strich – das A ist „·–“, das K „–·–“. Mehr braucht es nicht, um jeden Buchstaben, jede Ziffer und die wichtigsten Satzzeichen zu übertragen. Ob als Ton im Funkgerät, als Lichtblitz einer Lampe oder als Klopfen an einer Wand: Das Prinzip bleibt dasselbe.` },
      { t: 'p', h: `Das Entscheidende ist aber nicht, <i>welche</i> Töne kommen, sondern <b>wie lang</b> sie sind und wie lang die <b>Pausen</b> dazwischen. Morsecode ist Rhythmus. Ein Ohr, das den Rhythmus kennt, erkennt ein Zeichen so schnell wie du ein gesprochenes Wort erkennst – ohne nachzuzählen.` },
      { t: 'h', h: 'Fünf Regeln für den Takt' },
      { t: 'p', h: `Alles wird in einer gemeinsamen Zeiteinheit gemessen, der Länge eines Punkts. Die internationale Norm der Fernmeldeunion ITU legt fest: Ein <b>Strich ist drei Punkte lang</b>. Die Pause zwischen den Teilen eines Zeichens dauert <b>eine Einheit</b>, die Pause zwischen zwei Zeichen <b>drei Einheiten</b>, die Pause zwischen zwei Wörtern <b>sieben Einheiten</b>. Kurz: 1 – 3 – 1 – 3 – 7.` },
      { t: 'w', name: 'morse-w1-takt', cap: 'Ein Wort als Zeitstrahl: Jeder Strich der Skala ist eine Einheit. Gelb sind die Töne, darunter die Pausen zwischen den Zeichen (blau, 3) und Wörtern (koralle, 7). Wähle ein Tempo und hör dir an, wie dasselbe Muster langsam und schnell klingt.' },
      { t: 'p', h: `Wichtig: Die Norm legt nur das <b>Verhältnis</b> fest, nicht die Dauer. Wie lang eine Einheit wirklich ist, hängt vom Tempo ab – darum geht es in der nächsten Lektion. Bei 20 Wörtern pro Minute dauert ein Punkt gerade einmal 60 Millisekunden, das ganze K etwa eine halbe Sekunde.` },
      { t: 'h', h: 'Dit und dah: Morse als Klang' },
      { t: 'p', h: `Funker sprechen Morsezeichen nicht als „Punkt, Strich“ aus, sondern als Laute: Der kurze Ton heißt <b>dit</b>, der lange <b>dah</b>. Steht ein kurzer Ton nicht am Ende, wird er zu einem knappen <b>di</b>. Das K klingt also „<b>dah-di-dah</b>“, das A „di-dah“, das S „di-di-dit“. Das ist mehr als eine Spielerei: Wer sich die Zeichen als Klang einprägt, hört sie später direkt. Wer sie als Bild aus Punkten und Strichen lernt, muss im Kopf erst übersetzen – und das ist bei schnellem Tempo zu langsam.` },
      { t: 'vor', h: `<p>Denk an das Klingeln deines Telefons oder an den Anfang eines bekannten Lieds: Du erkennst es nach einem Augenblick, ohne die Töne zu zählen. Genau so sollst du am Ende ein K erkennen – als kleines Motiv „dah-di-dah“. Darum zeigt dieser Kurs die Zeichen zwar auch als Balken, trainiert aber immer mit dem Ohr.</p>` },
      { t: 'h', h: 'Selbst getippt' },
      { t: 'p', h: `Probier aus, wie sich der Rhythmus in der Hand anfühlt. Die Taste unten wertet deine Töne aus: Ein kurzer Druck wird zum dit, ein Druck von mehr als zwei Einheiten zum dah. Nach einer Pause von drei Einheiten gilt das Zeichen als fertig und wird erkannt. Versuch ein K, ein M und ein S. Das Geben mit der Taste lernst du in Woche 6 richtig; hier geht es nur ums Gefühl für 1 zu 3.` },
      { t: 'w', name: 'morse-w1-taste', cap: 'Eine Tipptaste mit Ton: Halte den Knopf gedrückt. Gelb = als dit erkannt, blau = als dah erkannt. Das Ziel-Tempo legt fest, wie lang eine Einheit ist; erkannt wird ein Zeichen nach einer Pause von drei Einheiten.' },
      { t: 'h', h: 'Woher der Code kommt' },
      { t: 'p', h: `Der Amerikaner <b>Samuel Morse</b>, eigentlich Maler, baute 1837 einen elektromagnetischen Schreibtelegrafen. Sein erster Code kannte nur die zehn Ziffern; Wörter mussten über eine Codetabelle in Zahlen übersetzt werden. Sein Mitarbeiter <b>Alfred Vail</b> entwickelte ab 1838 einen Code mit Buchstaben. Am <b>24. Mai 1844</b> lief auf der ersten Linie von Washington nach Baltimore die berühmte Nachricht „What hath God wrought“ („Was hat Gott gewirkt“).` },
      { t: 'ges', title: 'Gezählte Bleibuchstaben', h: `<p>Damit häufige Buchstaben schnell gehen, bekamen sie kurze Zeichen: E ist ein einziger Punkt, T ein einziger Strich. Um herauszufinden, welche Buchstaben im Englischen häufig sind, zählte Vail der Überlieferung nach die Bleilettern im Setzkasten einer Zeitungsdruckerei in Morristown, New Jersey.</p>` },
      { t: 'p', h: `Der heute gebräuchliche Code ist allerdings nicht mehr ganz der amerikanische. 1848 überarbeitete ihn <b>Friedrich Clemens Gerke</b> für die Telegrafenlinie Hamburg–Cuxhaven. Er vereinfachte ihn deutlich: Die verschieden langen Pausen innerhalb der Zeichen fielen weg, und es blieben im Wesentlichen zwei Tonlängen. Seine Fassung setzte sich in Europa durch und wurde <b>1865</b> beim Internationalen Telegrafenkongress in Paris vereinheitlicht. Gültig ist heute die Empfehlung <b>ITU-R M.1677-1</b> von 2009.` },
      { t: 'merk', items: [`Morsezeichen bestehen aus kurzen (dit) und langen (dah) Tönen.`, `Takt: Punkt 1, Strich 3, Pause im Zeichen 1, zwischen Zeichen 3, zwischen Wörtern 7 Einheiten.`, `Festgelegt ist nur das Verhältnis; die Länge der Einheit bestimmt das Tempo.`, `Zeichen als Klang lernen („dah-di-dah“), nicht als Bild aus Punkten und Strichen.`, `Morse (Telegraf, 1837) und Vail (Buchstabencode, ab 1838); Gerke 1848; international seit 1865.`] }
    ],
    quellen: [
      { t: 'ITU-R M.1677-1: International Morse code', u: 'https://www.itu.int/rec/R-REC-M.1677-1-200910-I/en' },
      { t: 'ITU-R M.1677-0 (PDF): Zeichen und Abstände', u: 'https://www.itu.int/dms_pubrec/itu-r/rec/m/R-REC-M.1677-0-200405-S!!PDF-E.pdf' },
      { t: 'Wikipedia: Morsecode', u: 'https://de.wikipedia.org/wiki/Morsecode' },
      { t: 'Wikipedia (en): Morse code', u: 'https://en.wikipedia.org/wiki/Morse_code' },
      { t: 'Library of Congress: What Hath God Wrought? (24. Mai 1844)', u: 'https://www.loc.gov/item/today-in-history/may-24/' },
      { t: 'morsecode.world: Morse Code Timing', u: 'https://morsecode.world/international/timing/' }
    ],
    cards: [
      { q: 'Wie lang ist ein Strich im Vergleich zu einem Punkt?', kurz: 'Drei Punkte lang', wahl: ['Zwei Punkte lang', 'Fünf Punkte lang'], a: 'Drei Punkte (drei Einheiten) lang.', svg: App.morseBild.zeit('A', { marks: 'elemente', legende: 'Punkt = 1 · Strich = 3 Einheiten' }), at: 'Strich ist drei Punkte lang' },
      { q: 'Wie lang sind die drei Pausenarten im Morsecode?', kurz: '1 · 3 · 7 Einheiten', wahl: ['1 · 2 · 3 Einheiten', '1 · 5 · 10 Einheiten'], a: 'Im Zeichen 1, zwischen Zeichen 3, zwischen Wörtern 7 Einheiten.', svg: App.morseBild.zeit('AM ARM', { legende: 'zwischen Zeichen 3 · Wörtern 7' }), at: 'sieben Einheiten' },
      { q: 'Was legt die Norm fest – die Dauer oder das Verhältnis?', a: 'Nur das Verhältnis. Wie lang eine Einheit ist, bestimmt das Tempo.', kurz: 'Nur das Verhältnis der Längen', wahl: ['Nur die Dauer in Millisekunden', 'Dauer und Verhältnis zugleich'], at: 'Verhältnis' },
      { q: 'Wie spricht man K als Klang?', kurz: 'dah-di-dah', wahl: ['di-dah-dit', 'dah-dah'], a: 'dah-di-dah', svg: App.morseBild.zeit('K', { marks: 'silben' }), at: 'dah-di-dah' },
      { q: 'Warum soll man Morsezeichen als Klang und nicht als Bild lernen?', kurz: 'Klänge erkennt man direkt, ohne Übersetzen', wahl: ['Weil das Hören leiser und unauffälliger ist', 'Weil man so die Taste nicht mehr braucht'], a: 'Weil man Klänge direkt erkennt; ein Bild aus Punkten und Strichen muss man erst übersetzen – das ist bei schnellem Tempo zu langsam.', at: 'im Kopf erst übersetzen' },
      { q: 'Warum ist das E nur ein einziger Punkt?', kurz: 'Häufige Buchstaben bekamen kurze Zeichen', wahl: ['E war der erste Buchstabe des ersten Telegramms', 'Vokale bekamen grundsätzlich die kürzesten Zeichen'], a: 'Häufige Buchstaben bekamen kurze Zeichen, damit das Senden schnell geht; E ist im Englischen der häufigste.', at: 'E ist ein einziger Punkt' },
      { q: 'Was änderte Gerke 1848 am Code?', a: 'Er vereinfachte ihn: keine verschieden langen Pausen mehr innerhalb der Zeichen, im Wesentlichen zwei Tonlängen – Grundlage des internationalen Codes.', at: 'Friedrich Clemens Gerke' },
      { q: 'Welche Nachricht lief am 24. Mai 1844 von Washington nach Baltimore?', kurz: '„What hath God wrought“', wahl: ['„SOS“', '„Mr. Watson, come here“'], a: '„What hath God wrought“ – „Was hat Gott gewirkt“.', at: 'What hath God wrought' }
    ],
    quiz: [
      { q: 'Wie lang ist die Pause zwischen zwei Wörtern?', o: ['3 Einheiten', '5 Einheiten', '7 Einheiten', '10 Einheiten'], a: 2, e: 'Sieben Einheiten; zwischen Zeichen sind es drei.' },
      { q: 'Wie klingt ein kurzer Ton mitten in einem Zeichen?', o: ['dit', 'di', 'dah', 'da'], a: 1, e: 'Nur am Ende eines Zeichens sagt man „dit“, davor ein knappes „di“.' },
      { q: 'Welche Norm beschreibt den internationalen Morsecode heute?', o: ['DIN 5009', 'ITU-R M.1677-1', 'ISO 8601', 'IEEE 754'], a: 1, e: 'Die Empfehlung der Internationalen Fernmeldeunion von 2009.' }
    ] },

  /* ---------------- Lektion 2 ---------------- */
  { id: 'morse-w1-l2', title: 'Wie schnell ist schnell?', min: 12, lead: 'Wörter pro Minute, das Wort PARIS und gedehnte Pausen',
    blocks: [
      { t: 'p', h: `Im Morsen gibt man das Tempo in <b>Wörtern pro Minute</b> an, kurz <b>WpM</b> (englisch wpm). Aber Wörter sind verschieden lang – „E“ ist viel kürzer als „SCHIFFFAHRT“. Deshalb hat man sich auf ein Normwort geeinigt: <b>PARIS</b>.` },
      { t: 'h', h: 'Warum PARIS?' },
      { t: 'p', h: `Das Wort PARIS samt der Wortpause danach ist genau <b>50 Einheiten</b> lang: Es enthält 10 Punkte, 4 Striche (12 Einheiten), 9 Pausen innerhalb der Zeichen, 4 Pausen zwischen den Zeichen (12 Einheiten) und eine Wortpause (7). Wer PARIS zwanzigmal in einer Minute sendet, morst <b>20 WpM</b>. Ein zweites übliches Normwort ist CODEX mit 60 Einheiten; es passt besser zu Gruppen aus zufälligen Zeichen und ergibt etwas niedrigere Zahlen.` },
      { t: 'phy', title: 'Die Tempo-Formel', f: 'Einheit = 1200 ms ÷ WpM', h: `<p>20 WpM bedeutet 20 × 50 = 1000 Einheiten pro Minute, also 60 000 ms ÷ 1000 = <b>60 ms</b> pro Einheit. Bei 12 WpM sind es 100 ms, bei 5 WpM 240 ms. Ein Strich dauert jeweils dreimal so lang. Da ein Wort im Mittel fünf Buchstaben hat, entsprechen 20 WpM rund 100 <b>Buchstaben pro Minute</b> (BpM).</p>` },
      { t: 'w', name: 'morse-w1-tempo', cap: 'Das Normwort PARIS auf einer Zeitachse von 12 Sekunden. Schiebe das Tempo und sieh, wie alles gleichmäßig schrumpft. Mit „Farnsworth“ bleiben die Zeichen schnell und nur die Pausen (blau und koralle) werden länger.' },
      { t: 'h', h: 'Wie schnell morsen Menschen?' },
      { t: 'p', h: `Wer Punkte und Striche zählt, kommt selten über etwa 10 WpM hinaus. Für die deutsche Amateurfunkprüfung waren bis 2003 <b>12 WpM</b> gefordert, also 60 Buchstaben pro Minute. Erfahrene Funker morsen mit mehr als 20 WpM, sehr gute mit über 50. Mit Lichtsignalen zwischen Schiffen geht es gemächlicher, etwa mit 8 WpM.` },
      { t: 'p', h: `Für deinen Kurs heißt das: Die Zeichen klingen von Anfang an so, wie sie bei geübten Funkern klingen – mit <b>20 WpM</b>. Das wirkt am Anfang erschreckend schnell. Genau das ist aber gewollt, wie du in der nächsten Lektion siehst.` },
      { t: 'h', h: 'Farnsworth: schnelle Zeichen, Zeit zum Denken' },
      { t: 'p', h: `Damit schnelle Zeichen nicht überfordern, gibt es einen Trick, der nach dem amerikanischen Funkamateur <b>Donald R. „Russ“ Farnsworth</b> (Rufzeichen W6TTB) benannt ist: Die Zeichen selbst kommen im vollen Tempo, aber die <b>Pausen zwischen den Zeichen und Wörtern</b> werden gedehnt. So bleibt Zeit, das gehörte Zeichen einzuordnen, bevor das nächste kommt. Mit wachsender Übung verkürzt man die Pausen, bis sie normal lang sind.` },
      { t: 'p', h: `Man gibt das dann mit zwei Zahlen an: „Zeichen 20 WpM, effektiv 12 WpM“ heißt, jedes Zeichen klingt wie bei 20 WpM, aber durch die längeren Pausen schafft man insgesamt nur 12 Wörter pro Minute. Wie lang die Pausen dafür sein müssen, hat Jon Bloom vom amerikanischen Funkamateurverband ARRL 1990 in einer Formel festgehalten. Dein Trainer rechnet damit: Du kannst beide Werte unter „Einstellen“ ändern.` },
      { t: 'fact', h: `<p>Von den 50 Einheiten des Wortes PARIS entfallen 31 auf die Zeichen samt ihrer inneren Pausen und nur 19 auf die Pausen zwischen den Zeichen und Wörtern. Farnsworth dehnt allein diese 19 Einheiten – darum muss man sie bei niedrigem Gesamttempo kräftig strecken.</p>` },
      { t: 'merk', items: [`Tempo in Wörtern pro Minute (WpM), gemessen am Normwort PARIS mit 50 Einheiten.`, `Einheit = 1200 ms ÷ WpM: bei 20 WpM 60 ms pro Punkt.`, `Buchstaben pro Minute ≈ 5 × WpM.`, `Deutsche Amateurfunkprüfung bis 2003: 12 WpM.`, `Farnsworth: Zeichen schnell, nur die Pausen dazwischen gedehnt.`] }
    ],
    quellen: [
      { t: 'morsecode.world: Morse Code Timing (PARIS, 50 Einheiten)', u: 'https://morsecode.world/international/timing/' },
      { t: 'morsecode.world: Farnsworth Timing', u: 'https://dev2.morsecode.world/international/timing/farnsworth.html' },
      { t: 'J. Bloom, KE3Z: A Standard for Morse Timing Using the Farnsworth Technique (QEX 1990, PDF)', u: 'https://uoxyc.github.io/morse/kodbok/fs_fansworth_x9004008.pdf' },
      { t: 'Wikipedia: Morsecode (Geschwindigkeit, Amateurfunk)', u: 'https://de.wikipedia.org/wiki/Morsecode' },
      { t: 'Wikipedia (en): Words per minute', u: 'https://en.wikipedia.org/wiki/Words_per_minute' }
    ],
    cards: [
      { q: 'Warum misst man das Morsetempo am Wort PARIS?', a: 'Wörter sind verschieden lang; PARIS samt Wortpause ist genau 50 Einheiten lang und dient als Normwort.', svg: App.morseBild.zeit('PARIS', { wortpause: true, summe: '50 Einheiten mit Wortpause' }), at: '50 Einheiten' },
      { q: 'Wie lang ist ein Punkt bei 20 WpM?', kurz: '60 ms', wahl: ['20 ms', '200 ms'], a: '60 ms (1200 ms ÷ 20). Ein Strich dauert 180 ms.', at: '60 ms' },
      { q: 'Wie viele Buchstaben pro Minute sind 12 WpM etwa?', kurz: 'Rund 60', wahl: ['Rund 12', 'Rund 120'], a: 'Rund 60 – ein Wort hat im Mittel fünf Buchstaben.', at: 'Buchstaben pro Minute' },
      { q: 'Welches Tempo verlangte die deutsche Amateurfunkprüfung bis 2003?', kurz: '12 WpM', wahl: ['5 WpM', '25 WpM'], a: '12 WpM, also 60 Buchstaben pro Minute.', at: '12 WpM' },
      { q: 'Was macht die Farnsworth-Methode anders?', kurz: 'Zeichen im vollen Tempo, nur die Pausen werden gedehnt', wahl: ['Alles wird gleichmäßig langsamer gespielt', 'Die Zeichen werden gedehnt, die Pausen bleiben'], a: 'Die Zeichen kommen im vollen Tempo, nur die Pausen zwischen Zeichen und Wörtern werden gedehnt.', at: 'Pausen zwischen den Zeichen und Wörtern' },
      { q: 'Was bedeutet „Zeichen 20 WpM, effektiv 12 WpM“?', a: 'Jedes Zeichen klingt wie bei 20 WpM, durch längere Pausen kommt man insgesamt auf 12 Wörter pro Minute.', at: 'effektiv 12 WpM' },
      { q: 'Warum muss man bei Farnsworth die Pausen so stark dehnen?', a: 'Nur 19 der 50 Einheiten von PARIS sind Pausen zwischen Zeichen und Wörtern – allein sie müssen die ganze Verlangsamung tragen.', svg: App.morseBild.zeit('PARIS', { wortpause: true, hl: 'pausen', summe: '50 Einheiten', legende: 'markiert: 19 Einheiten Pause' }), at: '19 Einheiten' },
      { q: 'Wozu dient das Normwort CODEX?', a: 'Ein zweites übliches Maß mit 60 Einheiten; es passt besser zu zufälligen Zeichengruppen und ergibt etwas niedrigere Zahlen.', kurz: 'Zweites Bezugswort, 60 Einheiten – passend für Zufallsgruppen', wahl: ['Zweites Bezugswort, 40 Einheiten – passend für Klartext', 'Prüfwort, mit dem man die Tonhöhe einstellt'], at: 'CODEX' },
      { q: 'Warum dehnt man beim Lernen die Pausen zwischen den Zeichen, statt die Zeichen selbst langsamer zu spielen?', a: 'Langsam gespielte Zeichen zerfallen in einzelne Töne, die man abzählt. Mit Farnsworth bleibt jedes Zeichen ein schneller Klang, den das Ohr als Ganzes lernt – die längere Pause gibt nur Zeit, ihn zu erkennen, bevor das nächste Zeichen kommt.', at: 'Zeit, das gehörte Zeichen einzuordnen' }
    ],
    quiz: [
      { q: 'Wie lang ist das Normwort PARIS mit Wortpause?', o: ['30 Einheiten', '50 Einheiten', '60 Einheiten', '100 Einheiten'], a: 1, e: 'Genau 50 Einheiten; CODEX hat 60.' },
      { q: 'Wie lang ist eine Einheit bei 12 WpM?', o: ['60 ms', '100 ms', '120 ms', '240 ms'], a: 1, e: '1200 ms ÷ 12 = 100 ms.' },
      { q: 'Was dehnt die Farnsworth-Methode?', o: ['Die Striche', 'Die Punkte', 'Die Pausen zwischen Zeichen und Wörtern', 'Alles gleichmäßig'], a: 2, e: 'Die Zeichen selbst bleiben schnell.' }
    ] },

  /* ---------------- Lektion 3 ---------------- */
  { id: 'morse-w1-l3', title: 'Die Koch-Methode: K und M', min: 14, lead: 'Zwei Zeichen, volles Tempo – und los',
    blocks: [
      { t: 'p', h: `Lange lernte man Morsen so: alle Zeichen auf einmal, erst ganz langsam, dann Stück für Stück schneller. Das klingt vernünftig, führt aber in eine Falle. Bei langsamem Tempo zählt man die Punkte und Striche einfach ab – „kurz, lang, kurz … ah, R“. Wird es schneller, funktioniert das Zählen nicht mehr, und man muss gewissermaßen von vorn anfangen. Lernende traten dann um etwa 10 WpM herum oft lange auf der Stelle.` },
      { t: 'h', h: 'Ludwig Kochs Entdeckung' },
      { t: 'p', h: `Der Psychologe <b>Ludwig Koch</b> untersuchte das 1936 in seiner Doktorarbeit am Psychologischen Institut der Technischen Hochschule <b>Braunschweig</b>. Er ließ erfahrene Funker Zeichen in verschiedenen Tempi hören und stellte fest: Unterhalb von etwa <b>50 Buchstaben pro Minute</b> (10 WpM) zerfällt ein Zeichen in seine Einzelteile. Man hört dann nicht mehr ein K, sondern drei einzelne Töne. Erst darüber verschmelzen sie zu einer <b>Klanggestalt</b>, die man als Ganzes erkennt.` },
      { t: 'w', name: 'morse-w1-zerfall', cap: 'Dasselbe K in fünf Tempi auf einer gemeinsamen Zeitachse. Bei 5 WpM (koralle) liegen die Töne so weit auseinander, dass man mitzählen kann. Ab etwa 10 WpM wird daraus ein kurzes Motiv. Tippe die Zeilen an und vergleiche.' },
      { t: 'p', h: `Daraus entwickelte Koch eine neue Lernmethode. Ihre Grundregeln:` },
      { t: 'ul', items: [`<b>Von Anfang an im Zieltempo</b> hören. Koch selbst trainierte mit 60 Buchstaben pro Minute (12 WpM); heute wählen viele 15 bis 20 WpM.`, `<b>Mit nur zwei Zeichen beginnen</b>, die gut zu unterscheiden sind – etwa K und M.`, `Ein <b>neues Zeichen erst dazunehmen</b>, wenn man die bisherigen zu etwa <b>90 Prozent</b> richtig erkennt.`, `So wächst der Vorrat Zeichen für Zeichen, ohne dass sich das Tempo je ändert.`] },
      { t: 'p', h: `Ein großer Vorteil: Man hört vom ersten Tag an „richtiges“ Morsen. Und man bekommt sofort eine klare Rückmeldung – entweder man liegt über 90 % und darf weiter, oder man übt noch ein wenig auf derselben Stufe.` },
      { t: 'ges', title: 'Was der Vergleich zeigte', h: `<p>Kochs erste Lerngruppe erreichte das Ziel von 12 WpM in 27 halbstündigen Einheiten, also in rund 13 bis 14 Stunden. Eine zweite Gruppe, die zusätzlich mit zwei Tonhöhen übte, brauchte 24 Einheiten (12 Stunden) – ein Unterschied, den spätere Fachleute für wohl nicht bedeutsam hielten. Bekannt wurde sein Ansatz vor allem durch spätere Lernprogramme; heute nutzen ihn viele Trainer und Morseclubs.</p>` },
      { t: 'h', h: 'Die Reihenfolge' },
      { t: 'p', h: `Welches Zeichen als nächstes kommt, ist nicht heilig – verschiedene Trainer nutzen leicht verschiedene Reihenfolgen. Dieser Kurs folgt einer weit verbreiteten Folge, die so beginnt: <b>K M R S U A P T L O W I</b> … Deine ersten beiden Zeichen sind also K und M.` },
      { t: 'table', head: ['Zeichen', 'Klang', 'Code'], rows: [['K', 'dah-di-dah', '– · –'], ['M', 'dah-dah', '– –']] },
      { t: 'p', h: `K und M passen gut zusammen: Beide beginnen mit einem langen Ton, aber das K hat in der Mitte ein kurzes „di“ und endet wieder lang. Das M sind einfach zwei lange Töne. Hör sie dir in den Karten unten erst ein paarmal an – dann starte das Training.` },
      { t: 'h', h: 'So übst du richtig' },
      { t: 'p', h: `Nicht zählen! Wenn du merkst, dass du „lang, kurz, lang“ mitzählst, entspann dich und lass das Motiv einfach wirken. Antworte lieber schnell und falsch als langsam und gezählt. Übe in <b>kurzen Einheiten</b>: 10 bis 15 Minuten konzentriertes Hören bringen mehr als eine Stunde am Stück, und täglich ist besser als einmal pro Woche. Die Trefferquote der letzten 20 Zeichen zeigt dir, wann du die 90 % erreicht hast.` },
      { t: 'w', name: 'morse-w1-drill', p: { set: 'KM' }, cap: 'Der Hör-Trainer, Stufe 2: K und M. Tippe oben auf ein Zeichen, um es zu hören. Im Training kommt ein Zufallszeichen, du tippst unten die Antwort. Schwache Zeichen kommen häufiger dran.' },
      { t: 'merk', items: [`Ludwig Koch, 1936, TH Braunschweig: Unter etwa 50 Buchstaben pro Minute zerfallen Zeichen in einzelne Töne.`, `Koch-Methode: von Anfang an im Zieltempo, mit zwei Zeichen beginnen.`, `Neues Zeichen erst ab etwa 90 % richtig.`, `Reihenfolge in diesem Kurs: K M R S U A P T L O W I …`, `Kurz und täglich üben; nicht zählen, sondern auf den Klang hören.`] }
    ],
    quellen: [
      { t: 'L. Koch (1936): Arbeitspsychologische Untersuchung (engl. Übersetzung, PDF, Long Island CW Club)', u: 'https://longislandcwclub.org/wp-content/uploads/2022/11/KOCH-1936.pdf' },
      { t: 'Long Island CW Club: Executive Summary Koch 1936 (PDF)', u: 'https://longislandcwclub.org/wp-content/uploads/2022/11/EXECUTIVE-SUMMARY-KOCH-1936.pdf' },
      { t: 'KA1DDB: Learning Morse Code by the Koch Method (Reihenfolge, 90 %)', u: 'https://www.qsl.net/ka1ddb/kochinstructions.html' },
      { t: 'Hackaday: Learning Morse Code the Ludwig Koch Way', u: 'https://hackaday.com/2020/02/21/learning-morse-code-the-ludwig-koch-way' },
      { t: 'Wikipedia (en): Morse code (Lernmethoden)', u: 'https://en.wikipedia.org/wiki/Morse_code' }
    ],
    cards: [
      { q: 'Warum führt langsames Lernen mit Zählen in eine Falle?', kurz: 'Bei höherem Tempo klappt Zählen nicht mehr – man lernt neu', wahl: ['Langsames Hören ermüdet das Ohr zu schnell', 'Beim Zählen verwechselt man Punkte und Pausen'], a: 'Wird es schneller, funktioniert das Zählen nicht mehr – man muss neu lernen und bleibt oft lange bei einem Tempo stecken.', at: 'Zählen nicht mehr' },
      { q: 'Was beobachtete Ludwig Koch unterhalb von etwa 50 Buchstaben pro Minute?', kurz: 'Zeichen zerfallen in einzelne Töne', wahl: ['Zeichen verschmelzen zu einer Klanggestalt', 'Punkte und Striche klingen gleich lang'], a: 'Die Zeichen zerfallen in einzelne Töne; erst darüber hört man sie als Klanggestalt.', at: 'Klanggestalt' },
      { q: 'Mit welchem Tempo übt man nach Koch?', kurz: 'Von Anfang an im Zieltempo', wahl: ['Erst ganz langsam, dann schneller', 'Möglichst schnell, über dem Zieltempo'], a: 'Von Anfang an im Zieltempo; Koch nutzte 12 WpM, heute oft 15 bis 20 WpM.', at: 'Von Anfang an im Zieltempo' },
      { q: 'Wann kommt bei der Koch-Methode ein neues Zeichen dazu?', kurz: 'Ab etwa 90 % richtig', wahl: ['Ab etwa 50 % richtig', 'Jeden Tag eins, egal wie gut'], a: 'Wenn man die bisherigen zu etwa 90 % richtig erkennt.', at: '90 Prozent' },
      { q: 'Mit welchen zwei Zeichen beginnt dieser Kurs – und warum passen sie?', a: 'K und M: beide beginnen lang, aber K hat ein „di“ in der Mitte und endet lang; M sind zwei lange Töne.', svg: App.morseBild.paar('M', 'K', 'gleicher Anfang, K hat ein di'), at: 'K und M passen gut zusammen' },
      { q: 'Wie klingt M?', kurz: 'dah-dah', wahl: ['di-dit', 'dah-di-dah'], a: 'dah-dah (– –)', svg: App.morseBild.zeit('M', { marks: 'silben' }), at: 'zwei lange Töne' },
      { q: 'Was tun, wenn man beim Hören mitzählt?', kurz: 'Entspannen, aufs Motiv hören, lieber schnell antworten', wahl: ['Tempo senken, bis das Zählen sicher klappt', 'Punkte und Striche mitschreiben, dann zählen'], a: 'Entspannen und das Motiv wirken lassen; lieber schnell und falsch antworten als langsam und gezählt.', at: 'Nicht zählen' },
      { q: 'Wie übt man am wirksamsten?', kurz: '10 bis 15 Minuten, möglichst täglich', wahl: ['Einmal pro Woche zwei Stunden', 'Jeden Tag eine Stunde am Stück'], a: 'In kurzen Einheiten von 10 bis 15 Minuten, möglichst täglich.', at: 'kurzen Einheiten' }
    ],
    quiz: [
      { q: 'Wo entstand Ludwig Kochs Untersuchung von 1936?', o: ['MIT, Boston', 'TH Braunschweig', 'Universität Wien', 'Bell Labs'], a: 1, e: 'Als Doktorarbeit am Psychologischen Institut der TH Braunschweig.' },
      { q: 'Wie viele Zeichen hört man auf der ersten Koch-Stufe?', o: ['Eins', 'Zwei', 'Fünf', 'Alle'], a: 1, e: 'Man beginnt mit zwei gut unterscheidbaren Zeichen.' },
      { q: 'Was ist das K?', o: ['– –', '· – ·', '– · –', '· · –'], a: 2, e: 'dah-di-dah.' }
    ] },

  /* ---------------- Lektion 4 ---------------- */
  { id: 'morse-w1-l4', title: 'R, S und U: drei neue Klänge', min: 13, lead: 'Ähnliche Zeichen sicher auseinanderhalten',
    blocks: [
      { t: 'p', h: `Sitzen K und M bei 90 %? Dann ist es Zeit für das nächste Zeichen. Nach der Koch-Methode kommt immer nur <b>eins</b> dazu, dann wird geübt, bis die Quote wieder stimmt. In dieser Lektion lernst du nacheinander R, S und U kennen. Nimm dir dafür ruhig mehrere Tage: Jedes neue Zeichen bringt die Quote erst einmal nach unten – das ist normal und gewollt.` },
      { t: 'table', head: ['Zeichen', 'Klang', 'Code'], rows: [['R', 'di-dah-dit', '· – ·'], ['S', 'di-di-dit', '· · ·'], ['U', 'di-di-dah', '· · –']] },
      { t: 'h', h: 'R: das umgedrehte K' },
      { t: 'p', h: `Das <b>R</b> ist „di-dah-dit“: kurz, lang, kurz. Es ist genau das Gegenteil des K, bei dem lang-kurz-lang kommt. Beim Hören klingt das R wie ein kleiner Hüpfer mit einem langen Ton in der Mitte, das K wie zwei lange Töne mit einem kurzen Stolperer dazwischen. Im Funkverkehr bedeutet R übrigens „verstanden“ (vom englischen received).` },
      { t: 'h', h: 'S und U: auf das Ende kommt es an' },
      { t: 'p', h: `Das <b>S</b> sind drei kurze Töne, „di-di-dit“ – bei 20 WpM in weniger als einer Drittelsekunde vorbei, ein kleiner Triller. Das <b>U</b> beginnt genauso, endet aber mit einem langen Ton: „di-di-dah“. Die ersten beiden Töne verraten also nichts; entscheidend ist das Ende. Viele Lernende hören hier anfangs nicht genau hin und raten. Achte bewusst auf den Schluss: kurz oder lang?` },
      { t: 'w', name: 'morse-w1-paare', cap: 'Verwechsler-Paare übereinander: Koralle markiert die Stellen, an denen sich die beiden Zeichen unterscheiden. Tippe ein Zeichen an, um es zu hören. Im Duell hörst du zehnmal eins der beiden und entscheidest.' },
      { t: 'vor', h: `<p>Stell dir die Zeichen als Wörter mit Betonung vor: Das K ist „DAH-di-DAH“ mit zwei betonten Silben, das R „di-DAH-dit“ mit der Betonung in der Mitte, das U „di-di-DAH“ mit der Betonung am Schluss. Sprich sie ruhig halblaut mit – das hilft dem Ohr, die Muster zu speichern.</p>` },
      { t: 'h', h: 'Warum Verwechslungen helfen' },
      { t: 'p', h: `Fehler sind beim Morsenlernen keine Niederlage, sondern Information. Dein Trainer merkt sich die letzten 20 Antworten zu jedem Zeichen und lässt schwache Zeichen häufiger kommen. Wenn du etwa S und U oft vertauschst, hörst du beide öfter, bis die Unterscheidung sitzt. Nach einem Fehler spielt der Trainer das richtige Zeichen noch einmal vor – hör in diesem Moment genau hin, denn hier lernt das Ohr am meisten.` },
      { t: 'fact', h: `<p>Das S ist zusammen mit dem O (dah-dah-dah) das berühmteste Morsezeichen: „di-di-dit dah-dah-dah di-di-dit“ ist der Notruf SOS. Er wird ohne Pausen zwischen den Buchstaben als ein einziges Zeichen gesendet. Das O lernst du in Woche 2.</p>` },
      { t: 'h', h: 'Dein Plan für diese Lektion' },
      { t: 'ul', items: [`Nimm im Trainer unten <b>R</b> dazu (Stufe 3: K M R). Übe, bis die Quote wieder bei 90 % liegt.`, `Dann kommt <b>S</b> dazu, danach <b>U</b> – jeweils erst, wenn die vorige Stufe sitzt.`, `Wenn ein Paar dich ärgert, spiel das Duell oben ein paarmal durch.`, `Lieber an drei Tagen je zehn Minuten als einmal eine halbe Stunde.`] },
      { t: 'w', name: 'morse-w1-drill', p: { set: 'KMRSU' }, cap: 'Der Hör-Trainer mit fünf Zeichen: K M R S U. Wenn dir das noch zu viel ist, übe zuerst im Fünfergruppen-Test der nächsten Lektion auf Stufe 3 oder 4 – dort lässt sich der Zeichenvorrat einstellen.' },
      { t: 'merk', items: [`Immer nur ein neues Zeichen dazunehmen, dann bis 90 % üben.`, `R = di-dah-dit (· – ·), das Gegenteil von K.`, `S = di-di-dit (· · ·), U = di-di-dah (· · –): auf das Ende hören.`, `Fehler sind Information: Schwache Zeichen kommen im Trainer häufiger dran.`, `SOS wird als ein Zeichen ohne Buchstabenpausen gesendet.`] }
    ],
    quellen: [
      { t: 'ITU-R M.1677-0 (PDF): Zeichentabelle', u: 'https://www.itu.int/dms_pubrec/itu-r/rec/m/R-REC-M.1677-0-200405-S!!PDF-E.pdf' },
      { t: 'KA1DDB: Learning Morse Code by the Koch Method', u: 'https://www.qsl.net/ka1ddb/kochinstructions.html' },
      { t: 'Wikipedia: Morsecode', u: 'https://de.wikipedia.org/wiki/Morsecode' },
      { t: 'Wikipedia: SOS (Notsignal)', u: 'https://de.wikipedia.org/wiki/SOS_(Notsignal)' },
      { t: 'Long Island CW Club: The Koch Method', u: 'https://longislandcwclub.org/the-koch-method/' }
    ],
    cards: [
      { q: 'Wie klingt R – und wie hängt es mit K zusammen?', kurz: 'di-dah-dit – das Gegenteil von K', wahl: ['dah-di-dah – genau wie K', 'di-di-dah – wie U'], a: 'di-dah-dit (· – ·); genau das Gegenteil von K (dah-di-dah).', svg: App.morseBild.paar('K', 'R', 'genau umgekehrt'), at: 'umgedrehte K' },
      { q: 'Woran unterscheidest du S und U?', kurz: 'Am Ende: S endet kurz, U endet lang', wahl: ['Am Anfang: S beginnt kurz, U beginnt lang', 'In der Mitte: U hat dort einen langen Ton'], a: 'Am Ende: S endet kurz (di-di-dit), U endet lang (di-di-dah).', svg: App.morseBild.paar('S', 'U', 'nur das Ende ist anders'), at: 'entscheidend ist das Ende' },
      { q: 'Wie klingt U?', kurz: 'di-di-dah', wahl: ['di-di-dit', 'dah-di-dit'], a: 'di-di-dah (· · –)', svg: App.morseBild.zeit('U', { marks: 'silben' }), at: 'di-di-dah' },
      { q: 'Was bedeutet R im Funkverkehr?', kurz: '„Verstanden“', wahl: ['„Ruhe bitte“', '„Bitte wiederholen“'], a: '„Verstanden“ – vom englischen received.', at: 'verstanden' },
      { q: 'Warum sinkt die Quote nach einem neuen Zeichen erst einmal?', kurz: 'Das neue Zeichen ist unsicher und wird verwechselt – normal', wahl: ['Das Tempo steigt mit jedem neuen Zeichen', 'Man hat zu lange geübt und ist müde'], a: 'Das neue Zeichen ist noch unsicher und kann mit alten verwechselt werden – das ist normal und gehört zur Methode.', at: 'Quote erst einmal nach unten' },
      { q: 'Wann lernt das Ohr nach einem Fehler am meisten?', kurz: 'Wenn das richtige Zeichen nochmal erklingt', wahl: ['Wenn man den Fehler aufschreibt', 'Wenn man das Zeichen selbst tippt'], a: 'Wenn das richtige Zeichen noch einmal vorgespielt wird – dann genau hinhören.', at: 'lernt das Ohr am meisten' },
      { q: 'Wie wird SOS gesendet?', kurz: 'Als ein Zeichen ohne Buchstabenpausen', wahl: ['Als drei Zeichen mit normalen Pausen', 'Als drei Zeichen mit Wortpausen'], a: 'Als ein einziges Zeichen ohne Pausen zwischen den Buchstaben: di-di-dit dah-dah-dah di-di-dit.', at: 'ohne Pausen zwischen den Buchstaben' },
      { q: 'Welche Silbe betonst du bei K, R und U?', a: 'K: DAH-di-DAH (Anfang und Ende), R: di-DAH-dit (Mitte), U: di-di-DAH (Schluss).', at: 'mit Betonung' }
    ],
    quiz: [
      { q: 'Welches Zeichen ist · · –?', o: ['S', 'U', 'R', 'A'], a: 1, e: 'U: di-di-dah.' },
      { q: 'Welches Zeichen ist das Gegenteil von K?', o: ['M', 'S', 'R', 'U'], a: 2, e: 'R ist kurz-lang-kurz, K lang-kurz-lang.' },
      { q: 'Wie viele neue Zeichen nimmt man nach Koch auf einmal dazu?', o: ['Eins', 'Zwei', 'Drei', 'So viele man will'], a: 0, e: 'Immer nur eins, dann wieder bis 90 % üben.' }
    ] },

  /* ---------------- Lektion 5 ---------------- */
  { id: 'morse-w1-l5', title: 'A und der Fünfergruppen-Test', min: 15, lead: 'Sechs Zeichen und die klassische Prüfung',
    blocks: [
      { t: 'p', h: `Das sechste Zeichen dieser Woche ist das <b>A</b>: „di-dah“, kurz und lang. Es ist eines der häufigsten Zeichen überhaupt und klingt fast wie ein „a-ha“. Aufpassen musst du beim R: Das ist „di-dah-dit“ und damit ein A mit einem zusätzlichen kurzen Ton am Ende. Wenn du nach dem dah eine Pause hörst, war es ein A.` },
      { t: 'table', head: ['Zeichen', 'Klang', 'Code', 'Einheiten'], rows: [['K', 'dah-di-dah', '– · –', '9'], ['M', 'dah-dah', '– –', '7'], ['R', 'di-dah-dit', '· – ·', '7'], ['S', 'di-di-dit', '· · ·', '5'], ['U', 'di-di-dah', '· · –', '7'], ['A', 'di-dah', '· –', '5']], right: [3] },
      { t: 'h', h: 'Warum Fünfergruppen?' },
      { t: 'p', h: `Klassisch übt man das Hören mit <b>Gruppen aus fünf zufälligen Zeichen</b>, etwa „KRAUS“ oder „MSUKA“. Solche Gruppen haben keinen Sinn, und genau das ist der Punkt: Man kann nichts erraten, jedes Zeichen muss wirklich gehört werden. Die Fünf stammt aus der Telegrafie, wo verschlüsselte Nachrichten als Fünfergruppen übertragen wurden – und sie passt zum Tempomaß, denn auch ein „Wort“ der PARIS-Norm hat fünf Buchstaben.` },
      { t: 'p', h: `Im Test unten hörst du fünf Gruppen nacheinander und tippst jeweils die fünf Zeichen ein. Danach siehst du, welche richtig waren. Liegt deine Quote bei <b>90 % oder darüber</b>, darfst du nach Koch ein Zeichen mehr nehmen. Darunter übst du auf derselben Stufe weiter.` },
      { t: 'h', h: 'Die wichtigste Regel: weiter!' },
      { t: 'p', h: `Wenn du ein Zeichen nicht erkennst, <b>lass es aus</b> und konzentriere dich sofort auf das nächste. Wer an einem verpassten Zeichen hängen bleibt, verpasst meist auch die zwei folgenden. Im Test gibt es dafür die Taste „?“. Diese Gewohnheit ist später beim Mithören echter Funkgespräche Gold wert: Ein fehlender Buchstabe lässt sich aus dem Zusammenhang erschließen, drei fehlende nicht.` },
      { t: 'vor', h: `<p>Bei 20 WpM dauert eine Fünfergruppe nur etwa zwei bis dreieinhalb Sekunden, mit gedehnten Pausen etwas mehr. Das ist kurz. Deshalb lässt der Test dir nach jeder Gruppe Zeit zum Eintippen – beim echten Mitschreiben auf Papier schreibt man dagegen fortlaufend mit, während schon die nächsten Zeichen kommen.</p>` },
      { t: 'w', name: 'morse-w1-gruppen', cap: 'Der Fünfergruppen-Test: Wähle die Koch-Stufe (wie viele Zeichen im Vorrat sind), hör jede Gruppe und tippe sie ein. Unten siehst du deine Trefferquote für jedes Zeichen – die mintfarbene Linie ist die 90-%-Marke.' },
      { t: 'h', h: 'Deine Zeichen im Blick' },
      { t: 'p', h: `Die Leiste „Deine Zeichen“ sammelt die letzten 20 Antworten zu jedem Zeichen aus allen Übungen dieser Woche. Grün heißt: sitzt. Gelb: fast. Koralle: Hier lohnt sich gezieltes Üben, etwa mit dem Duell aus Lektion 4. Die Werte bleiben auf diesem Gerät gespeichert, sodass du morgen dort weitermachen kannst, wo du heute aufgehört hast.` },
      { t: 'ges', title: 'Morsen heute', h: `<p>Im Seefunk wurde das Morsen am 1. Februar 1999 vom satellitengestützten Notrufsystem GMDSS abgelöst; als die französische Marine am 31. Januar 1997 ihren Morsefunk einstellte, funkte sie zum Abschied: „An alle. Dies ist unser letzter Ruf vor unserem ewigen Schweigen.“ Lebendig geblieben ist das Morsen vor allem im Amateurfunk. Seit 2014 steht die Morsetelegrafie im deutschen Verzeichnis des immateriellen Kulturerbes.</p>` },
      { t: 'h', h: 'Wie geht es weiter?' },
      { t: 'p', h: `Mit sechs Zeichen hast du die erste Hürde genommen. Nächste Woche kommen <b>P, T, L, O, W, I</b> und der <b>Punkt</b> dazu – und damit genug Buchstaben für erste echte Wörter. Bis dahin gilt: Jeden Tag ein paar Minuten trainieren, die Gruppen auf Stufe 6 bis über 90 % bringen und die gedehnten Pausen behutsam verkürzen, wenn es leicht wird.` },
      { t: 'h', h: 'Erst alle Zeichen – oder erst normale Pausen?' },
      { t: 'p', h: `Beides wächst nebeneinander, aber <b>die neuen Zeichen haben Vorrang</b>. Nimm das nächste Zeichen dazu, sobald du bei etwa 90 % liegst – auch wenn die Pausen noch gedehnt sind. Würdest du warten, bis die Pausen normal lang sind, säßest du wochenlang auf sechs Zeichen fest. So arbeiten auch große Morsekurse: Die CW Academy des Clubs CWops lässt alle Zeichen mit 25 WpM Zeichentempo und Farnsworth-Pausen lernen; begonnen wird mit stark gedehnten Pausen, und das eingestellte Gesamttempo gilt dort als Mindesttempo, das man steigert, sobald es geht.` },
      { t: 'ul', items: [`<b>Zeichentempo fest lassen</b> (hier 20 WpM): An diesen Klang soll sich dein Ohr gewöhnen.`, `<b>Neues Zeichen ab etwa 90 %</b> – du musst dafür nicht warten, bis die Pausen kurz sind.`, `<b>Pausen in kleinen Schritten kürzen</b>, als Faustregel etwa 1 WpM bei „Pausen wie“, sobald eine Stufe leicht fällt. Nach einem neuen Zeichen darfst du ruhig wieder einen Schritt zurückgehen.`, `<b>Die Pausen nicht zu stark dehnen:</b> Einige Lernende berichten, dass ihnen der Sprung zum normalen Tempo später schwerfiel, weil sie lange mit sehr großen Lücken geübt hatten. Dehne sie darum nur so weit, wie du wirklich brauchst – die Voreinstellung dieses Kurses sind 12 WpM.`, `Spätestens wenn alle Zeichen sitzen, schließt du die Lücke ganz, bis beide Werte gleich sind.`] },
      { t: 'merk', items: [`A = di-dah (· –); R ist ein A mit einem zusätzlichen dit.`, `Fünfergruppen aus Zufallszeichen: nichts zu erraten, jedes Zeichen muss gehört werden.`, `Ab 90 % richtig darf das nächste Zeichen dazu.`, `Nicht erkannt? Auslassen und sofort auf das nächste Zeichen konzentrieren.`, `Im Seefunk seit 1999 durch GMDSS abgelöst; lebendig im Amateurfunk, seit 2014 immaterielles Kulturerbe in Deutschland.`] }
    ],
    quellen: [
      { t: 'KA1DDB: Learning Morse Code by the Koch Method (Fünfergruppen, 90 %)', u: 'https://www.qsl.net/ka1ddb/kochinstructions.html' },
      { t: 'Wikipedia: Morsecode (Seefunk, GMDSS, Kulturerbe)', u: 'https://de.wikipedia.org/wiki/Morsecode' },
      { t: 'Wikipedia (en): Morse code (Französische Marine 1997)', u: 'https://en.wikipedia.org/wiki/Morse_code' },
      { t: 'ITU-R M.1677-1: International Morse code', u: 'https://www.itu.int/rec/R-REC-M.1677-1-200910-I/en' },
      { t: 'Long Island CW Club: The Koch Method', u: 'https://longislandcwclub.org/the-koch-method/' },
      { t: 'CWops CW Academy: Fundamental Curriculum (Zeichentempo 25 WpM, Farnsworth als Mindesttempo)', u: 'https://cwops.org/wp-content/uploads/2024/08/Fundamental-curriculum.htm' },
      { t: 'LCWO-Forum: What should I reduce? (Erfahrungen mit Zeichen- und Gesamttempo)', u: 'https://lcwo.net/forum/987/What-should-I-reduce' }
    ],
    cards: [
      { q: 'Wie klingt A?', kurz: 'di-dah', wahl: ['dah-dit', 'di-dah-dit'], a: 'di-dah (· –) – kurz, dann lang, wie „a-ha“.', at: 'di-dah' },
      { q: 'Woran unterscheidest du A und R?', kurz: 'R hat nach dem dah noch ein dit', wahl: ['R beginnt mit einem dah statt einem dit', 'R hat am Ende ein dah mehr'], svg: App.morseBild.paar('A', 'R', 'R hat am Ende ein dit mehr'), a: 'R hat nach dem dah noch ein kurzes dit; folgt auf das dah eine Pause, war es ein A.', at: 'zusätzlichen kurzen Ton' },
      { q: 'Warum übt man mit Gruppen aus zufälligen Zeichen?', kurz: 'Weil man nichts erraten kann, nur hören', wahl: ['Sie sind leichter zu merken als Wörter', 'So lernt man nebenbei häufige Abkürzungen'], a: 'Sie haben keinen Sinn – man kann nichts erraten, jedes Zeichen muss wirklich gehört werden.', at: 'nichts erraten' },
      { q: 'Woher kommt die Fünf bei den Übungsgruppen?', kurz: 'Aus der Telegrafie mit verschlüsselten Fünfergruppen', wahl: ['Aus der Zahl der Finger an der Morsetaste', 'Weil kein Morsezeichen mehr als fünf Elemente hat'], a: 'Aus der Telegrafie, wo verschlüsselte Nachrichten in Fünfergruppen liefen; auch ein Normwort hat fünf Buchstaben.', at: 'Fünfergruppen übertragen' },
      { q: 'Was tust du, wenn du ein Zeichen nicht erkennst?', kurz: 'Auslassen und aufs nächste Zeichen konzentrieren', wahl: ['Kurz innehalten und das Zeichen im Kopf nachspielen', 'Ein ähnlich klingendes Zeichen raten'], a: 'Auslassen und sofort auf das nächste konzentrieren – sonst verpasst man meist auch die folgenden.', at: 'lass es aus' },
      { q: 'Ab welcher Quote darfst du ein neues Zeichen dazunehmen?', kurz: 'Ab etwa 90 % richtig', wahl: ['Ab etwa 50 % richtig', 'Erst bei 100 %, ganz ohne Fehler'], a: 'Ab etwa 90 % richtig.', at: '90 % oder darüber' },
      { q: 'Wann wurde das Morsen im Seefunk abgelöst – und wodurch?', kurz: '1999, durch das Satelliten-Notrufsystem GMDSS', wahl: ['1945, durch das Telefon', '2015, durch Smartphones'], a: 'Am 1. Februar 1999 durch das satellitengestützte Notrufsystem GMDSS.', at: '1. Februar 1999' },
      { q: 'Welche Zeichen kommen in Woche 2?', kurz: 'P, T, L, O, W, I und der Punkt', wahl: ['E, N, I, T, A und das Komma', 'B, C, D, F, G und das Fragezeichen'], a: 'P, T, L, O, W, I und der Punkt.', at: 'P, T, L, O, W, I' },
      { q: 'Beim Morse-Hören: Warum lässt du ein Zeichen, das du nicht erkennst, sofort aus, statt darüber nachzudenken?', a: 'Während du grübelst, laufen die nächsten Zeichen weiter – leicht verpasst du dann auch die folgenden. Ein einzelner fehlender Buchstabe lässt sich oft aus dem Zusammenhang erschließen, mehrere hintereinander kaum.', at: 'lass es aus' }
    ],
    quiz: [
      { q: 'Welches Zeichen ist · –?', o: ['A', 'R', 'U', 'K'], a: 0, e: 'A: di-dah.' },
      { q: 'Wie viele Zeichen hat eine klassische Übungsgruppe?', o: ['Drei', 'Vier', 'Fünf', 'Zehn'], a: 2, e: 'Fünfergruppen – wie in der Telegrafie.' },
      { q: 'Was tust du bei einem unerkannten Zeichen?', o: ['Aufhören und neu starten', 'Lange nachdenken', 'Auslassen und weiterhören', 'Raten, bis es passt'], a: 2, e: 'Sonst verpasst man auch die folgenden Zeichen.' }
    ] }
  ],

  quiz: [
    { q: 'Wie lang ist ein Strich?', o: ['2 Einheiten', '3 Einheiten', '4 Einheiten', '5 Einheiten'], a: 1, e: 'Ein Strich ist so lang wie drei Punkte.' },
    { q: 'Wie lang ist ein Punkt bei 20 WpM?', o: ['20 ms', '60 ms', '100 ms', '200 ms'], a: 1, e: '1200 ms ÷ 20 = 60 ms.' },
    { q: 'Was ist die Kernidee der Koch-Methode?', o: ['Erst langsam, dann schneller', 'Alle Zeichen auf einmal lernen', 'Zieltempo von Anfang an, Zeichen einzeln dazunehmen', 'Zeichen als Bilder auswendig lernen'], a: 2, e: 'Volles Tempo, zwei Zeichen zum Start, ab 90 % ein neues.' },
    { q: 'Welches Zeichen ist · · ·?', o: ['U', 'S', 'R', 'A'], a: 1, e: 'S: di-di-dit.' },
    { q: 'Was dehnt Farnsworth?', o: ['Die Töne', 'Die Pausen zwischen Zeichen und Wörtern', 'Die Tonhöhe', 'Nur die Striche'], a: 1, e: 'Die Zeichen bleiben im vollen Tempo.' },
    { q: 'Wer vereinfachte 1848 den Code zur heutigen Grundform?', o: ['Samuel Morse', 'Alfred Vail', 'Friedrich Clemens Gerke', 'Ludwig Koch'], a: 2, e: 'Für die Linie Hamburg–Cuxhaven.' }
  ],

  merkzettel: [
    ['Punkt : Strich', '1 : 3'],
    ['Pause im Zeichen', '1 Einheit'],
    ['Pause zw. Zeichen', '3 Einheiten'],
    ['Pause zw. Wörtern', '7 Einheiten'],
    ['Normwort PARIS', '50 Einheiten'],
    ['Einheit', '1200 ms ÷ WpM'],
    ['Punkt bei 20 WpM', '60 ms'],
    ['Buchstaben/min', '≈ 5 × WpM'],
    ['Koch-Schwelle', '≈ 90 %'],
    ['K', '– • –'],
    ['M', '– –'],
    ['R', '• – •'],
    ['S', '• • •'],
    ['U', '• • –'],
    ['A', '• –'],
    ['Erste Linie', '24. Mai 1844'],
    ['Gerke-Code', '1848'],
    ['International', '1865, Paris'],
    ['Koch-Methode', '1936']
  ]
});
}
