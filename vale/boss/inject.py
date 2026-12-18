# =====================================================================
#  Intègre Vaelgrim dans vale/index.html (Unsung Vale tient en un seul fichier) :
#    - vaelgrim.glb   -> <script type="text/plain" id="fVaelgrim">  (gzip + base64)
#    - portrait       -> <script type="text/plain" id="fVaelgrimImg"> (webp base64)
#    - vaelgrim.js    -> <script> ... </script>
#  Le bloc est encadré par des marqueurs : relancer ce script le remplace.
#    python3 vale/boss/inject.py
# =====================================================================
import base64, gzip, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
HTML = os.path.join(HERE, '..', 'index.html')
B, E = '<!-- VAELGRIM:BEGIN -->', '<!-- VAELGRIM:END -->'

glb = open(os.path.join(HERE, 'vaelgrim.glb'), 'rb').read()
gz = base64.b64encode(gzip.compress(glb, 9, mtime=0)).decode()
img = base64.b64encode(open(os.path.join(HERE, 'vaelgrim_portrait.webp'), 'rb').read()).decode()
js = open(os.path.join(HERE, 'vaelgrim.js'), encoding='utf-8').read()
if '</script' in js.lower():
    sys.exit('vaelgrim.js contient « </script » : impossible de l\'intégrer tel quel')

block = (B + '\n<script type="text/plain" id="fVaelgrim">' + gz + '</script>\n'
         '<script type="text/plain" id="fVaelgrimImg">' + img + '</script>\n'
         '<script>' + js + '</script>\n' + E)

html = open(HTML, encoding='utf-8').read()
if B in html:
    html = re.sub(re.escape(B) + r'.*?' + re.escape(E), lambda m: block, html, flags=re.S)
else:
    i = html.rfind('</body>')
    if i < 0: sys.exit('</body> introuvable')
    html = html[:i] + block + '\n' + html[i:]
open(HTML, 'w', encoding='utf-8').write(html)
print('OK : GLB %d o (gzip+b64 %d), portrait %d, script %d' % (len(glb), len(gz), len(img), len(js)))
