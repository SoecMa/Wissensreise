/* Kurs „Morsen lernen: der Trainer“: Kursplan, Lexikon und gemeinsamer Morse-Baukasten (App.morse).
   Neue Woche: content/morse/woche-NN.js anlegen (App.addWeek({ kurs: 'morse', n, … })) und unten bei der Woche "file" eintragen.
   Lektions-IDs mit Präfix: morse-w1-l1 … Widgets mit Präfix morse-w1-…
   App.morse wird hier definiert, weil die Kursdatei vor allen Wochen-Dateien geladen wird; die Wochen nutzen ihn gemeinsam. */
{
/* ================= Gemeinsamer Morse-Baukasten ================= */
const M = App.morse = App.morse || {};
/* Internationaler Morsecode nach ITU-R M.1677-1 (Auszug: Buchstaben, Ziffern, wichtige Satzzeichen) */
M.CODE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', '/': '-..-.', '=': '-...-' };
/* Reihenfolge der Koch-Methode, wie sie verbreitete Trainer verwenden (G4FON-Folge, z. B. bei KA1DDB) */
M.KOCH = ['K', 'M', 'R', 'S', 'U', 'A', 'P', 'T', 'L', 'O', 'W', 'I', '.', 'N', 'J', 'E', 'F', '0', 'Y', ',', 'V', 'G', '5', '/', 'Q', '9', 'Z', 'H', '3', '8', 'B', '?', '4', '2', '7', 'C', '1', 'D', '6', 'X'];
/* Klangsilben: dit = kurz, dah = lang; ein kurzes Element mitten im Zeichen klingt „di“ */
M.sound = ch => { const c = M.CODE[ch] || ch; return c.split('').map((e, i) => e === '-' ? 'dah' : i === c.length - 1 ? 'dit' : 'di').join('-'); };
M.pretty = ch => (M.CODE[ch] || ch).replace(/\./g, '•').replace(/-/g, '–').split('').join(' ');
/* Morsezeichen im Text einheitlich zeichnen: Punkte und Striche als gleich hohe Formen statt Schriftzeichen
   (· • und – sitzen in der Schrift auf unterschiedlicher Höhe), nie umbrechen. Klangsilben (di-dah-dit) nicht trennen. */
(App.typo = App.typo || { wrap: [] }).wrap.push({
  re: /\(?[·•–](?:[ \u00A0][·•–])+\)?|\b(?:di|dah|dit)(?:-(?:di|dah|dit))+\b/g,
  html: m => {
    if (/^d/.test(m)) return '<span class="nw">' + m + '</span>';
    const a = m[0] === '(' ? '(' : '', z = m.slice(-1) === ')' ? ')' : '', el = m.slice(a.length, m.length - z.length).split(/[ \u00A0]/);
    return '<span class="nw">' + a + '<span class="mc" role="img" aria-label="' + el.map(e => e === '–' ? 'Strich' : 'Punkt').join(' ') + '">' + el.map(e => e === '–' ? '<i class="l"></i>' : '<i class="d"></i>').join('') + '</span>' + z + '</span>';
  }
});

/* Einstellungen (pro Gerät): Zeichentempo, effektives Tempo (Farnsworth), Tonhöhe */
const SK = 'wr-morse-set', TK = 'wr-morse-stat';
const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : d; } catch (e) { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
M.get = () => Object.assign({ wpm: 20, eff: 12, hz: 600 }, rd(SK, {}));
M.set = p => { const s = Object.assign(M.get(), p); wr(SK, s); (M.subs || []).forEach(f => { try { f(s); } catch (e) {} }); return s; };
M.onSet = f => { (M.subs = M.subs || []).push(f); return () => { M.subs = M.subs.filter(x => x !== f); }; };

/* Trefferstatistik pro Zeichen: n = gehört, ok = richtig, r = die letzten 20 Antworten (1/0).
   Seit Kern 1.2 synchronisiert über App.uebung (Schlüssel 'z:<Zeichen>'), dazu pro Tag 'tag:JJJJ-MM-TT' = { n, ok, sek }.
   Alte Werte aus dem Gerätespeicher werden einmal übernommen. Ohne App.uebung (älterer Kern) bleibt alles im Gerät. */
const KID = 'morse', UE = () => App.uebung && App.uebung.set ? App.uebung : null;
const heute = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const uebernehmen = () => { const U = UE(); if (!U || U.get(KID, 'import')) return; const alt = rd(TK, {});
  Object.keys(alt).forEach(ch => { const a = alt[ch], b = U.get(KID, 'z:' + ch); if (a && (!b || (a.n || 0) > (b.n || 0))) U.set(KID, 'z:' + ch, { n: a.n || 0, ok: a.ok || 0, r: (a.r || []).slice(-20) }); });
  U.set(KID, 'import', { am: heute() }); };
M.stats = () => { const U = UE(); if (!U) return rd(TK, {}); uebernehmen(); const a = U.alle(KID), o = {}; Object.keys(a).forEach(k => { if (k.startsWith('z:')) o[k.slice(2)] = a[k]; }); return o; };
M.tag = (d = heute()) => { const U = UE(); return (U && U.get(KID, 'tag:' + d)) || { n: 0, ok: 0, sek: 0 }; };
M.addSek = sek => { const U = UE(); if (!U || !(sek > 0)) return; const t = M.tag(); U.set(KID, 'tag:' + heute(), { n: t.n || 0, ok: t.ok || 0, sek: Math.round((t.sek || 0) + sek) }); };
M.rec = (ch, ok) => { const U = UE();
  if (!U) { const s = rd(TK, {}), e = s[ch] || { n: 0, ok: 0, r: [] }; e.n++; if (ok) e.ok++; e.r = (e.r || []).concat(ok ? 1 : 0).slice(-20); s[ch] = e; wr(TK, s); return e; }
  uebernehmen(); const e0 = U.get(KID, 'z:' + ch) || { n: 0, ok: 0, r: [] };
  const e = U.set(KID, 'z:' + ch, { n: (e0.n || 0) + 1, ok: (e0.ok || 0) + (ok ? 1 : 0), r: (e0.r || []).concat(ok ? 1 : 0).slice(-20) });
  const t = M.tag(); U.set(KID, 'tag:' + heute(), { n: (t.n || 0) + 1, ok: (t.ok || 0) + (ok ? 1 : 0), sek: t.sek || 0 }); return e; };
M.quote = ch => { const e = M.stats()[ch]; if (!e || !e.r || !e.r.length) return null; return e.r.reduce((a, b) => a + b, 0) / e.r.length; };
M.resetStats = () => { const U = UE(); if (!U) { wr(TK, {}); return; } Object.keys(M.stats()).forEach(ch => U.set(KID, 'z:' + ch, { n: 0, ok: 0, r: [] })); };
/* Zufallszeichen: schwache Zeichen kommen häufiger dran */
M.pick = (set, last) => { const w = set.map(ch => { const q = M.quote(ch); return (q == null ? 1.4 : 0.6 + (1 - q) * 2.2) * (ch === last ? .45 : 1); });
  let x = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < set.length; i++) { x -= w[i]; if (x <= 0) return set[i]; } return set[set.length - 1]; };

/* Zeitplan: Einheit u = 1,2 s / WpM (PARIS-Norm, 50 Einheiten pro Wort).
   Farnsworth (Bloom, ARRL 1990): Abstände zwischen Zeichen und Wörtern mit gedehnter Einheit fu = (300c − 186s) / (95cs). */
M.unit = wpm => 1.2 / wpm;
M.funit = (c, s) => (!s || s >= c) ? 1.2 / c : (300 * c - 186 * s) / (95 * c * s);
M.timeline = (text, o = {}) => { const st = Object.assign(M.get(), o), u = M.unit(st.wpm), fu = M.funit(st.wpm, st.eff);
  const ev = []; let t = 0, ci = 0; const T = String(text).toUpperCase();
  for (let i = 0; i < T.length; i++) { const ch = T[i];
    if (ch === ' ') { continue; }
    const code = M.CODE[ch]; if (!code) continue;
    if (ev.length) t += (T[i - 1] === ' ' ? 7 : 3) * fu;
    code.split('').forEach((e, j) => { if (j) t += u; const d = (e === '-' ? 3 : 1) * u; ev.push({ t, d, ci: i, e }); t += d; });
    ci++; }
  return { ev, dur: t, u, fu }; };

/* Kartenbilder (Rückseite): Zeichen als Zeitstrahl in Einheiten, gleiche Farben und Formen wie die Schaubilder
   „morse-w1-takt“ und „morse-w1-tempo“ (Töne Sonnengelb, Pause zwischen Zeichen Blau, Wortpause Koralle, Einheitenraster grau).
   Abweichung für die Karte: viewBox 200 breit, Schrift ab 11, Einheiten fest (kein Tempo).
   App.morseBild.zeit(text, { wortpause, hl: 'pausen', marks: 'elemente' | 'silben', summe, legende }) */
