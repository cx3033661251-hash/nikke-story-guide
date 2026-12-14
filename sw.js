/* The version changes only with a published edition. Never cache a journal or a user URL. */
'use strict';
const CACHE='nikke-story-guide-v04';
const FILES=['index.html','manifest.webmanifest','sw.js','icon-192.png','icon-512.png','apple-touch-icon.png','.nojekyll','README.md'];
const scope=self.registration.scope;
const paths=new Map(FILES.map(name=>[new URL(name,scope).pathname,name]));
paths.set(new URL(scope).pathname,'index.html');
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(FILES.map(name=>new Request(new URL(name,scope),{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(name=>/^nikke-story-guide-v\d+$/.test(name)&&name!==CACHE).map(name=>caches.delete(name)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url),name=paths.get(url.pathname);
  if(request.method!=='GET'||url.origin!==self.location.origin||!name)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    return (await cache.match(new URL(name,scope).href))||fetch(request);
  })());
});
