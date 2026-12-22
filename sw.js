/* Bovinos JR — guarda o app no aparelho para abrir sem internet.
   Ao mudar o index.html, troque o número da versão abaixo para os celulares baixarem a nova. */
const V = 'bjr-v4';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js',
  'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
  'https://fonts.googleapis.com/css2?family=Barlow:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Barlow+Semi+Condensed:wght@600;700&display=swap'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const guarda = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(req, cp)); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname.endsWith('supabase.co')) return; // dados sempre pela rede (o app guarda a própria cópia)
  if (r.mode === 'navigate') { // página: tenta a rede por 4 s, senão abre a cópia
    e.respondWith(Promise.race([fetch(r).then(res => guarda('./index.html', res)), new Promise((_, no) => setTimeout(no, 4000))])
      .catch(() => caches.match('./index.html').then(m => m || caches.match('./'))));
    return;
  }
  // bibliotecas, fontes e ícones: usa a cópia; se não tiver, baixa e guarda
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => guarda(r, res))));
});
