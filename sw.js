/* Simple Hisab Service Worker — cache v158 */
const CACHE='simple-hisab-v158';
const APP=['./','./index.html','./manifest.json','./saving-icon.png','./favicon-32.png','./favicon-64.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./logo-mark.png','./income-icon.png','./expense-icon.png'];
const SKIP=/(google|gstatic|googleapis|accounts\.|drive|script\.google)/i;

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(APP.map(u=>c.add(u).catch(()=>{})))));
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin||SKIP.test(u.hostname))return; /* Google/Drive/সাইন-ইন কখনো ক্যাশ নয় */
  const isPage=r.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html');
  const isPrivacy=u.pathname.endsWith('privacy.html');
  if(isPage&&!isPrivacy){
    /* অ্যাপ: আগে নেটওয়ার্ক, না পেলে ক্যাশ */
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));return res}).catch(()=>caches.match('./index.html').then(m=>m||caches.match('./'))));
    return;
  }
  if(isPrivacy){
    /* privacy.html আলাদা কপিতে, অ্যাপের index.html বদলায় না */
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put('./privacy.html',cp));return res}).catch(()=>caches.match('./privacy.html')));
    return;
  }
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp))}return res})));
});