App.morseBild = { zeit: (text, o = {}) => {
  const C = { sun: '#f3c96b', blue: '#8fb7e6', coral: '#e8937a', txt: '#eceef3', mute: '#a4abba', dim: '#7d8596' };
  const lab = (x, y, t, c = C.txt, s = 11, w = '', a = 'middle') => `<text x="${(+x).toFixed(1)}" y="${y}" fill="${c}" font-size="${s}" text-anchor="${a}"${w ? ` font-weight="${w}"` : ''}>${t}</text>`;
  const tl = M.timeline(text, { wpm: 1.2, eff: 1.2 }), T = String(text).toUpperCase();
  const total = tl.dur + (o.wortpause ? 7 : 0), k = Math.min(26, 184 / total), X0 = 100 - total * k / 2;
  const X = t => X0 + t * k, dimC = o.hl === 'pausen';
  let s = '';
  if (k >= 3.5) for (let i = 0; i <= total; i++) s += `<line x1="${X(i).toFixed(1)}" x2="${X(i).toFixed(1)}" y1="52" y2="${i % 5 === 0 ? 60 : 57}" stroke="${C.dim}" stroke-width="${i % 5 === 0 ? 1 : .6}"/>`;
  s += `<line x1="${X(0).toFixed(1)}" x2="${X(total).toFixed(1)}" y1="57" y2="57" stroke="${C.dim}" stroke-width=".6"/>`;
  const h = Math.max(8, Math.min(12, k * 1.4));
  tl.ev.forEach(e => { s += `<rect x="${X(e.t).toFixed(1)}" y="${48 - h}" width="${Math.max(1.2, e.d * k).toFixed(1)}" height="${h}" rx="${Math.min(h / 2, e.d * k / 2).toFixed(1)}" fill="${C.sun}"${dimC ? ' opacity=".35"' : ''}/>`; });
  let prev = null, gaps = [];
  for (let i = 0; i < T.length; i++) { if (T[i] === ' ' || !M.CODE[T[i]]) continue; const ev = tl.ev.filter(e => e.ci === i), a = ev[0].t, b = ev[ev.length - 1].t + ev[ev.length - 1].d;
    s += lab(X((a + b) / 2), 26, T[i], C.txt, 13, '600');
    if (prev != null) gaps.push([prev, a]); prev = b; }
  if (o.wortpause) gaps.push([tl.dur, total]);
  gaps.forEach(([a, b]) => { const g = b - a, col = g > 5 ? C.coral : C.blue, x1 = X(a) + .8, x2 = X(b) - .8;
    s += `<path d="M${x1.toFixed(1)} 68 H${x2.toFixed(1)}" stroke="${col}" stroke-width="${dimC ? 5 : 2.5}" stroke-linecap="round"/>`;
    if (dimC) s += `<rect x="${(x1 - 3).toFixed(1)}" y="63.5" width="${(x2 - x1 + 6).toFixed(1)}" height="9" rx="4.5" fill="none" stroke="#fff" stroke-width="1"/>`;
    if (x2 - x1 >= 6) s += lab((x1 + x2) / 2, 84, String(g), col, 11, '600'); });
  if (o.marks === 'elemente' || o.marks === 'silben') tl.ev.forEach((e, j) => { const n = tl.ev[j + 1];
    s += lab(X(e.t + e.d / 2), o.marks === 'silben' ? 84 : 72, o.marks === 'silben' ? (e.e === '-' ? 'dah' : n && n.ci === e.ci ? 'di' : 'dit') : (e.e === '-' ? '3' : '1'), o.marks === 'silben' ? C.sun : C.txt, 11, '600');
  });
  if (o.summe) s += `<path d="M${X(0).toFixed(1)} 94 V100 H${X(total).toFixed(1)} V94" fill="none" stroke="${C.mute}" stroke-width="1"/>` + lab(100, 114, o.summe, C.mute, 11);
  const H = o.summe || o.legende ? 124 : 96;
  if (o.legende) s += lab(100, o.summe ? 134 : 108, o.legende, C.mute, 11);
  return `<svg viewBox="0 0 200 ${o.summe && o.legende ? 142 : H}" role="img" aria-label="${T.trim()} als Zeitstrahl in Einheiten">${s}</svg>`;
},
/* Verwechsler-Paar übereinander wie im Schaubild „morse-w1-paare“ (Felder Panel-Grau, Töne Sonnengelb, Unterschiede Koralle).
   Abweichung für die Karte: viewBox 200 breit, Schrift ab 11, Klang-Silben unter jeder Zeile statt rechts daneben. */
paar: (a, b, why) => {
  const C = { sun: '#f3c96b', coral: '#e8937a', txt: '#eceef3', mute: '#a4abba', panel: '#2a303d' };
  const ca = M.CODE[a], cb = M.CODE[b], u = Math.min(9, 130 / Math.max(M.width(ca, 1), M.width(cb, 1)));
  let s = '';
  [[a, ca, cb, 22], [b, cb, ca, 74]].forEach(([c, code, other, y]) => { let x = 52;
    s += `<rect x="4" y="${y - 18}" width="192" height="46" rx="9" fill="${C.panel}"/><text x="24" y="${y + 6}" fill="${C.txt}" font-size="18" font-weight="600" text-anchor="middle">${c}</text>`;
    code.split('').forEach((e, j) => { if (j) x += u; const w = (e === '-' ? 3 : 1) * u, diff = other[j] !== e;
      s += `<rect x="${x.toFixed(1)}" y="${y - 5}" width="${w.toFixed(1)}" height="10" rx="5" fill="${diff ? C.coral : C.sun}"/>`; x += w; });
    s += `<text x="52" y="${y + 22}" fill="${C.mute}" font-size="11">${M.sound(c)}</text>`; });
  s += `<text x="100" y="${why ? 126 : 124}" fill="${C.mute}" font-size="11" text-anchor="middle">Koralle = hier anders</text>`;
  if (why) s += `<text x="100" y="140" fill="${C.mute}" font-size="11" text-anchor="middle">${why}</text>`;
  return `<svg viewBox="0 0 200 ${why ? 148 : 132}" role="img" aria-label="${a} und ${b} übereinander">${s}</svg>`;
} };

/* Ton: ein Oszillator, Lautstärke weich ein- und ausgeblendet (5 ms), damit es nicht klickt */
M.ac = () => { if (!M._ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; M._ac = new A(); } if (M._ac.state === 'suspended') M._ac.resume(); return M._ac; };
M.stop = () => { if (M.cur) { const c = M.cur; M.cur = null; try { const ac = M._ac, n = ac.currentTime; c.g.gain.cancelScheduledValues(n); c.g.gain.setValueAtTime(c.g.gain.value, n); c.g.gain.linearRampToValueAtTime(0, n + .01); c.o.stop(n + .03); } catch (e) {} clearTimeout(c.tm); if (c.end) c.end(true); } };
M.play = (text, o = {}, onEnd) => { M.stop(); const ac = M.ac(), tl = M.timeline(text, o); if (!ac || !tl.ev.length) { if (onEnd) onEnd(true); return null; }
  const st = Object.assign(M.get(), o), og = ac.createOscillator(), g = ac.createGain(), v = .32, r = .005, t0 = ac.currentTime + .08;
  og.type = 'sine'; og.frequency.value = st.hz; g.gain.value = 0; og.connect(g); g.connect(ac.destination);
  tl.ev.forEach(e => { const a = t0 + e.t, b = a + e.d; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + r); g.gain.setValueAtTime(v, b - r); g.gain.linearRampToValueAtTime(0, b); });
  og.start(t0 - .02); og.stop(t0 + tl.dur + .1);
  const cur = { o: og, g, t0, tl, end: onEnd, now: () => ac.currentTime - t0 };
  cur.tm = setTimeout(() => { if (M.cur === cur) { M.cur = null; if (onEnd) onEnd(false); } }, (tl.dur + .2) * 1000 + 80);
  M.cur = cur; return cur; };
/* Dauerton für die Tipptaste */
M.keyOn = () => { const ac = M.ac(); if (!ac) return; M.keyOff(true); const st = M.get(), og = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime;
  og.type = 'sine'; og.frequency.value = st.hz; g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.3, n + .005); og.connect(g); g.connect(ac.destination); og.start(n); M._key = { og, g }; };
M.keyOff = () => { const k = M._key; if (!k) return; M._key = null; try { const n = M._ac.currentTime; k.g.gain.cancelScheduledValues(n); k.g.gain.setValueAtTime(k.g.gain.value, n); k.g.gain.linearRampToValueAtTime(0, n + .005); k.og.stop(n + .02); } catch (e) {} };

/* SVG-Hilfe: Punkte und Striche als runde Balken (u = Breite einer Einheit) */
M.bars = (code, x, y, u, h, col) => { let s = '', p = x; code.split('').forEach((e, j) => { if (j) p += u; const w = (e === '-' ? 3 : 1) * u; s += `<rect x="${p.toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="${(h / 2).toFixed(1)}" fill="${col}"/>`; p += w; }); return s; };
M.width = (code, u) => code.split('').reduce((a, e, j) => a + (j ? u : 0) + (e === '-' ? 3 : 1) * u, 0);

