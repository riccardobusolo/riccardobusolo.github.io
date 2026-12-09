#!/usr/bin/env bash
# Ricostruisce i file minificati dopo aver modificato src/main.js o src/style.css.
# Richiede Node: npm i esbuild gsap lenis (una volta), poi: bash src/build.sh
set -e
cd "$(dirname "$0")/.."
npx esbuild src/main.js --minify --target=es2019 --outfile=/tmp/main.min.js
cat node_modules/gsap/dist/gsap.min.js <(echo ";") node_modules/gsap/dist/ScrollTrigger.min.js <(echo ";") node_modules/lenis/dist/lenis.min.js <(echo ";") /tmp/main.min.js > assets/js/app.min.js
npx esbuild src/style.css --minify --outfile=assets/css/style.min.css
echo "Fatto."
# impronta di versione per evitare file vecchi in cache
python3 - <<'P'
import hashlib,re
hv=lambda p: hashlib.md5(open(p,'rb').read()).hexdigest()[:8]
for page in ['index.html','privacy.html']:
    h=open(page).read()
    h=re.sub(r'assets/css/style\.min\.css(\?v=\w+)?','assets/css/style.min.css?v='+hv('assets/css/style.min.css'),h)
    h=re.sub(r'assets/js/app\.min\.js(\?v=\w+)?','assets/js/app.min.js?v='+hv('assets/js/app.min.js'),h)
    open(page,'w').write(h)
P
