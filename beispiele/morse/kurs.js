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

/* Trefferstatistik pro Zeichen (pro Gerät): n = gehört, ok = richtig, r = die letzten 20 Antworten (1/0) */
M.stats = () => rd(TK, {});
M.rec = (ch, ok) => { const s = M.stats(), e = s[ch] || { n: 0, ok: 0, r: [] }; e.n++; if (ok) e.ok++; e.r = (e.r || []).concat(ok ? 1 : 0).slice(-20); s[ch] = e; wr(TK, s); return e; };
M.quote = ch => { const e = M.stats()[ch]; if (!e || !e.r || !e.r.length) return null; return e.r.reduce((a, b) => a + b, 0) / e.r.length; };
M.resetStats = () => wr(TK, {});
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
    daten: [['Norm', 'ITU-R M.1677-1 (2009)'], ['Bausteine', 'Punkt (dit), Strich (dah)'], ['Kürzestes Zeichen', 'E = ·'], ['Längstes Ziffernzeichen', '0 = – – – – –'], ['Vereinheitlicht', '1865, Paris']],
    besonders: 'Häufige Buchstaben bekamen kurze Zeichen: E ist nur ein Punkt, T nur ein Strich. Alfred Vail soll dazu die Bleilettern einer Zeitungsdruckerei gezählt haben.' },
  { key: 'takt', lektion: 'morse-w1-l1', name: 'Takt und Einheit', kurz: '1 – 3 – 1 – 3 – 7', typ: 'Zeitregeln des Morsecodes', woche: 1,
    svg: [[1, '#f3c96b'], [1, 0], [3, '#f3c96b'], [3, 0], [3, '#8fb7e6'], [1, 0], [1, '#8fb7e6']].reduce((a, s) => { const x = a.x; a.x += s[0] * 6; if (s[1]) a.s += `<rect x="${x}" y="-4" width="${s[0] * 6}" height="8" rx="4" fill="${s[1]}"/>`; return a; }, { x: -39, s: '' }).s + [...Array(14)].map((_, i) => `<line x1="${-39 + i * 6}" x2="${-39 + i * 6}" y1="10" y2="14" stroke="#a4abba" stroke-width="1"/>`).join('') + '<text x="0" y="-12" text-anchor="middle" font-size="10" fill="#a4abba">A  ·  N</text>',
    daten: [['Punkt (dit)', '1 Einheit'], ['Strich (dah)', '3 Einheiten'], ['Pause im Zeichen', '1 Einheit'], ['Pause zwischen Zeichen', '3 Einheiten'], ['Pause zwischen Wörtern', '7 Einheiten']],
    besonders: 'Nur das Verhältnis ist festgelegt, nicht die Dauer: Wie lang eine Einheit ist, bestimmt das Tempo.' },
  { key: 'dit-dah', lektion: 'morse-w1-l1', name: 'Dit und Dah', kurz: 'Die Sprache der Funker', typ: 'Lautschrift für Morsezeichen', woche: 1,
    svg: '<text x="0" y="-4" text-anchor="middle" font-size="15" fill="#eceef3">dah-di-dah</text>' + M.bars('-.-', -18, 12, 4, 6, '#f3c96b'),
    daten: [['dit', 'kurzes Element am Zeichenende'], ['di', 'kurzes Element davor'], ['dah', 'langes Element'], ['Beispiel K', 'dah-di-dah']],
    besonders: 'Wer Punkte und Striche als Bild lernt, muss im Kopf übersetzen. Wer „dah-di-dah“ als Klang lernt, hört das K sofort.' },
  { key: 'morse-vail', lektion: 'morse-w1-l1', name: 'Samuel Morse und Alfred Vail', kurz: 'Telegraf und Code', typ: 'Erfinder des Telegrafen-Codes, USA', woche: 1, gruppe: 'Geschichte',
    svg: '<rect x="-26" y="-14" width="52" height="30" rx="5" fill="#c9a27a"/><rect x="-20" y="-8" width="40" height="18" rx="3" fill="#e2cc9b"/><path d="M-16 4 L-8 4 M-4 4 L8 4 M12 4 L16 4" stroke="#4a5266" stroke-width="3" stroke-linecap="round"/><path d="M-30 22 Q0 12 30 22" stroke="#a4abba" stroke-width="1.5" fill="none"/>',
    daten: [['Telegraf', 'Morse, 1837'], ['Buchstaben-Code', 'Vail, ab 1838'], ['Erste Linie', 'Washington–Baltimore'], ['Erste Nachricht', '24. Mai 1844']],
    besonders: 'Morse war eigentlich Maler. Die erste offizielle Nachricht lautete „What hath God wrought“ – „Was hat Gott gewirkt“.' },
  { key: 'gerke', lektion: 'morse-w1-l1', name: 'Friedrich Clemens Gerke', kurz: 'Vater des heutigen Codes', typ: 'Telegrafeninspektor in Hamburg', woche: 1, gruppe: 'Geschichte',
    svg: '<path d="M-26 18 L-26 -6 L-14 -16 L-2 -6 L-2 18Z" fill="#e2cc9b"/><rect x="6" y="-20" width="4" height="38" fill="#a4abba"/><path d="M8 -18 L-30 -10 M8 -18 L30 -10" stroke="#a4abba" stroke-width="1"/>' + M.bars('-.-', 12, 4, 3, 4, '#f3c96b'),
    daten: [['Jahr', '1848'], ['Linie', 'Hamburg–Cuxhaven'], ['Neu', 'nur noch zwei Längen'], ['Grundlage für', 'den internationalen Code']],
    besonders: 'Vails amerikanischer Code kannte noch verschieden lange Pausen innerhalb von Zeichen. Gerke vereinfachte das – fast alle heutigen Zeichen gehen auf seine Fassung zurück.' },
  { key: 'paris', lektion: 'morse-w1-l2', name: 'PARIS-Norm', kurz: 'Wörter pro Minute', typ: 'Maß für das Morsetempo', woche: 1,
    svg: '<text x="0" y="-6" text-anchor="middle" font-size="17" font-weight="600" fill="#eceef3">PARIS</text><rect x="-26" y="6" width="43.5" height="7" rx="3.5" fill="#f3c96b"/><rect x="19" y="6" width="7" height="7" rx="3.5" fill="#e8937a"/><text x="0" y="26" text-anchor="middle" font-size="9" fill="#a4abba">50 Einheiten</text>',
    daten: [['„PARIS“ mit Wortpause', '50 Einheiten'], ['Einheit', '1200 ms ÷ WpM'], ['Bei 20 WpM', '60 ms pro Punkt'], ['Buchstaben pro Minute', '5 × WpM'], ['Alternative', 'CODEX (60 Einheiten)']],
    besonders: 'Das Wort „PARIS“ samt Wortpause ist genau 50 Einheiten lang. Wer es 20-mal pro Minute schafft, morst 20 WpM.' },
  { key: 'farnsworth', lektion: 'morse-w1-l2', name: 'Farnsworth-Methode', kurz: 'Schnelle Zeichen, lange Pausen', typ: 'Lernhilfe beim Hören', woche: 1, gruppe: 'Methoden',
    svg: M.bars('-.-', -27, 0, 3, 6, '#f3c96b') + M.bars('--', 9, 0, 3, 6, '#f3c96b') + '<path d="M-6 -10 L6 -10" stroke="#8fb7e6" stroke-width="1.5"/><path d="M-6 -13 L-6 -7 M6 -13 L6 -7" stroke="#8fb7e6" stroke-width="1.5"/><text x="0" y="20" text-anchor="middle" font-size="9" fill="#a4abba">Pause gedehnt</text>',
    daten: [['Benannt nach', 'Donald R. Farnsworth, W6TTB'], ['Zeichen', 'im vollen Tempo'], ['Pausen', 'gedehnt'], ['Formel', 'Jon Bloom, ARRL (1990)']],
    besonders: 'Die Zeichen klingen von Anfang an so wie später; nur die Denkpausen dazwischen sind länger. Mit wachsender Übung schrumpfen sie.',
    abschnitte: [{ titel: 'Pausen schrittweise kürzen', lektion: 'morse-w2-l4', html: '<p>Neue Zeichen haben Vorrang: Ein Zeichen kommt ab etwa 90 % dazu, auch wenn die Pausen noch gedehnt sind. Die Pausen kürzt man nebenbei in kleinen Schritten (Faustregel: 1–2 WpM), sobald eine Stufe leicht fällt – in diesem Kurs mit der Pausen-Leiter aus Woche 2. Nach einem neuen Zeichen darf man wieder einen Schritt zurückgehen; spätestens wenn alle Zeichen sitzen, schließt man die Lücke ganz.</p>' }] },
  { key: 'koch', lektion: 'morse-w1-l3', name: 'Koch-Methode', kurz: 'Zwei Zeichen, volles Tempo', typ: 'Lernmethode für Morsecode', woche: 1, gruppe: 'Methoden',
    svg: '<rect x="-26" y="10" width="10" height="10" rx="2" fill="#f3c96b"/><rect x="-13" y="2" width="10" height="18" rx="2" fill="#f3c96b"/><rect x="0" y="-6" width="10" height="26" rx="2" fill="#f3c96b"/><rect x="13" y="-14" width="10" height="34" rx="2" fill="#f3c96b" opacity=".55"/><text x="-21" y="7" text-anchor="middle" font-size="8" fill="#eceef3">K</text><text x="-8" y="-1" text-anchor="middle" font-size="8" fill="#eceef3">M</text><path d="M-28 -18 L22 -24" stroke="#94d6bf" stroke-width="1.5" stroke-dasharray="3 2"/><text x="24" y="-18" font-size="8" fill="#94d6bf">90 %</text>',
    daten: [['Entwickelt von', 'Ludwig Koch'], ['Entstanden', '1936, TH Braunschweig'], ['Start', 'zwei Zeichen, z. B. K und M'], ['Neues Zeichen', 'ab etwa 90 % Treffern'], ['Tempo', 'von Anfang an das Zieltempo']],
    besonders: 'Koch beobachtete, dass langsam gemorste Zeichen in einzelne Punkte und Striche zerfallen. Erst ab etwa 50 Zeichen pro Minute hört man sie als Ganzes.' },
  ...[['K', 'morse-w1-l3', 'Platz 1', 'dah-di-dah', 'R (di-dah-dit) – genau umgekehrt', 'Bedeutet im Funk auch „bitte senden“.'],
    ['M', 'morse-w1-l3', 'Platz 2', 'dah-dah', 'K (dah-di-dah) – gleicher Anfang, K ist länger', 'Zwei lange Töne. Einer allein ist T, drei ergeben O.'],
    ['R', 'morse-w1-l4', 'Platz 3', 'di-dah-dit', 'K (dah-di-dah) – genau umgekehrt', 'Im Funk heißt R „verstanden“ (received).'],
    ['S', 'morse-w1-l4', 'Platz 4', 'di-di-dit', 'U (di-di-dah) – nur das Ende ist anders', 'Drei kurze Töne, sehr schnell vorbei – wie ein kleiner Triller.'],
    ['U', 'morse-w1-l4', 'Platz 5', 'di-di-dah', 'S (di-di-dit) – das Ende ist lang', 'Klingt wie ein Anlauf mit einem langen Ton am Schluss.'],
    ['A', 'morse-w1-l5', 'Platz 6', 'di-dah', 'R (di-dah-dit) – bei A fehlt das Schluss-dit', 'Eins der häufigsten Zeichen: kurz, dann lang – „a-ha“.']]
    .map(([ch, l, platz, kl, verw, bes]) => ({ key: 'z-' + ch.toLowerCase(), lektion: l, name: 'Zeichen ' + ch, kurz: kl, typ: 'Morsezeichen', woche: 1, gruppe: 'Zeichen', svg: lexBars(ch),
      daten: [['Code', M.pretty(ch)], ['Klang', kl], ['Länge', M.width(M.CODE[ch], 1) + ' Einheiten'], ['Koch-Folge', platz], ['Verwechslung', verw]], besonders: bes })),
  /* Woche 2 */
  ...[['P', 'morse-w2-l1', 'Platz 7', 'di-dah-dah-dit', 'W (di-dah-dah) – P hat noch ein dit am Ende', 'Vorwärts und rückwärts gleich: kurz, lang, lang, kurz. Im Deutschen ein seltener Buchstabe.'],
    ['T', 'morse-w2-l1', 'Platz 8', 'dah', 'M (dah-dah) – T ist nur ein einziges dah', 'Ein langer Ton, dann Stille. Huscht im Strom leicht vorbei.'],
    ['L', 'morse-w2-l2', 'Platz 9', 'di-dah-di-dit', 'R (di-dah-dit) – L hat ein dit mehr', 'Ein R mit Anhang: Die Betonung liegt vorn, hinten rollen zwei kurze Töne aus.'],
    ['O', 'morse-w2-l2', 'Platz 10', 'dah-dah-dah', 'M (dah-dah) – O hat drei dahs', 'Drei lange Töne; zusammen mit S das Herz von SOS.'],
    ['W', 'morse-w2-l3', 'Platz 11', 'di-dah-dah', 'P (di-dah-dah-dit) – W fehlt das Schluss-dit', 'Ein A, das noch einmal ausholt: A plus dah.'],
    ['I', 'morse-w2-l3', 'Platz 12', 'di-dit', 'S (di-di-dit) – I hat nur zwei dits', 'So kurz wie das T, im Deutschen einer der häufigsten Buchstaben.'],
    ['.', 'morse-w2-l5', 'Platz 13', 'di-dah-di-dah-di-dah', 'A A A – der Punkt hat keine Buchstabenpausen', 'Der Punkt klingt wie dreimal A am Stück. Mit 17 Einheiten das längste Zeichen der ersten beiden Wochen.']]
    .map(([ch, l, platz, kl, verw, bes]) => ({ key: ch === '.' ? 'z-punkt' : 'z-' + ch.toLowerCase(), lektion: l, name: ch === '.' ? 'Zeichen Punkt' : 'Zeichen ' + ch, kurz: kl, typ: ch === '.' ? 'Morsezeichen (Satzzeichen)' : 'Morsezeichen', woche: 2, gruppe: 'Zeichen', svg: lexBars(ch),
      daten: [['Code', M.pretty(ch)], ['Klang', kl], ['Länge', M.width(M.CODE[ch], 1) + ' Einheiten'], ['Koch-Folge', platz], ['Verwechslung', verw]], besonders: bes })),
  { key: 'sos', lektion: 'morse-w2-l2', name: 'SOS', kurz: 'Das Notzeichen', typ: 'Betriebszeichen (prosign)', woche: 2, gruppe: 'Geschichte',
    svg: '<circle r="27" fill="#2a303d"/>' + M.bars('...---...', -23, 6, 2, 6, '#e8937a') + '<text x="0" y="-9" text-anchor="middle" font-size="11" font-weight="600" fill="#eceef3">SOS</text>',
    daten: [['Klang', 'di-di-dit dah-dah-dah di-di-dit'], ['Gesendet', 'als ein Zeichen'], ['Länge', '23 Einheiten'], ['Deutschland', 'ab 1. April 1905'], ['International', 'Berlin 1906, gültig 1908']],
    besonders: 'Die Buchstaben bedeuten nichts – „Save Our Souls“ wurde erst später hineingedeutet. Die Titanic funkte 1912 abwechselnd CQD und SOS.' },
  { key: 'lichtmorsen', lektion: 'morse-w2-l3', name: 'Lichtmorsen', kurz: 'Morsezeichen mit Licht', typ: 'Signallampe, Blinkgerät, Leuchtfeuer', woche: 2, gruppe: 'Geschichte',
    svg: '<rect x="-20" y="-12" width="22" height="24" rx="5" fill="#a4abba"/><rect x="2" y="-9" width="6" height="18" rx="2" fill="#f3c96b"/><path d="M12 -4 L28 -12 M12 0 L30 0 M12 4 L28 12" stroke="#f3c96b" stroke-width="2" stroke-linecap="round" opacity=".8"/><rect x="-14" y="12" width="10" height="10" rx="2" fill="#7d8596"/>',
    daten: [['Tempo', 'etwa 8 WpM'], ['Heute', 'Kriegsschiffe, z. B. bei Funkstille'], ['Leuchtfeuer', 'Kennung „Mo(A)“ usw.'], ['Blinkgerät (1. Weltkrieg)', 'mittleres Modell: 4 km Tag, 8 km Nacht']],
    besonders: 'Gleiche Regeln wie beim Ton: kurzes Aufleuchten für dit, dreimal so langes für dah, dazwischen Dunkel.' },
  { key: 'wortklang', lektion: 'morse-w2-l4', name: 'Wörter als Klang', kurz: 'Ganze Wörter hören', typ: 'Lernziel beim Hören', woche: 2, gruppe: 'Methoden',
    svg: '<text x="0" y="-6" text-anchor="middle" font-size="16" font-weight="600" fill="#eceef3">TOR</text>' + M.bars('-', -27, 12, 2, 6, '#f3c96b') + M.bars('---', -15, 12, 2, 6, '#f3c96b') + M.bars('.-.', 13, 12, 2, 6, '#f3c96b'),
    daten: [['Wortpause', '7 Einheiten'], ['Ziel', 'kurze Wörter als ein Klangbild'], ['Falle', 'nach zwei Buchstaben raten']],
    besonders: 'Wer viel übt, hört häufige kurze Wörter nicht mehr als einzelne Zeichen, sondern als ein eigenes Klangbild – so wie man ein gesprochenes Wort nicht buchstabiert.' }
];

App.addCourse(MORSE);
}
