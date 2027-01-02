import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Offline működés: a teljes appot előre gyorsítótárazó service worker. */
const sw = (): Plugin => ({
  name: 'sw', apply: 'build',
  generateBundle(_, bundle) {
    const files = ['./', ...Object.keys(bundle).filter(f => f !== 'index.html'), ...readdirSync('public')]
    const hash = createHash('sha1'); for (const k in bundle) { const b = bundle[k]; hash.update(k).update(b.type === 'chunk' ? b.code : b.source) }
    for (const f of readdirSync('public')) hash.update(f).update(readFileSync('public/' + f))
    const v = hash.digest('hex').slice(0, 10)
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: `const C='edzesterv-${v}',F=${JSON.stringify(files)}
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))))})
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('edzesterv-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())))
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return
e.respondWith(caches.open(C).then(async c=>(await c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true,ignoreVary:true}))||fetch(r)))})
` })
  },
})
export default defineConfig({ base: './', plugins: [react(), sw()] })
