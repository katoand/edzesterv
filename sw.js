const C='edzesterv-de2efd7b06',F=["./","assets/index-qH5n3AyA.js","assets/index-CWZYVrRD.css","apple-touch-icon.png","doc-feleseg.bin","doc-ferj.bin","icon-192.png","icon-512.png","manifest.webmanifest"]
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))})
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('edzesterv-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())))
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return
e.respondWith(caches.open(C).then(async c=>(await c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true,ignoreVary:true}))||fetch(r)))})
