const CACHE="cm-v32";const ASSETS=["./","./index.html","./styles.css","./upgrade.css","./assets/pattern-tech.svg","./assets/pattern-tech-light.svg","./app.js","./assets/logo-hero.png","./assets/logo.png","./assets/logo-mark.png","./assets/work-souq.png","./assets/icon.svg","./assets/fonts/tajawal-400.woff2","./assets/fonts/tajawal-500.woff2","./assets/fonts/NotoKufiArabic-Bold.ttf","./services.html","./work.html","./packages.html","./about.html","./contact.html","./portal.html","./portal.css","./portal.js","./assets/work-ngo.png","./assets/work-manara.png"];
const fresh=r=>{try{const c=r.clone();caches.open(CACHE).then(ca=>ca.put(req,c)).catch(()=>{})}catch(e){}return r};
let req=null;
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  req=e.request;
  const mustBeFresh=e.request.mode==="navigate"||/\.(html|css|js|json|webmanifest)$/.test(u.pathname)||u.pathname==="/";
  if(mustBeFresh){
    e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{try{const c=r.clone();caches.open(CACHE).then(ca=>ca.put(e.request,c)).catch(()=>{})}catch(x){}return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match("./index.html"))));
  }else{
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const c=res.clone();caches.open(CACHE).then(ca=>ca.put(e.request,c));return res;}).catch(()=>caches.match("./index.html"))));
  }
});