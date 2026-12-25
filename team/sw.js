const CACHE='cm-team-v42';
self.addEventListener('install',e=>{ self.skipWaiting(); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req,{cache:'no-store'}).then(async res=>{
      try{
        let html=await res.text();
        if(!html.includes('fix.css')) html=html.replace('</head>','<link rel="stylesheet" href="fix.css?v=4"></head>');
        if(!html.includes('patch.js')) html=html.replace('</body>','<script src="prompt-patch.js"></script><script src="patch.js"></script><script src="postpatch.js"></script><script src="names.js"></script></body>');
        return new Response(html,{status:res.status,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
      }catch(err){ return res; }
    }).catch(()=>caches.match(req)));
    return;
  }
  e.respondWith(fetch(req).catch(()=>caches.match(req)));
});
