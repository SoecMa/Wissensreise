# Baut titelbild.js aus titelbild.src.js, indem die Daten eingebettet werden.
# Vorher: npm install; cp node_modules/world-atlas/land-110m.json land.json; node simp.mjs (erzeugt land_s.json, Natural Earth);
# geo.min.js mit esbuild aus geo-entry.js bündeln:
#   npx esbuild geo-entry.js --bundle --minify --format=iife --global-name=__klimaD3 --outfile=geo.min.js
import sys
s=open('titelbild.src.js').read()
s=s.replace('/*GEO*/',open('geo.min.js').read().strip()+'\nconst G = __klimaD3;').replace('/*SERIES*/',open('series.js').read()).replace('/*LAND*/',open('land_s.json').read()).replace('/*KG*/',open('kg.rle').read())
open(sys.argv[1] if len(sys.argv)>1 else 'titelbild.js','w').write(s)
