# oyun/ klasöründen site/ klasörünü üretir
import shutil,os,re,hashlib,sys
K='/home/claude/oyun';H='/home/claude/site';F='/home/claude/npm/node_modules/@fontsource'
URL=sys.argv[1] if len(sys.argv)>1 else ''
for a in('js','font'):shutil.rmtree(f'{H}/{a}',ignore_errors=True)
os.makedirs(f'{H}/font',exist_ok=True);shutil.copytree(f'{K}/js',f'{H}/js')
AR={'latin-ext':'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF','latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'}
css=''
for ail,ad,ag in(('barlow','Barlow',(400,500,600,700)),('barlow-condensed','Barlow Condensed',(500,600,700))):
    for w in ag:
        for a,r in AR.items():
            f=f'{ail}-{a}-{w}-normal.woff2';shutil.copy(f'{F}/{ail}/files/{f}',f'{H}/font/{f}')
            css+=f'@font-face{{font-family:"{ad}";font-weight:{w};font-display:swap;src:url({f}) format("woff2");unicode-range:{r}}}\n'
    shutil.copy(f'{F}/{ail}/LICENSE',f'{H}/font/LICENSE-{ail}.txt')
open(f'{H}/font/font.css','w').write(css)
s=open(f'{K}/index.html',encoding='utf8').read()
n=s.count;assert n('<html lang="tr">')==1
s=s.replace('<html lang="tr">','<html lang="tr" data-site="1">')
s,c=re.subn(r'<meta name="claude:search"[^>]*>',f'''<meta name="description" content="İstanbul'da geçen emlak ve iş hayatı oyunu. Ev al, kiraya ver, büfe ve otel aç, şirket kur, servetini büyüt. Ücretsiz, tarayıcıda oynanır.">
<meta property="og:title" content="Tapu: İstanbul"><meta property="og:description" content="Ev al, kiraya ver, otel aç, imparatorluğunu kur. Ücretsiz oyna."><meta property="og:type" content="website"><meta property="og:locale" content="tr_TR"><meta property="og:image" content="{URL}ikon/kapak.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b3f4b"><meta name="apple-mobile-web-app-title" content="Tapu İstanbul"><meta name="apple-mobile-web-app-capable" content="yes">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="ikon/192.png"><link rel="apple-touch-icon" href="ikon/180.png">''',s);assert c==1
s,c=re.subn(r'<link rel="stylesheet" href="https://fonts.googleapis[^>]*>','<link rel="stylesheet" href="font/font.css">',s);assert c==1
s=s.replace('</body>',"<script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))</script>\n</body>")
open(f'{H}/index.html','w',encoding='utf8').write(s)
open(f'{H}/manifest.webmanifest','w',encoding='utf8').write('''{
  "id": "./", "name": "Tapu: İstanbul", "short_name": "Tapu İstanbul", "lang": "tr", "start_url": "./", "scope": "./",
  "description": "İstanbul'da geçen emlak ve iş hayatı oyunu.", "display": "standalone", "background_color": "#0b3f4b", "theme_color": "#0b3f4b", "categories": ["games"],
  "icons": [
    { "src": "ikon/192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "ikon/512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "ikon/512m.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
''')
L=['./','index.html','manifest.webmanifest','ikon/192.png','ikon/180.png']+sorted(f'{a}/{f}' for a in('js','font') for f in os.listdir(f'{H}/{a}') if not f.endswith('.txt'))
o=hashlib.sha256(b''.join(open(f'{H}/{x}','rb').read() for x in L if x!='./' and os.path.exists(f'{H}/{x}'))).hexdigest()[:10]
open(f'{H}/sw.js','w',encoding='utf8').write('''// İnternet varken hep güncel dosya, yokken saklanan kopya kullanılır. Oyun kaydına dokunmaz.
const AD = 'tapu-%s', L = %s;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(AD).then(c => c.addAll(L.map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('tapu-') && x !== AD).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(y => { if (!y.ok) throw 0; return y; }).catch(() => caches.open(AD).then(c => c.match(r, { ignoreSearch: true })).then(y => y || Response.error())));
});
'''%(o,__import__('json').dumps(L)))
open(f'{H}/.nojekyll','w').close()
open(f'{H}/README.md','w',encoding='utf8').write("# Tapu: İstanbul\n\nİstanbul'da geçen sıra tabanlı emlak ve iş hayatı oyunu. Tarayıcıda çalışır.\n\n© 2026. Tüm hakları saklıdır. Yazı tipleri SIL Open Font License ile kullanılır.\n")