/* ================= Kurs ================= */
const lexBars = (ch, col) => { const c = M.CODE[ch], u = Math.min(5, 50 / (M.width(c, 1) || 1)), w = M.width(c, u);
  return `<text x="0" y="-4" text-anchor="middle" font-size="26" font-weight="600" fill="#eceef3">${ch}</text>` + M.bars(c, -w / 2, 16, u, 5, col || '#f3c96b'); };
const TASTE = '<rect x="-27" y="12" width="54" height="9" rx="3" fill="#c9a27a"/><path d="M-20 12 L16 4" stroke="#eceef3" stroke-width="4" stroke-linecap="round"/><circle cx="18" cy="3" r="6" fill="#4a5266"/><circle cx="-20" cy="12" r="2.5" fill="#a4abba"/>' +
  '<rect x="-24" y="-20" width="5" height="5" rx="2.5" fill="#f3c96b"/><rect x="-15" y="-20" width="15" height="5" rx="2.5" fill="#f3c96b"/><rect x="4" y="-20" width="5" height="5" rx="2.5" fill="#f3c96b"/><rect x="13" y="-20" width="12" height="5" rx="2.5" fill="#f3c96b" opacity=".55"/>';

const MORSE = {
  id: 'morse', title: 'Morsen lernen', sub: 'Der Trainer · 6 Wochen', svg: TASTE,
  titelbildFile: 'content/morse/titelbild.js',
  standardGruppe: 'Grundlagen',
  lexikonHinweis: 'Zeichen und Takt nach der internationalen Norm ITU-R M.1677-1. Die Trefferquoten des Trainers werden nur auf diesem Gerät gespeichert.',
  weeks: [
    { n: 1, title: 'Takt und die ersten Zeichen', sub: 'Punkt, Strich, Pausen · Tempo nach PARIS · Koch-Methode · K M R S U A', file: 'content/morse/woche-01.js' },
    { n: 2, title: 'P T L O W I und der Punkt', sub: 'Sechs neue Zeichen · erste Wörter' },
    { n: 3, title: 'N J E F 0 Y V und das Komma', sub: 'Wörter als Klang hören' },
    { n: 4, title: 'G 5 / Q 9 Z H 3 8', sub: 'Zahlen und Rufzeichen' },
    { n: 5, title: 'B ? 4 2 7 C 1 D 6 X', sub: 'Die letzten Zeichen · ganze Sätze' },
    { n: 6, title: 'Klartext, Taste und Tempo-Test', sub: 'Geben mit der Taste · Abschlusstest · Abzeichen' }
  ]
};

