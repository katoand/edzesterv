import { useEffect, useState } from 'react'
import { update, useStore } from './store'
import { Seg, shareFile, Sheet } from './ui'

type Which = 'ferj' | 'feleseg'
interface Doc { pages: string[]; pdf: Blob }
const bytes = async (w: Which) => { const r = await fetch(`./doc-${w}.bin`); if (!r.ok) throw new Error('net'); return new Uint8Array(await r.arrayBuffer()) }
/** Fájl: 16 B só, 12 B IV, AES-GCM([4 B fejléchossz][JSON-méretek][oldalképek…][PDF]) */
async function open(w: Which, code: string): Promise<Doc> {
  const b = await bytes(w), raw = new TextEncoder().encode(code.toLowerCase().replace(/[^a-z0-9]/g, ''))
  const base = await crypto.subtle.importKey('raw', raw, 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: b.slice(0, 16), iterations: 600000 }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
  let d: ArrayBuffer
  try { d = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(16, 28) }, key, b.slice(28)) } catch { throw new Error('code') }
  const n = new DataView(d).getUint32(0), sizes: number[] = JSON.parse(new TextDecoder().decode(new Uint8Array(d, 4, n)))
  let at = 4 + n; const parts = sizes.map(s => d.slice(at, at += s))
  return { pages: parts.slice(0, -1).map(p => URL.createObjectURL(new Blob([p], { type: 'image/webp' }))), pdf: new Blob([parts[parts.length - 1]], { type: 'application/pdf' }) }
}
export function Docs({ onClose }: { onClose: () => void }) {
  const { state } = useStore(), [which, setWhich] = useState<Which>(state.settings!.who), [code, setCode] = useState(''), [doc, setDoc] = useState<Doc | null>(null), [err, setErr] = useState(''), [zoom, setZoom] = useState(false), saved = state.docCode
  useEffect(() => {
    if (!saved) return
    let off = false, got: Doc | null = null; setDoc(null); setErr('')
    open(which, saved).then(d => { got = d; if (off) d.pages.forEach(URL.revokeObjectURL); else setDoc(d) }, e => { if (off) return; if (e.message === 'code') { update(s => { s.docCode = '' }); setErr('Hibás kód. Nézd meg, és írd be újra.') } else setErr('A dokumentumot most nem sikerült betölteni. Kapcsolódj az internetre, és próbáld újra.') })
    return () => { off = true; got?.pages.forEach(URL.revokeObjectURL) }
  }, [which, saved])
  return <Sheet title="Dokumentumok" onClose={onClose}>
    {!saved ? <form onSubmit={e => { e.preventDefault(); if (code.trim()) { setErr(''); update(s => { s.docCode = code }) } }}><p>A két eredeti terv személyes adatokat tartalmaz, ezért családi kóddal van lezárva. Telefononként egyszer kell beírni.</p>
      <label className="field"><span>Családi kód</span><span className="inp wide"><input value={code} onChange={e => setCode(e.target.value)} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} /></span></label>{err && <p className="err" role="alert">{err}</p>}<button className="big">Megnyitás</button></form>
      : <><Seg label="Dokumentum" value={which} onChange={setWhich} options={[['ferj', 'Férj terve'], ['feleseg', 'Feleség terve']]} />
        <p className="muted">Ezek az eredeti tervek. A bennük szereplő darált pulyka helyett az appban sovány darált marhahús van.</p>
        {err && <p className="err" role="alert">{err}</p>}{!doc && !err && <p role="status">Megnyitás…</p>}
        {doc && <><div className="two"><button className="big soft" onClick={() => setZoom(!zoom)}>{zoom ? 'Kicsinyítés' : 'Nagyítás'}</button><button className="big soft" onClick={() => void doc.pdf.arrayBuffer().then(b => shareFile(`edzesterv-${which}.pdf`, 'application/pdf', b)).catch(e => { if (e.name !== 'AbortError') setErr('A megosztás nem sikerült.') })}>PDF megosztása</button></div>
          <div className={'pages' + (zoom ? ' zoom' : '')}>{doc.pages.map((p, i) => <img key={p} src={p} alt={`${i + 1}. oldal`} />)}</div></>}</>}
  </Sheet>
}
