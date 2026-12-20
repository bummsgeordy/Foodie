// Eine Version wird erst freigegeben, wenn alle Dateien zum selben Build gehören.
const base=self.registration.scope;
const prefix='foodie-offline-'+new URL(base).pathname+'-';
const current=prefix+release.version;
const files=new Map(release.entries.map(([path,hash])=>[new URL(path,base).href,hash]));
async function download(key){
 // Verzeichnisse über dieselbe Adresse wie im Browser abrufen. Im Cache
 // steht die Datei nur einmal, auch wenn ein Link explizit index.html nennt.
 const url=new URL(key.replace(/\/index\.html$/,'/'));
 if(/\/foodie\.(css|js)$/.test(url.pathname))url.searchParams.set('v',release.rev);
 const response=await fetch(url,{cache:'no-store',credentials:'omit',redirect:'error'});
 if(!response.ok)throw Error('Foodie · '+response.status+' '+url.pathname);
 return verified(key,response);
}
async function verified(key,response){
 const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
 const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
 if(hash!==files.get(key))throw Error('Unvollständige Veröffentlichung · '+new URL(key).pathname);
 return response;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(current);
 // Begrenzte Parallelität auch beim ersten Besuch über Mobilfunk.
 const queue=files.keys();
 const worker=async()=>{
  for(const key of queue){
   if(key===base+'foodie.js')continue;
   const response=await download(key);
   if(key===base+'index.html'){
    // Die Fachseiten nutzen das in der Startseite enthaltene Programm auch separat.
    const bytes=await response.clone().arrayBuffer();
    const program=new Response(bytes.slice(...release.program),{headers:{'Content-Type':'text/javascript; charset=utf-8'}});
    await store.put(base+'foodie.js',await verified(base+'foodie.js',program));
   }
   await store.put(key,response);
  }
 };
 const results=await Promise.allSettled(Array.from({length:5},worker));
 const failed=results.find(r=>r.status==='rejected');
 if(failed){
  await caches.delete(current);
  throw failed.reason;
 }
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Andere Apps und die Daten der Nutzer bleiben unberührt.
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==current)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data==='FOODIE_APPLY')event.waitUntil(self.skipWaiting());
 if(event.data==='FOODIE_STATUS'&&event.ports[0])event.waitUntil((async()=>{
  const store=await caches.open(current);
  const known=new Set((await store.keys()).map(req=>req.url));
  const missing=[...files.keys()].filter(key=>!known.has(key));
  if(missing.length){
   try{
    for(const key of missing)await store.put(key,await download(key));
    missing.length=0;
   }catch{}
  }
  event.ports[0].postMessage({ready:!missing.length,version:release.version});
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(base)||req.headers.has('range'))return;
 const url=new URL(req.url);
 // Neue Direkteinstiege aus dem Netz können bereits eine andere Version
 // brauchen. In diesem Fall nie alte Skripte oder Stile unterschieben.
 const rev=url.searchParams.get('v');
 if(rev&&rev!==release.rev&&/\/foodie\.(css|js)$/.test(url.pathname))return;
 // Eingaben, Fragmente und Verweisparameter gehören niemals in den Cache.
 url.search='';url.hash='';
 if(url.pathname.endsWith('/'))url.pathname+='index.html';
 const key=url.href;
 if(!files.has(key))return;
 event.respondWith((async()=>{
  try{
   const store=await caches.open(current);
   const item=await store.match(key);
   if(item)return item;
   const response=await download(key);
   await store.put(key,response.clone());
   return response;
  }catch{return fetch(req)}
 })());
});
