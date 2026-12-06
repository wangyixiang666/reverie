// Scope confined to this game's directory. Contents in /a/ are versioned by digest.
const originPath=new URL('./',self.location.href).href;
const cacheName='reverie-atelier-assets-1';
self.oninstall=e=>e.waitUntil(self.skipWaiting());
self.onactivate=e=>e.waitUntil((async()=>{
 await self.clients.claim();
 const c=await caches.open(cacheName);
 const active=(await self.clients.matchAll({type:'window'})).find(w=>w.url.startsWith(originPath));
 const start=await fetch(active?.url||originPath+'play.html',{cache:'force-cache'});
 if(start.ok)await c.put(originPath+'play.html',start)
})().catch(()=>{}));
self.onfetch=event=>{
 const r=event.request;
 if(!r.url.startsWith(originPath)||r.method!=='GET'||r.headers.has('Range'))return;
 const asset=r.url.startsWith(originPath+'a/')&&r.url.includes('?v=');
 const home=r.mode==='navigate'&&[originPath,originPath+'index.html',originPath+'play.html'].includes(r.url.split('?')[0]);
 if(!asset&&!home)return;
 event.respondWith((async()=>{
   let key=home?originPath+'play.html':r,c;
   try{c=await caches.open(cacheName)}catch{return fetch(r)}
   const saved=await c.match(key);
   if(asset&&saved)return saved;
   const download=fetch(r).then(res=>{
      if(res.status===200)event.waitUntil(c.put(key,res.clone()).catch(()=>{}));
      return res.status!==200&&saved?saved:res;
   }).catch(e=>{if(saved)return saved;throw e});
   if(home&&saved&&!new URL(r.url).searchParams.has('refresh')){
     event.waitUntil(download);return saved
   }
   return download;
 })())
}

