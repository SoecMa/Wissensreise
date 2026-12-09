#!/usr/bin/env python3
"""Selbsttest der Wissensreise-App – vor jedem Veröffentlichen eines Kern-Updates.

Läuft komplett lokal mit einer NACHGEBAUTEN Datenbank. Nie gegen die echte Datenbank testen.

Aufruf:
  python3 selbsttest.py <app-ordner> <stand.json>

  <app-ordner>  lokale Kopie des Artefakts (index.html + content/…), wie sie veröffentlicht würde
  <stand.json>  Kopie der Datenbank: {"fortschritt": <Dokument fortschritt/main>, "fragen": [{"id":…, …}, …]}

Prüft:
  1. Die App lädt ohne JavaScript-Fehler.
  2. Nach dem Laden sind erledigte Lektionen, Karten und Fragen auf dem (nachgebauten) Server unverändert oder mehr – nie weniger.
  3. Kursübersicht, jede Kursseite, jede Wochenseite, Karten, Lexikon und Fragen lassen sich öffnen;
     nirgends stecken Überschriften, Tabellen oder Karten in einem Knopf (nicht geschlossenes HTML).
     Tipp: Den Test zusätzlich mit einem Stand laufen lassen, in dem Wochenquiz bestanden sind.
  4. Ein frisches Gerät (leerer Browser-Speicher) überschreibt den Server-Stand nicht.
Exit-Code 0 = bestanden, 1 = durchgefallen.
Benötigt: pip install playwright && playwright install chromium
"""
import asyncio, copy, json, sys, threading, http.server, functools, socketserver
from playwright.async_api import async_playwright

MOCK = r"""
window.claude={use:async(name)=>{if(name!=='db')return null;const D=p=>({get:async()=>{const v=await window.__get(p);return{exists:v!==null,data:()=>v}},set:async d=>{await window.__set(p,JSON.parse(JSON.stringify(d)))},update:async d=>{const v=await window.__get(p)||{};Object.assign(v,d);await window.__set(p,v)},delete:async()=>{await window.__set(p,null)}});
 return{doc:D,collection:c=>({get:async()=>{const ks=await window.__list(c);return{docs:ks.map(([id,v])=>({id,data:()=>v}))}}})}}};
"""

def zaehle(docs):
    st = (docs.get('fortschritt/main') or {}).get('state') or {}
    fr = [k for k in docs if k.startswith('fragen/')]
    return {'lektionen': len(st.get('done', {})), 'karten': len(st.get('cards', {})), 'fragen': len(fr)}

async def main(app, standdatei):
    stand = json.load(open(standdatei))
    docs = {'fortschritt/main': stand['fortschritt']}
    for f in stand.get('fragen', []):
        f = dict(f); docs['fragen/' + f.pop('id')] = f
    vorher = zaehle(docs)
    def g(p): return copy.deepcopy(docs.get(p))
    def s(p, v):
        if v is None: docs.pop(p, None)
        else: docs[p] = v
    def l(c): return [[k.split('/', 1)[1], v] for k, v in docs.items() if k.startswith(c + '/')]

    class Leise(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    Handler = functools.partial(Leise, directory=app)
    srv = socketserver.TCPServer(('127.0.0.1', 0), Handler); port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{port}/index.html'
    fehler = []
    async with async_playwright() as p:
        b = await p.chromium.launch()
        async def geraet():
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}); pg = await ctx.new_page()
            pg.on('pageerror', lambda e: fehler.append('JS-Fehler: ' + str(e)))
            await pg.expose_function('__get', g); await pg.expose_function('__set', s); await pg.expose_function('__list', l)
            await pg.add_init_script(MOCK); return pg
        A = await geraet()
        await A.goto(url + '#kurse'); await A.wait_for_timeout(4000)
        for h in ['karten', 'lexikon', 'fragen', 'kurse']:
            await A.evaluate(f"location.hash='#{h}'"); await A.wait_for_timeout(1200)
        kurse = await A.evaluate("[...document.querySelectorAll('.kh[data-k]')].map(b=>b.dataset.k)")
        # Kaputtes HTML erkennen: Überschriften, Tabellen oder Karten dürfen nie in einem Knopf landen
        KAPUTT = "document.querySelectorAll('button h1,button h2,button table,button .card,button button').length"
        async def pruefe(wo):
            n = await A.evaluate(KAPUTT)
            if n: fehler.append(f'{wo}: {n} Element(e) stecken in einem Knopf (nicht geschlossenes HTML)')
        await pruefe('Kursübersicht')
        for k in kurse:
            await A.evaluate("location.hash='#kurse'"); await A.wait_for_timeout(800)
            await A.locator(f'.kh[data-k="{k}"]').click(); await A.wait_for_timeout(1500)
            await pruefe(f'Kurs {k}')
            wochen = await A.evaluate("[...document.querySelectorAll('[data-go^=\"woche-\"]')].map(b=>b.dataset.go)")
            for w in sorted(set(wochen)):
                await A.evaluate(f"location.hash='#{w}'"); await A.wait_for_timeout(1000)
                await pruefe(f'Kurs {k}, {w}')
        B = await geraet()  # frisches Gerät
        await B.goto(url + '#kurse'); await B.wait_for_timeout(4000)
        await b.close()
    srv.shutdown()
    nachher = zaehle(docs)
    for k in vorher:
        if nachher[k] < vorher[k]:
            fehler.append(f'{k}: vorher {vorher[k]}, nachher {nachher[k]} – Stand wurde beschädigt')
    print('vorher', vorher, 'nachher', nachher, 'Kurse geöffnet:', kurse)
    if fehler:
        print('DURCHGEFALLEN'); [print(' -', f) for f in fehler]; return 1
    print('BESTANDEN'); return 0

if __name__ == '__main__':
    if len(sys.argv) != 3: print(__doc__); sys.exit(2)
    sys.exit(asyncio.run(main(sys.argv[1], sys.argv[2])))