MORSE.lexikon = [
  { key: 'morsecode', lektion: 'morse-w1-l1', name: 'Internationaler Morsecode', kurz: 'Zeichen aus kurz und lang', typ: 'Code für Buchstaben, Ziffern und Satzzeichen', woche: 1,
    svg: '<circle r="26" fill="#2a303d"/>' + M.bars('.-', -24, -9, 4, 6, '#f3c96b') + M.bars('-.-', -2, -9, 4, 6, '#8fb7e6') + M.bars('...', -16, 9, 4, 6, '#94d6bf') + M.bars('--', 6, 9, 4, 6, '#e8937a'),
    daten: [['Norm', 'ITU-R M.1677-1 (2009)', { l: 'morse-w1-l1', at: 'Empfehlung ITU-R M.1677-1 von 2009' }], ['Bausteine', 'Punkt (dit), Strich (dah)', { l: 'morse-w1-l1', at: 'Der kurze Ton heißt dit, der lange dah' }], ['Kürzestes Zeichen', 'E = ·', { l: 'morse-w1-l1', at: 'E ist ein einziger Punkt' }], ['Längstes Ziffernzeichen', '0 = – – – – –'], ['Vereinheitlicht', '1865, Paris', { l: 'morse-w1-l1', at: 'Internationalen Telegrafenkongress in Paris' }]],
    besonders: [{ l: 'morse-w1-l1', at: 'Damit häufige Buchstaben schnell gehen', html: 'Häufige Buchstaben bekamen kurze Zeichen: E ist nur ein Punkt, T nur ein Strich.' }, { l: 'morse-w1-l1', at: 'zählte Vail der Überlieferung nach die Bleilettern', html: 'Alfred Vail soll dazu die Bleilettern einer Zeitungsdruckerei gezählt haben.' }] },
  { key: 'takt', lektion: 'morse-w1-l1', name: 'Takt und Einheit', kurz: '1 – 3 – 1 – 3 – 7', typ: 'Zeitregeln des Morsecodes', woche: 1,
    svg: [[1, '#f3c96b'], [1, 0], [3, '#f3c96b'], [3, 0], [3, '#8fb7e6'], [1, 0], [1, '#8fb7e6']].reduce((a, s) => { const x = a.x; a.x += s[0] * 6; if (s[1]) a.s += `<rect x="${x}" y="-4" width="${s[0] * 6}" height="8" rx="4" fill="${s[1]}"/>`; return a; }, { x: -39, s: '' }).s + [...Array(14)].map((_, i) => `<line x1="${-39 + i * 6}" x2="${-39 + i * 6}" y1="10" y2="14" stroke="#a4abba" stroke-width="1"/>`).join('') + '<text x="0" y="-12" text-anchor="middle" font-size="10" fill="#a4abba">A  ·  N</text>',
    daten: [['Punkt (dit)', '1 Einheit', { l: 'morse-w1-l1', at: 'der Länge eines Punkts' }], ['Strich (dah)', '3 Einheiten', { l: 'morse-w1-l1', at: 'Ein Strich ist drei Punkte lang' }], ['Pause im Zeichen', '1 Einheit', { l: 'morse-w1-l1', at: 'zwischen den Teilen eines Zeichens dauert eine Einheit' }], ['Pause zwischen Zeichen', '3 Einheiten', { l: 'morse-w1-l1', at: 'die Pause zwischen zwei Zeichen drei Einheiten' }], ['Pause zwischen Wörtern', '7 Einheiten', { l: 'morse-w1-l1', at: 'zwischen zwei Wörtern sieben Einheiten' }]],
    besonders: [{ l: 'morse-w1-l1', at: 'Die Norm legt nur das Verhältnis fest, nicht die Dauer', html: 'Nur das Verhältnis ist festgelegt, nicht die Dauer: Wie lang eine Einheit ist, bestimmt das Tempo.' }] },
  { key: 'dit-dah', lektion: 'morse-w1-l1', name: 'Dit und Dah', kurz: 'Die Sprache der Funker', typ: 'Lautschrift für Morsezeichen', woche: 1,
    svg: '<text x="0" y="-4" text-anchor="middle" font-size="15" fill="#eceef3">dah-di-dah</text>' + M.bars('-.-', -18, 12, 4, 6, '#f3c96b'),
    daten: [['dit', 'kurzes Element am Zeichenende', { l: 'morse-w1-l1', at: 'Der kurze Ton heißt dit' }], ['di', 'kurzes Element davor', { l: 'morse-w1-l1', at: 'wird er zu einem knappen di' }], ['dah', 'langes Element', { l: 'morse-w1-l1', at: 'der lange dah' }], ['Beispiel K', 'dah-di-dah', { l: 'morse-w1-l1', at: 'Das K klingt also' }]],
    besonders: [{ l: 'morse-w1-l1', at: 'muss im Kopf erst übersetzen', html: 'Wer Punkte und Striche als Bild lernt, muss im Kopf übersetzen.' }, { l: 'morse-w1-l1', at: 'Wer sich die Zeichen als Klang einprägt', html: 'Wer „dah-di-dah“ als Klang lernt, hört das K sofort.' }] },
  { key: 'morse-vail', lektion: 'morse-w1-l1', name: 'Samuel Morse und Alfred Vail', kurz: 'Telegraf und Code', typ: 'Erfinder des Telegrafen-Codes, USA', woche: 1, gruppe: 'Geschichte',
    svg: '<rect x="-26" y="-14" width="52" height="30" rx="5" fill="#c9a27a"/><rect x="-20" y="-8" width="40" height="18" rx="3" fill="#e2cc9b"/><path d="M-16 4 L-8 4 M-4 4 L8 4 M12 4 L16 4" stroke="#4a5266" stroke-width="3" stroke-linecap="round"/><path d="M-30 22 Q0 12 30 22" stroke="#a4abba" stroke-width="1.5" fill="none"/>',
    daten: [['Telegraf', 'Morse, 1837', { l: 'morse-w1-l1', at: 'baute 1837 einen elektromagnetischen' }], ['Buchstaben-Code', 'Vail, ab 1838', { l: 'morse-w1-l1', at: 'entwickelte ab 1838 einen Code' }], ['Erste Linie', 'Washington–Baltimore', { l: 'morse-w1-l1', at: 'auf der ersten Linie von Washington' }], ['Erste Nachricht', '24. Mai 1844', { l: 'morse-w1-l1', at: 'Am 24. Mai 1844' }]],
    besonders: [{ l: 'morse-w1-l1', at: 'eigentlich Maler', html: 'Morse war eigentlich Maler.' }, { l: 'morse-w1-l1', at: 'What hath God wrought', html: 'Die erste offizielle Nachricht lautete „What hath God wrought“ – „Was hat Gott gewirkt“.' }] },
  { key: 'gerke', lektion: 'morse-w1-l1', name: 'Friedrich Clemens Gerke', kurz: 'Vater des heutigen Codes', typ: 'Telegrafeninspektor in Hamburg', woche: 1, gruppe: 'Geschichte',
    svg: '<path d="M-26 18 L-26 -6 L-14 -16 L-2 -6 L-2 18Z" fill="#e2cc9b"/><rect x="6" y="-20" width="4" height="38" fill="#a4abba"/><path d="M8 -18 L-30 -10 M8 -18 L30 -10" stroke="#a4abba" stroke-width="1"/>' + M.bars('-.-', 12, 4, 3, 4, '#f3c96b'),
    daten: [['Jahr', '1848', { l: 'morse-w1-l1', at: '1848 überarbeitete ihn' }], ['Linie', 'Hamburg–Cuxhaven', { l: 'morse-w1-l1', at: 'Telegrafenlinie Hamburg–Cuxhaven' }], ['Neu', 'nur noch zwei Längen', { l: 'morse-w1-l1', at: 'im Wesentlichen zwei Tonlängen' }], ['Grundlage für', 'den internationalen Code', { l: 'morse-w1-l1', at: 'Seine Fassung setzte sich in Europa durch' }]],
    besonders: [{ l: 'morse-w1-l1', at: 'Die verschieden langen Pausen innerhalb der Zeichen', html: 'Vails amerikanischer Code kannte noch verschieden lange Pausen innerhalb von Zeichen.' }, { l: 'morse-w1-l1', at: 'Seine Fassung setzte sich in Europa durch', html: 'Gerke vereinfachte das – fast alle heutigen Zeichen gehen auf seine Fassung zurück.' }] },
  { key: 'paris', lektion: 'morse-w1-l2', name: 'PARIS-Norm', kurz: 'Wörter pro Minute', typ: 'Maß für das Morsetempo', woche: 1,
    svg: '<text x="0" y="-6" text-anchor="middle" font-size="17" font-weight="600" fill="#eceef3">PARIS</text><rect x="-26" y="6" width="43.5" height="7" rx="3.5" fill="#f3c96b"/><rect x="19" y="6" width="7" height="7" rx="3.5" fill="#e8937a"/><text x="0" y="26" text-anchor="middle" font-size="9" fill="#a4abba">50 Einheiten</text>',
    daten: [['„PARIS“ mit Wortpause', '50 Einheiten', { l: 'morse-w1-l2', at: 'samt der Wortpause danach ist genau 50 Einheiten lang' }], ['Einheit', '1200 ms ÷ WpM', { l: 'morse-w1-l2', at: 'Einheit = 1200 ms' }], ['Bei 20 WpM', '60 ms pro Punkt', { l: 'morse-w1-l2', at: '60 ms pro Einheit' }], ['Buchstaben pro Minute', '5 × WpM', { l: 'morse-w1-l2', at: 'Wort im Mittel fünf Buchstaben' }], ['Alternative', 'CODEX (60 Einheiten)', { l: 'morse-w1-l2', at: 'Normwort ist CODEX mit 60 Einheiten' }]],
    besonders: [{ l: 'morse-w1-l2', at: 'samt der Wortpause danach ist genau 50 Einheiten lang', html: 'Das Wort „PARIS“ samt Wortpause ist genau 50 Einheiten lang.' }, { l: 'morse-w1-l2', at: 'Wer PARIS zwanzigmal in einer Minute sendet', html: 'Wer es <span class="nw">20-mal</span> pro Minute schafft, morst <span class="nw">20\u00A0WpM.</span>' }] },
  { key: 'farnsworth', lektion: 'morse-w1-l2', name: 'Farnsworth-Methode', kurz: 'Schnelle Zeichen, lange Pausen', typ: 'Lernhilfe beim Hören', woche: 1, gruppe: 'Methoden',
    svg: M.bars('-.-', -27, 0, 3, 6, '#f3c96b') + M.bars('--', 9, 0, 3, 6, '#f3c96b') + '<path d="M-6 -10 L6 -10" stroke="#8fb7e6" stroke-width="1.5"/><path d="M-6 -13 L-6 -7 M6 -13 L6 -7" stroke="#8fb7e6" stroke-width="1.5"/><text x="0" y="20" text-anchor="middle" font-size="9" fill="#a4abba">Pause gedehnt</text>',
    daten: [['Benannt nach', 'Donald R. Farnsworth, W6TTB', { l: 'morse-w1-l2', at: 'nach dem amerikanischen Funkamateur' }], ['Zeichen', 'im vollen Tempo', { l: 'morse-w1-l2', at: 'Die Zeichen selbst kommen im vollen Tempo' }], ['Pausen', 'gedehnt', { l: 'morse-w1-l2', at: 'Pausen zwischen den Zeichen und Wörtern werden gedehnt' }], ['Formel', 'Jon Bloom, ARRL (1990)', { l: 'morse-w1-l2', at: 'Jon Bloom vom amerikanischen' }]],
    besonders: [{ l: 'morse-w1-l2', at: 'Die Zeichen klingen von Anfang an so', html: 'Die Zeichen klingen von Anfang an so wie später.' }, { l: 'morse-w1-l2', at: 'Mit wachsender Übung verkürzt man die Pausen', html: 'Nur die Denkpausen dazwischen sind länger; mit wachsender Übung schrumpfen sie.' }],
    abschnitte: [{ titel: 'Pausen schrittweise kürzen', lektion: 'morse-w2-l4', absaetze: [
        { l: 'morse-w1-l5', at: 'Liegt deine Quote bei 90 % oder darüber', html: 'Neue Zeichen haben Vorrang: Ein Zeichen kommt ab etwa 90 % dazu, auch wenn die Pausen noch gedehnt sind.' },
        { l: 'morse-w2-l4', at: 'Genau dafür gibt es die Pausen-Leiter', html: 'Die Pausen kürzt man nebenbei in kleinen Schritten (Faustregel: 1–2 WpM), sobald eine Stufe leicht fällt – in diesem Kurs mit der <span class="nw">Pausen-Leiter</span> aus Woche 2.' },
        { l: 'morse-w2-l4', at: 'Kommt ein neues Zeichen dazu und die Quote sinkt', html: 'Nach einem neuen Zeichen darf man wieder einen Schritt zurückgehen.' },
        { html: 'Spätestens wenn alle Zeichen sitzen, schließt man die Lücke ganz.' } ] }] },
  { key: 'koch', lektion: 'morse-w1-l3', name: 'Koch-Methode', kurz: 'Zwei Zeichen, volles Tempo', typ: 'Lernmethode für Morsecode', woche: 1, gruppe: 'Methoden',
    svg: '<rect x="-26" y="10" width="10" height="10" rx="2" fill="#f3c96b"/><rect x="-13" y="2" width="10" height="18" rx="2" fill="#f3c96b"/><rect x="0" y="-6" width="10" height="26" rx="2" fill="#f3c96b"/><rect x="13" y="-14" width="10" height="34" rx="2" fill="#f3c96b" opacity=".55"/><text x="-21" y="7" text-anchor="middle" font-size="8" fill="#eceef3">K</text><text x="-8" y="-1" text-anchor="middle" font-size="8" fill="#eceef3">M</text><path d="M-28 -18 L22 -24" stroke="#94d6bf" stroke-width="1.5" stroke-dasharray="3 2"/><text x="24" y="-18" font-size="8" fill="#94d6bf">90 %</text>',
    daten: [['Entwickelt von', 'Ludwig Koch', { l: 'morse-w1-l3', at: 'Der Psychologe Ludwig Koch' }], ['Entstanden', '1936, TH Braunschweig', { l: 'morse-w1-l3', at: 'Technischen Hochschule Braunschweig' }], ['Start', 'zwei Zeichen, z. B. K und M', { l: 'morse-w1-l3', at: 'Mit nur zwei Zeichen beginnen' }], ['Neues Zeichen', 'ab etwa 90 % Treffern', { l: 'morse-w1-l3', at: 'wenn man die bisherigen zu etwa 90 Prozent' }], ['Tempo', 'von Anfang an das Zieltempo', { l: 'morse-w1-l3', at: 'Von Anfang an im Zieltempo hören' }]],
    besonders: [{ l: 'morse-w1-l3', at: 'zerfällt ein Zeichen in seine Einzelteile', html: 'Koch beobachtete, dass langsam gemorste Zeichen in einzelne Punkte und Striche zerfallen. Erst ab etwa 50 Zeichen pro Minute hört man sie als Ganzes.' }] },
  ...[['K', 'morse-w1-l3', 'Platz 1', 'dah-di-dah', 'R (di-dah-dit) – genau umgekehrt', [{ html: 'Bedeutet im Funk auch „bitte senden“.' }],
      { platz: { l: 'morse-w1-l3', at: 'Deine ersten beiden Zeichen sind also K und M' }, verw: { l: 'morse-w1-l4', at: 'genau das Gegenteil des K' }, laenge: { l: 'morse-w1-l1', at: 'Ein Strich ist drei Punkte lang' } }],
    ['M', 'morse-w1-l3', 'Platz 2', 'dah-dah', 'K (dah-di-dah) – gleicher Anfang, K ist länger', [{ l: 'morse-w1-l3', at: 'Das M sind einfach zwei lange Töne', html: 'Zwei lange Töne.' }, { html: 'Einer allein ist T, drei ergeben O.' }],
      { platz: { l: 'morse-w1-l3', at: 'Deine ersten beiden Zeichen sind also K und M' }, verw: { l: 'morse-w1-l3', at: 'Beide beginnen mit einem langen Ton' }, laenge: { l: 'morse-w1-l1', at: 'Ein Strich ist drei Punkte lang' } }],
    ['R', 'morse-w1-l4', 'Platz 3', 'di-dah-dit', 'K (dah-di-dah) – genau umgekehrt', [{ l: 'morse-w1-l4', at: 'r übrigens „verstanden“ (vom englischen received)', html: 'Im Funk heißt R „verstanden“ (received).' }]],
    ['S', 'morse-w1-l4', 'Platz 4', 'di-di-dit', 'U (di-di-dah) – nur das Ende ist anders', [{ l: 'morse-w1-l4', at: 'ein kleiner triller', html: 'Drei kurze Töne, sehr schnell vorbei – wie ein kleiner Triller.' }]],
    ['U', 'morse-w1-l4', 'Platz 5', 'di-di-dah', 'S (di-di-dit) – das Ende ist lang', [{ l: 'morse-w1-l4', at: 'mit der Betonung am Schluss', html: 'Klingt wie ein Anlauf mit einem langen Ton am Schluss.' }],
      { platz: { l: 'morse-w1-l3', at: 'folgt einer weit verbreiteten Folge' }, verw: { l: 'morse-w1-l4', at: 'Das U beginnt genauso, endet aber mit einem langen Ton' }, laenge: { l: 'morse-w1-l1', at: 'Ein Strich ist drei Punkte lang' } }],
    ['A', 'morse-w1-l5', 'Platz 6', 'di-dah', 'R (di-dah-dit) – bei A fehlt das Schluss-dit', [{ l: 'morse-w1-l5', at: 'wie ein „a-ha“', html: 'Eins der häufigsten Zeichen: kurz, dann lang – „a-ha“.' }]]]
    /* optionales 7. Element: weitere Sprungziele { platz, verw, laenge } (nachgerüstet 24.12.2026) */
    .map(([ch, l, platz, kl, verw, bes, sp = {}]) => ({ key: 'z-' + ch.toLowerCase(), lektion: l, name: 'Zeichen ' + ch, kurz: kl, typ: 'Morsezeichen', woche: 1, gruppe: 'Zeichen', svg: lexBars(ch),
      daten: [['Code', M.pretty(ch)], ['Klang', kl, { l, at: kl }], ['Länge', M.width(M.CODE[ch], 1) + ' Einheiten', sp.laenge], ['Koch-Folge', platz, sp.platz], ['Verwechslung', verw, sp.verw]].map(d => d[2] ? d : d.slice(0, 2)), besonders: bes })),
  /* Woche 2 (optionales 7. Element wie oben: weitere Sprungziele { platz, verw, laenge }; nachgerüstet 25.12.2026 für O, W, I) */
  ...[['P', 'morse-w2-l1', 'Platz 7', 'di-dah-dah-dit', 'W (di-dah-dah) – P hat noch ein dit am Ende', [{ l: 'morse-w2-l1', at: 'vorwärts und rückwärts ist', html: 'Vorwärts und rückwärts gleich: kurz, lang, lang, kurz.' }, { l: 'morse-w2-l1', at: 'im deutschen sogar unter 1', html: 'Im Deutschen ein seltener Buchstabe.' }]],
    ['T', 'morse-w2-l1', 'Platz 8', 'dah', 'M (dah-dah) – T ist nur ein einziges dah', [{ html: 'Ein langer Ton, dann Stille.' }, { l: 'morse-w2-l1', at: 'anderer zeichen huscht es leicht vorbei', html: 'Huscht im Strom leicht vorbei.' }]],
    ['L', 'morse-w2-l2', 'Platz 9', 'di-dah-di-dit', 'R (di-dah-dit) – L hat ein dit mehr', [{ l: 'morse-w2-l2', at: 'es mit betonung', html: 'Ein R mit Anhang: Die Betonung liegt vorn, hinten rollen zwei kurze Töne aus.' }]],
    ['O', 'morse-w2-l2', 'Platz 10', 'dah-dah-dah', 'M (dah-dah) – O hat drei dahs', [{ l: 'morse-w2-l2', at: 'das o ein breites, fast feierliches', html: 'Drei lange Töne.' }, { l: 'morse-w2-l2', at: 'das ist sos', html: 'Zusammen mit S das Herz von SOS.' }],
      { platz: { l: 'morse-w1-l3', at: 'folgt einer weit verbreiteten Folge' }, verw: { l: 'morse-w2-l2', at: 'das m sind zwei lange töne, das o drei' }, laenge: { l: 'morse-w2-l2', at: '11 einheiten; m = dah-dah' } }],
    ['W', 'morse-w2-l3', 'Platz 11', 'di-dah-dah', 'P (di-dah-dah-dit) – W fehlt das Schluss-dit', [{ l: 'morse-w2-l3', at: 'stell dir das w wie ein a vor', html: 'Ein A, das noch einmal ausholt: A plus dah.' }],
      { platz: { l: 'morse-w1-l3', at: 'folgt einer weit verbreiteten Folge' }, verw: { l: 'morse-w2-l3', at: 'wer das w kennt, hört im p' } }],
    ['I', 'morse-w2-l3', 'Platz 12', 'di-dit', 'S (di-di-dit) – I hat nur zwei dits', [{ l: 'morse-w2-l3', at: 'und im deutschen einer der häufigsten', html: 'So kurz wie das T, im Deutschen einer der häufigsten Buchstaben.' }],
      { platz: { l: 'morse-w1-l3', at: 'folgt einer weit verbreiteten Folge' }, verw: { l: 'morse-w2-l3', at: 'ein dit weniger als das s' }, laenge: { l: 'morse-w2-l3', at: 'das i ist so kurz wie das t' } }],
    ['.', 'morse-w2-l5', 'Platz 13', 'di-dah-di-dah-di-dah', 'A A A – der Punkt hat keine Buchstabenpausen', [{ html: 'Der Punkt klingt wie dreimal A am Stück.' }, { l: 'morse-w2-l5', at: 'ist mit 17 einheiten dein bisher', html: 'Mit 17 Einheiten das längste Zeichen der ersten beiden Wochen.' }]]]
    .map(([ch, l, platz, kl, verw, bes, sp = {}]) => ({ key: ch === '.' ? 'z-punkt' : 'z-' + ch.toLowerCase(), lektion: l, name: ch === '.' ? 'Zeichen Punkt' : 'Zeichen ' + ch, kurz: kl, typ: ch === '.' ? 'Morsezeichen (Satzzeichen)' : 'Morsezeichen', woche: 2, gruppe: 'Zeichen', svg: lexBars(ch),
      daten: [['Code', M.pretty(ch)], ['Klang', kl, { l, at: kl }], ['Länge', M.width(M.CODE[ch], 1) + ' Einheiten', sp.laenge], ['Koch-Folge', platz, sp.platz], ['Verwechslung', verw, sp.verw]].map(d => d[2] ? d : d.slice(0, 2)), besonders: bes })),
  { key: 'sos', lektion: 'morse-w2-l2', name: 'SOS', kurz: 'Das Notzeichen', typ: 'Betriebszeichen (prosign)', woche: 2, gruppe: 'Geschichte',
    svg: '<circle r="27" fill="#2a303d"/>' + M.bars('...---...', -23, 6, 2, 6, '#e8937a') + '<text x="0" y="-9" text-anchor="middle" font-size="11" font-weight="600" fill="#eceef3">SOS</text>',
    daten: [['Klang', 'di-di-dit dah-dah-dah di-di-dit'], ['Gesendet', 'als ein Zeichen'], ['Länge', '23 Einheiten'], ['Deutschland', 'ab 1. April 1905', { l: 'morse-w2-l2', at: 'april 1905 in den deutschen' }], ['International', 'Berlin 1906, gültig 1908', { l: 'morse-w2-l2', at: 'in deutschland, 1906 in berlin international' }]],
    besonders: [{ l: 'morse-w2-l2', at: '„save our souls“ wurde erst später', html: 'Die Buchstaben bedeuten nichts – „Save Our Souls“ wurde erst später hineingedeutet.' }, { l: 'morse-w2-l2', at: 'im april 1912 sank, funkten ihre', html: 'Die Titanic funkte 1912 abwechselnd CQD und SOS.' }] },
  { key: 'lichtmorsen', lektion: 'morse-w2-l3', name: 'Lichtmorsen', kurz: 'Morsezeichen mit Licht', typ: 'Signallampe, Blinkgerät, Leuchtfeuer', woche: 2, gruppe: 'Geschichte',
    svg: '<rect x="-20" y="-12" width="22" height="24" rx="5" fill="#a4abba"/><rect x="2" y="-9" width="6" height="18" rx="2" fill="#f3c96b"/><path d="M12 -4 L28 -12 M12 0 L30 0 M12 4 L28 12" stroke="#f3c96b" stroke-width="2" stroke-linecap="round" opacity=".8"/><rect x="-14" y="12" width="10" height="10" rx="2" fill="#7d8596"/>',
    daten: [['Tempo', 'etwa 8 WpM'], ['Heute', 'Kriegsschiffe, z. B. bei Funkstille', { l: 'morse-w2-l3', at: 'etwa wenn funkstille herrscht' }], ['Leuchtfeuer', 'Kennung „Mo(A)“ usw.', { l: 'morse-w2-l3', at: 'morsezeichen als kennung' }], ['Blinkgerät (1. Weltkrieg)', 'mittleres Modell: 4 km Tag, 8 km Nacht', { l: 'morse-w2-l3', at: 'reichte etwa 4 km weit am' }]],
    besonders: [{ l: 'morse-w2-l3', at: 'kurzes aufleuchten für dit, dreimal', html: 'Gleiche Regeln wie beim Ton: kurzes Aufleuchten für dit, dreimal so langes für dah, dazwischen Dunkel.' }] },
  { key: 'wortklang', lektion: 'morse-w2-l4', name: 'Wörter als Klang', kurz: 'Ganze Wörter hören', typ: 'Lernziel beim Hören', woche: 2, gruppe: 'Methoden',
    svg: '<text x="0" y="-6" text-anchor="middle" font-size="16" font-weight="600" fill="#eceef3">TOR</text>' + M.bars('-', -27, 12, 2, 6, '#f3c96b') + M.bars('---', -15, 12, 2, 6, '#f3c96b') + M.bars('.-.', 13, 12, 2, 6, '#f3c96b'),
    daten: [['Wortpause', '7 Einheiten', { l: 'morse-w2-l4', at: 'kommt (7 einheiten, mit gedehnten' }], ['Ziel', 'kurze Wörter als ein Klangbild', { l: 'morse-w2-l4', at: 'ein eigenes klangbild' }], ['Falle', 'nach zwei Buchstaben raten']],
    besonders: [{ l: 'morse-w2-l4', at: 'ein eigenes klangbild', html: 'Wer viel übt, hört häufige kurze Wörter nicht mehr als einzelne Zeichen, sondern als ein eigenes Klangbild – so wie man ein gesprochenes Wort nicht buchstabiert.' }] }
];


