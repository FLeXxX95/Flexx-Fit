const CACHE_PREFIX='flexx-fit-cache-';
const CACHE=CACHE_PREFIX+'v22';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./flexx-fit-header-banner.jpg'];

self.addEventListener('install',event=>{
  // Let older pages close normally: they reload unconditionally on controllerchange.
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)));
});

self.addEventListener('message',event=>{
  if(event.data==='APPLY_FLEXX_FIT_UPDATE')event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(
    keys.filter(key=>key.startsWith(CACHE_PREFIX) && key!==CACHE).map(key=>caches.delete(key))
  )).then(()=>self.clients.claim()));
});

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET' || !request.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(request);
    if(cached)return cached;
    try{
      const response=await fetch(request);
      if(response.ok && response.type==='basic')await cache.put(request,response.clone()).catch(()=>{});
      return response;
    }catch(error){
      if(request.mode==='navigate')return (await cache.match('./index.html')) || Response.error();
      return Response.error();
    }
  })());
});
