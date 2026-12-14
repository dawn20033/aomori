const CACHE='aomori-v8';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-512.png','./trip.ics'];

self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).catch(()=>{}));
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(
    caches.match(e.request,{ignoreSearch:true}).then(hit=>{
      if(hit)return hit;
      return fetch(e.request).then(res=>{
        // 只缓存成功响应，别把 404 也存下来
        if(res && res.ok){
          const cp=res.clone();
          caches.open(CACHE).then(c=>c.put(e.request,cp)).catch(()=>{});
        }
        return res;
      }).catch(()=>{
        if(e.request.mode==='navigate')return caches.match('./index.html');
        return new Response('',{status:504,statusText:'offline'});
      });
    })
  );
});