/* ================= Tägliches Training „Heute trainieren“ (Kern ab 1.2) =================
   Geübt werden alle Zeichen aus abgeschlossenen Lektionen (Lexikon-Einträge vom Typ Morsezeichen) plus vom Training
   freigeschaltete Zeichen (Schlüssel 'stufe'). Eine Einheit läuft in Runden, immer in derselben Leiter:
   1. Neues Zeichen kennenlernen und mit seinem ähnlichsten vergleichen (nur solange es neu ist),
   2. Verwechsler-Paar, wenn zwei Zeichen öfter vertauscht werden (Schlüssel 'verw'),
   3. Einzelzeichen gemischt, 4. Fünfergruppen als Prüfung – ab 90 % kommt das nächste Zeichen (Koch-Regel).
   Danach optional Echo oder Wörter. Darunter lassen sich alle Übungen einzeln wählen. */
(() => {
  const C = { sun: '#f3c96b', ok: '#8fd3a8', bad: '#ec8f8f', mute: '#a4abba', dim: '#7d8596', panel: '#2a303d', panel2: '#323947', mint: '#94d6bf', coral: '#e8937a' };
  const U = () => App.uebung, NB = '\u00A0', NNB = '\u202F';
  const pct = v => Math.round(v * 100) + NNB + '%';
  const ausLektionen = () => (MORSE.lexikon || []).filter(e => e.typ === 'Morsezeichen' && U().erledigt(e.lektion)).length;
  const stufe = () => Math.min(M.KOCH.length, Math.max(ausLektionen(), (U().get(KID, 'stufe') || {}).n || 0));
  const zeichen = () => M.KOCH.slice(0, stufe());
  const quoteOf = (st, ch) => { const e = st[ch]; return e && e.r && e.r.length ? e.r.reduce((a, b) => a + b, 0) / e.r.length : null; };
  const sicher = (st, ch) => { const e = st[ch]; return e && e.r && e.r.length >= 10 && quoteOf(st, ch) >= .9; };
  const name = ch => ({ '.': 'Punkt', ',': 'Komma', '/': 'Schrägstrich', '?': 'Fragezeichen', '=': 'Trennung' })[ch] || ch;
  const tage = n => { const o = []; for (let i = n - 1; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5); o.push(d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')); } return o; };
  /* Ähnlichkeit zweier Zeichen: Editierabstand der Codes (dit/dah), bei Gleichstand die ähnlichere Länge */
  const abst = (a, b) => { const x = M.CODE[a], y = M.CODE[b], d = Array.from({ length: x.length + 1 }, (_, i) => [i, ...Array(y.length).fill(0)]);
    for (let j = 1; j <= y.length; j++) d[0][j] = j; for (let i = 1; i <= x.length; i++) for (let j = 1; j <= y.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    return d[x.length][y.length] + Math.abs(x.length - y.length) * .01; };
  const aehnlich = (ch, pool) => pool.filter(c => c !== ch).sort((a, b) => abst(ch, a) - abst(ch, b))[0];
  /* Verwechslungen: Zähler pro Paar 'A|B' (alphabetisch), steigt bei Vertauschen, sinkt nach einer guten Vergleichsrunde */
  const vkey = (a, b) => [a, b].sort().join('|');
  const verw = () => (U().get(KID, 'verw') || {}).p || {};
  const verwAdd = (a, b, d) => { const p = Object.assign({}, verw()), k = vkey(a, b); p[k] = Math.max(0, (p[k] || 0) + d); if (!p[k]) delete p[k]; U().set(KID, 'verw', { p }); };
  M.verwechselt = (gesendet, getippt) => { if (U() && U().set && gesendet !== getippt && M.CODE[getippt]) verwAdd(gesendet, getippt, 1); };
  const topPaar = z => { const p = verw(); return Object.keys(p).map(k => [k.split('|'), p[k]]).filter(([ab, n]) => n >= 3 && ab.every(c => z.includes(c))).sort((a, b) => b[1] - a[1])[0]; };
  const heuteGerade = () => new Date().getDate() % 2 === 0;

  const EINZELN = [
    ['morse-w1-drill', 'Hör-Trainer', 'Einzelne Zeichen hören und antippen', z => ({ set: z.join('') })],
    ['morse-w1-paare', 'Verwechsler-Duell', 'Zwei ähnliche Zeichen auseinanderhalten', () => ({})],
    ['morse-w2-gruppen', 'Fünfergruppen', 'Der Koch-Test: fünf Zeichen am Stück', () => ({}), z => z.length >= 6],
    ['morse-w1-gruppen', 'Fünfergruppen', 'Der Koch-Test: fünf Zeichen am Stück', () => ({}), z => z.length < 6],
    ['morse-w2-fangen', 'Fang das Zeichen', 'Im laufenden Strom ein Zeichen erkennen', z => ({ ziele: z.slice(-2).join(''), pool: z.slice(0, -2).join('') }), z => z.length >= 4],
    ['morse-w2-echo', 'Echo', 'Hören und selbst mit der Taste zurückgeben', z => ({ set: z.join('') })],
    ['morse-w2-woerter', 'Wörter', 'Kurze Wörter als Klangbild erkennen', () => ({}), z => z.length >= 12]
  ];

  (App.trainer = App.trainer || {}).morse = {
    titel: 'Heute trainieren',
    karte() { if (!U() || !U().set) return null; const z = zeichen(); if (z.length < 2) return null; const st = M.stats(), t = M.tag(), si = z.filter(ch => sicher(st, ch)).length;
      return { lbl: 'Heute trainieren', nm: 'Hör-Training in Runden', icon: `<circle r="26" fill="#2a303d"/>${M.bars('-.-', -17, 0, 3.4, 7, C.sun)}`,
        sub: t.n ? `Heute ${Math.max(1, Math.round((t.sek || 0) / 60))}${NB}Min. · ${pct(t.ok / t.n)} richtig` : `${z.length} Zeichen · ${si} davon sicher` }; },
    seite(el) {
      let stop = null, timers = [], start = 0, aktiv = false;
      const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
      const halt = () => { timers.forEach(clearTimeout); timers = []; M.stop(); if (stop) { try { stop(); } catch (e) {} stop = null; } };
      const q = k => el.querySelector(`[data-k="${k}"]`);
      const kurve = () => { const T = tage(14), W = 320, bw = W / 14, y9 = 70 - 60 * .9; let s = `<line x1="0" x2="${W}" y1="${y9}" y2="${y9}" stroke="${C.mint}" stroke-width="1" stroke-dasharray="3 3"/><text x="${W}" y="${y9 - 4}" text-anchor="end" font-size="10" fill="${C.mint}">90${NNB}%</text>`;
        T.forEach((d, i) => { const t = M.tag(d), x = i * bw + 3, w = bw - 6; if (t.n) { const v = t.ok / t.n, h = Math.max(3, 60 * v); s += `<rect x="${x.toFixed(1)}" y="${(70 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${v >= .9 ? C.ok : C.sun}" opacity="${i === 13 ? 1 : .75}"/>`; }
          else s += `<rect x="${x.toFixed(1)}" y="66" width="${w.toFixed(1)}" height="4" rx="2" fill="${C.panel2}"/>`;
          if (i % 7 === 6 || i === 0) s += `<text x="${i === 0 ? 0 : i === 13 ? W : (x + w / 2).toFixed(1)}" y="84" text-anchor="${i === 0 ? 'start' : i === 13 ? 'end' : 'middle'}" font-size="10" fill="${C.dim}">${i === 13 ? 'heute' : d.slice(8) + '.' + d.slice(5, 7) + '.'}</text>`; });
        return `<svg viewBox="0 -4 ${W} 92" style="width:100%;display:block">${s}</svg>`; };
      const uebersicht = () => { const z = zeichen(), st = M.stats(), si = z.filter(c => sicher(st, c)).length;
        const chips = z.map(c => { const v = quoteOf(st, c), f = v == null ? C.panel2 : sicher(st, c) ? C.ok : v >= .7 ? C.sun : C.bad;
          return `<span style="display:inline-flex;flex-direction:column;align-items:center;min-width:34px;padding:5px 4px 4px;border-radius:10px;background:${C.panel}"><b style="font-size:17px">${c}</b><i style="display:block;width:18px;height:4px;border-radius:2px;margin-top:3px;background:${f}"></i></span>`; }).join('');
        const tg = tage(7).filter(d => M.tag(d).n).length, tp = topPaar(z);
        return `<div class="card" style="padding:14px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>Deine Zeichen</b><span class="small mute">${si} von ${z.length} sicher</span></div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 4px">${chips}</div>
          <div class="small mute">Grün = sicher (90${NNB}% der letzten Antworten), gelb = fast, rot = noch wackelig.${tp ? ` Oft verwechselt: ${tp[0].map(name).join(' und ')}.` : ''}</div></div>
          <div class="card" style="padding:14px;margin-top:10px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b>Die letzten 14 Tage</b><span class="small mute">${tg} von 7 Tagen geübt</span></div>
          <div style="margin-top:8px">${kurve()}</div><div class="small mute">Trefferquote pro Tag – Lektionen und Training zusammen.</div></div>`; };
      const einzelListe = z => EINZELN.filter(e => (!e[4] || e[4](z)) && App.widgets && App.widgets[e[0]]).map((e, i) => `<button class="card cont" data-ex="${EINZELN.indexOf(e)}" style="margin-top:8px"><div><div class="nm" style="font-size:16px">${e[1]}</div><div class="small mute">${e[2]}</div></div><span class="go">${ICON_GO}</span></button>`).join('');
      const ICON_GO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';

      /* ---------- Startseite ---------- */
      const startseite = kopf => { halt(); if (aktiv) { M.addSek((Date.now() - start) / 1000); aktiv = false; }
        const z = zeichen();
        el.innerHTML = (kopf || '') + uebersicht() + `<button class="btn pri full" data-k="go" style="margin-top:14px">▶ Heute trainieren</button>
          <p class="note" style="margin-top:8px">Etwa 5 Minuten in Runden: ${z.length && neuesZeichen(z) ? 'neues Zeichen kennenlernen, ' : ''}Verwechsler, Einzelzeichen, Fünfergruppen. Schwache Zeichen kommen öfter. Schaffst du bei den Fünfergruppen 90${NNB}%, kommt ein neues Zeichen dazu. Tempo ${M.get().wpm}/${M.get().eff}${NB}WpM, einstellbar in den Lektionen.</p>
          <h3 style="margin:18px 0 2px">Einzeln üben</h3>${einzelListe(z)}`;
        q('go').onclick = einheit;
        el.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => einzeln(+b.dataset.ex)); };
      const neuesZeichen = z => { const st = M.stats(), c = z[z.length - 1], e = st[c]; return z.length > 2 && (!e || (e.n || 0) < 20) ? c : null; };

      /* ---------- Einzelne Übung aus den Lektionen ---------- */
      const einzeln = i => { halt(); const e = EINZELN[i], z = zeichen(), f = App.widgets && App.widgets[e[0]];
        el.innerHTML = `<button class="btn" data-k="zur" style="min-height:38px;font-size:14px">‹ Zur Übersicht</button><h2 style="margin:14px 0 4px">${e[1]}</h2><p class="small mute" style="margin:0 0 10px">${e[2]}</p><div class="fig" style="margin-top:0"><div data-k="w"></div></div>`;
        q('zur').onclick = () => { window.scrollTo(0, 0); startseite(); };
        if (!f) { q('w').innerHTML = '<div class="empty">Diese Übung ist gerade nicht verfügbar.</div>'; return; }
        start = Date.now(); aktiv = true; window.scrollTo(0, 0);
        try { stop = f(q('w'), e[3](z)) || null; } catch (err) { console.error(err); q('w').innerHTML = '<div class="empty">Die Übung konnte nicht geladen werden.</div>'; } };

      /* ---------- Die Einheit in Runden ---------- */
      function einheit() {
        halt(); const z = zeichen(), st = M.stats(), neu = neuesZeichen(z), tp = topPaar(z), runden = [];
        if (neu) runden.push({ art: 'kennen', ch: neu, titel: `Neues Zeichen: ${name(neu)}` }, { art: 'wahl', set: [neu, aehnlich(neu, z)], n: 8, titel: `${name(neu)} gegen ${name(aehnlich(neu, z))}`, paar: true });
        if (tp && !(neu && tp[0].includes(neu))) runden.push({ art: 'wahl', set: tp[0], n: 8, titel: `Verwechsler: ${tp[0].map(name).join(' gegen ')}`, paar: true });
        runden.push({ art: 'wahl', set: z, n: neu ? 12 : 15, titel: 'Alle Zeichen gemischt', fokus: neu });
        const bereit = z.every(c => { const v = quoteOf(st, c); return v != null && v >= .8; });
        if (bereit && z.length >= 3) runden.push({ art: 'gruppen', set: z, n: 4, titel: 'Fünfergruppen – die Prüfung' });
        else runden.push({ art: 'wahl', set: z, n: 10, titel: 'Nochmal gemischt', hinweis: 'Fünfergruppen kommen, sobald jedes Zeichen bei mindestens 80 % liegt.' });
        start = Date.now(); aktiv = true;
        const erg = { n: 0, ok: 0, gr: null, runden: [] };
        let ri = -1;
        const weiter = () => { halt(); ri++; if (ri >= runden.length) { ende(); return; } const r = runden[ri];
          el.innerHTML = `<div class="card" style="padding:14px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span class="small mute">Runde ${ri + 1} von ${runden.length}</span><button class="btn" data-k="ab" style="min-height:32px;padding:4px 10px;font-size:13px">Beenden</button></div>
            <h3 style="margin:6px 0 2px">${r.titel}</h3>${r.hinweis ? `<div class="small mute">${r.hinweis}</div>` : ''}<div data-k="r" style="margin-top:10px"></div></div>`;
          q('ab').onclick = ende;
          const box = q('r');
          if (r.art === 'kennen') kennen(box, r, weiter); else if (r.art === 'wahl') wahl(box, r, erg, weiter); else gruppen(box, r, erg, weiter); };
        const ende = () => { halt(); const z2 = zeichen(); let kopf = '';
          if (erg.gr && erg.gr.n >= 20 && erg.gr.ok / erg.gr.n >= .9 && z2.length < M.KOCH.length) { const nz = M.KOCH[z2.length]; U().set(KID, 'stufe', { n: z2.length + 1 });
            kopf += `<div class="card" style="padding:14px;margin-bottom:10px;border:1px solid ${C.ok}"><b style="color:${C.ok}">Fünfergruppen bestanden – neues Zeichen: ${name(nz)}</b><div style="font-size:15px;margin-top:6px">${M.pretty(nz)} · ${M.sound(nz)}</div><button class="btn" data-k="hn" style="margin-top:10px">▶ Anhören</button><div class="small mute" style="margin-top:6px">In der nächsten Einheit lernst du es kennen.</div></div>`; }
          if (erg.n) { const sw = z2.map(c => [c, M.quote(c)]).filter(x => x[1] != null && x[1] < .9).sort((a, b) => a[1] - b[1]).slice(0, 3);
            kopf += `<div class="card" style="padding:14px;margin-bottom:10px"><b>Geschafft: ${erg.ok} von ${erg.n} richtig (${pct(erg.ok / erg.n)})</b>${erg.gr ? `<div class="small" style="margin-top:4px">Fünfergruppen: ${pct(erg.gr.ok / erg.gr.n)}${erg.gr.ok / erg.gr.n < .9 ? ` – ab 90${NNB}% kommt ein neues Zeichen` : ''}</div>` : ''}
              <div class="small mute" style="margin-top:6px">${sw.length ? 'Übe weiter an: ' + sw.map(x => `${name(x[0])} (${pct(x[1])})`).join(', ') : 'Alle Zeichen sitzen gerade über 90' + NNB + '%.'}</div>
              <button class="btn full" data-k="zus" style="margin-top:10px">Zum Abschluss: ${heuteGerade() || zeichen().length < 12 ? 'Echo – selbst senden' : 'Wörter hören'}</button></div>`; }
          startseite(kopf);
          const hn = q('hn'); if (hn) hn.onclick = () => M.play(M.KOCH[zeichen().length - 1]);
          const zs = q('zus'); if (zs) zs.onclick = () => einzeln(EINZELN.findIndex(e => e[0] === (heuteGerade() || zeichen().length < 12 ? 'morse-w2-echo' : 'morse-w2-woerter')));
          window.scrollTo(0, 0); };
        weiter();
      }

      /* Runde: neues Zeichen kennenlernen – dreimal hören, mit Code und Klang */
      const kennen = (box, r, fertig) => { const c = r.ch, code = M.CODE[c], u = Math.min(14, 220 / M.width(code, 1)), w = M.width(code, u);
        box.innerHTML = `<div style="text-align:center"><div style="font-size:54px;font-weight:600;line-height:1">${c}</div><svg viewBox="0 0 260 24" style="width:260px;max-width:100%;display:block;margin:10px auto">${M.bars(code, 130 - w / 2, 12, u, 12, C.sun)}</svg><div style="font-size:17px">${M.sound(c)}</div>
          <div class="small mute" style="margin-top:6px">Hör auf den Klang als Ganzes, nicht auf die einzelnen Töne.</div></div>
          <div style="display:flex;gap:8px;margin-top:14px"><button class="btn" data-k="nh" style="flex:1">▶ Nochmal</button><button class="btn pri" data-k="wt" style="flex:1">Weiter</button></div>`;
        let k = 0; const spiel = () => { M.play(c, {}, s => { if (s) return; if (++k < 3) later(spiel, 700); }); };
        later(spiel, 400); box.querySelector('[data-k="nh"]').onclick = () => M.play(c); box.querySelector('[data-k="wt"]').onclick = fertig; };

      /* Runde: hören und aus einer Auswahl antippen */
      const wahl = (box, r, erg, fertig) => { let i = 0, ok = 0, ch = null, last = null, busy = false; const set = r.set, cols = Math.min(6, set.length);
        box.innerHTML = `<div data-k="fb" style="min-height:44px;font-size:16px">…</div>
          <div style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:8px">${set.map(c => `<button class="btn" data-a="${c}" style="font-size:${set.length <= 2 ? 26 : 20}px;font-weight:600;min-height:${set.length <= 2 ? 64 : 52}px;padding:8px 0" disabled>${c}</button>`).join('')}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px"><span class="small mute" data-k="st">${r.n} Zeichen</span><button class="btn" data-k="rep" style="min-height:38px;font-size:14px">↻ Nochmal</button></div>`;
        const b = k => box.querySelector(`[data-k="${k}"]`), en = on => box.querySelectorAll('[data-a]').forEach(x => { x.disabled = !on; });
        const next = () => { if (i >= r.n) { erg.runden.push([r.titel, ok, r.n]); if (r.paar && ok >= r.n - 1) verwAdd(set[0], set[1], -3); later(fertig, 900); b('fb').innerHTML = `<b>${ok} von ${r.n}</b> richtig`; return; }
          ch = r.fokus && Math.random() < .3 ? r.fokus : M.pick(set, last); last = ch; busy = true; en(false); b('fb').innerHTML = `<span style="color:${C.sun}">♪ hör zu …</span>`;
          M.play(ch, {}, s => { if (s && !ch) return; busy = false; en(true); b('fb').textContent = 'Welches Zeichen war das?'; }); };
        box.onclick = e => { const a = e.target.closest('[data-a]'); if (!a || busy || !ch) return; const c = ch, rich = a.dataset.a === c; ch = null; i++; erg.n++; if (rich) { ok++; erg.ok++; } M.rec(c, rich); if (!rich) M.verwechselt(c, a.dataset.a); en(false);
          b('st').textContent = `${i} von ${r.n} · ${ok} richtig`;
          b('fb').innerHTML = rich ? `<span style="color:${C.ok}">✓ ${c}</span> <span class="mute">${M.sound(c)}</span>` : `<span style="color:${C.bad}">✗ Das war ${c}</span> <span class="mute">(${M.sound(c)}), nicht ${a.dataset.a}</span>`;
          if (!rich) later(() => M.play(c, {}, () => later(next, 700)), 500); else later(next, 650); };
        b('rep').onclick = () => { if (ch && !busy) { busy = true; en(false); M.play(ch, {}, () => { busy = false; en(true); }); } };
        later(next, 500); };

      /* Runde: Fünfergruppen – hören, dann die fünf Zeichen eintippen */
      const gruppen = (box, r, erg, fertig) => { const set = r.set; let gi = 0, input = '', busy = false, warte = false; const g = [...Array(r.n)].map(() => { let s = '', l = null; for (let k = 0; k < 5; k++) { l = M.pick(set, l); s += l; } return s; });
        erg.gr = { n: 0, ok: 0 };
        box.innerHTML = `<div data-k="fb" class="small mute" style="min-height:22px">Hör die Gruppe, dann tippe die fünf Zeichen. Nicht erkannt? „?“ und weiter.</div>
          <div data-k="inp" style="display:flex;gap:6px;justify-content:center;margin:10px 0"></div>
          <div data-k="ans" style="display:grid;grid-template-columns:repeat(${Math.min(6, set.length + 2)},1fr);gap:6px">${set.concat(['?', '⌫']).map(c => `<button class="btn" data-a="${c}" style="font-size:19px;font-weight:600;min-height:48px;padding:6px 0">${c}</button>`).join('')}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px"><span class="small mute" data-k="gn">Gruppe 1 von ${r.n}</span><button class="btn" data-k="rep" style="min-height:38px;font-size:14px">↻ Gruppe nochmal</button></div><div data-k="out" style="margin-top:8px"></div>`;
        const b = k => box.querySelector(`[data-k="${k}"]`);
        const boxen = () => { b('inp').innerHTML = [0, 1, 2, 3, 4].map(k => `<div style="width:42px;height:48px;border-radius:10px;border:1.5px solid ${k === input.length ? C.sun : 'rgba(255,255,255,.12)'};display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:600">${input[k] || ''}</div>`).join(''); };
        const spiel = () => { busy = true; warte = false; b('fb').innerHTML = `<span style="color:${C.sun}">♪ Gruppe ${gi + 1} …</span>`; M.play(g[gi], {}, s => { busy = false; b('fb').textContent = 'Jetzt eintippen, was du gehört hast.'; }); };
        const fertigG = () => { const s = g[gi]; let line = ''; for (let k = 0; k < 5; k++) { const ok = input[k] === s[k]; M.rec(s[k], ok); if (!ok && input[k] && input[k] !== '?') M.verwechselt(s[k], input[k]); erg.n++; erg.gr.n++; if (ok) { erg.ok++; erg.gr.ok++; }
            line += `<span style="display:inline-block;width:22px;text-align:center;font-weight:600;color:${ok ? C.ok : C.bad}">${s[k]}</span>`; }
          b('out').innerHTML += `<div style="display:flex;gap:10px;align-items:center;font-size:17px"><span class="small mute" style="width:14px">${gi + 1}</span><span class="mute" style="letter-spacing:4px">${input}</span><span>→</span><span>${line}</span></div>`;
          input = ''; gi++; warte = true; boxen();
          if (gi >= g.length) { erg.runden.push([r.titel, erg.gr.ok, erg.gr.n]); b('fb').innerHTML = `<b>${pct(erg.gr.ok / erg.gr.n)}</b> richtig`; later(fertig, 1600); return; }
          b('gn').textContent = `Gruppe ${gi + 1} von ${r.n}`; later(spiel, 800); };
        b('ans').onclick = e => { const a = e.target.closest('[data-a]'); if (!a || warte || gi >= g.length) return; const c = a.dataset.a; if (c === '⌫') { input = input.slice(0, -1); boxen(); return; } if (input.length >= 5) return; input += c; boxen(); if (input.length === 5) fertigG(); };
        b('rep').onclick = () => { if (!busy && gi < g.length) spiel(); };
        boxen(); later(spiel, 600); };

      startseite();
      return () => { halt(); if (aktiv) M.addSek((Date.now() - start) / 1000); aktiv = false; };
    }
  };
})();

App.addCourse(MORSE);
}
