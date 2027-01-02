import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { fmt, num, shortDate } from './logic'

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const r = useRef<HTMLDialogElement>(null), id = useId()
  useEffect(() => { const d = r.current!; if (!d.open) d.showModal(); return () => d.close() }, [])
  return <dialog ref={r} aria-labelledby={id} onCancel={e => { e.preventDefault(); onClose() }} onClick={e => { if (e.target === r.current) onClose() }}>
    <div className="sheet"><header><h2 id={id}>{title}</h2><button className="txt" onClick={onClose}>Bezárás</button></header>{children}</div>
  </dialog>
}
export function Confirm({ title, text, yes, danger, onYes, onClose }: { title: string; text: string; yes: string; danger?: boolean; onYes: () => void; onClose: () => void }) {
  return <Sheet title={title} onClose={onClose}><p>{text}</p><button className={'big' + (danger ? ' danger' : '')} onClick={() => { onClose(); onYes() }}>{yes}</button></Sheet>
}
/** Szövegként kezelt számmező: tizedesvesszőt és -pontot is elfogad. */
export function Field({ label, unit, value, onChange, decimal = true }: { label: string; unit?: string; value: string; onChange: (s: string) => void; decimal?: boolean }) {
  return <label className="field"><span>{label}</span><span className="inp"><input type="text" inputMode={decimal ? 'decimal' : 'numeric'} autoComplete="off" value={value} onChange={e => onChange(e.target.value)} />{unit && <i>{unit}</i>}</span></label>
}
/** Hibaszöveg, vagy null ha a szám a megengedett tartományban van. */
export function check(label: string, s: string, lo: number, hi: number, optional = false) {
  if (optional && !s.trim()) return null
  const n = num(s)
  return n == null ? `${label}: írj be egy számot.` : n < lo || n > hi ? `${label}: ${fmt(lo)} és ${fmt(hi)} közötti értéket adj meg.` : null
}
export function Seg<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return <div className="seg" role="group" aria-label={label}>{options.map(([v, t]) => <button key={v} aria-pressed={v === value} onClick={() => onChange(v)}>{t}</button>)}</div>
}
export function Bar({ value, max, label, unit }: { value: number; max: number; label: string; unit: string }) {
  return <div className="bar"><div><span>{label}</span><span><b>{fmt(value)}</b> / {fmt(max)} {unit}</span></div><div className="track"><div style={{ width: `${Math.min(100, value / max * 100)}%` }} /></div></div>
}
export function Check({ on, onChange, children }: { on: boolean; onChange: (b: boolean) => void; children: ReactNode }) {
  return <label className="check"><input type="checkbox" checked={on} onChange={e => onChange(e.target.checked)} /><span>{children}</span></label>
}

export interface Series { name: string; color: string; pts: { date: string; y: number }[]; dash?: boolean; dots?: boolean }
const day = (s: string) => Date.parse(s + 'T00:00Z') / 864e5
export function Chart({ series, unit, dec = 1, height = 190, title }: { series: Series[]; unit: string; dec?: number; height?: number; title: string }) {
  const box = useRef<HTMLDivElement>(null), [w, setW] = useState(340), [hover, setHover] = useState<string | null>(null)
  useEffect(() => { const ro = new ResizeObserver(() => setW(box.current?.clientWidth || 340)); ro.observe(box.current!); return () => ro.disconnect() }, [])
  const live = series.filter(s => s.pts.length), all = live.flatMap(s => s.pts)
  const dates = [...new Set(all.map(p => p.date))].sort()
  let svg = null
  if (dates.length) {
    const ys = all.map(p => p.y), rough = Math.max(Math.max(...ys) - Math.min(...ys), dec ? 2 : 10) / 3
    const mag = 10 ** Math.floor(Math.log10(rough)), step = [1, 2, 5, 10].map(k => k * mag).find(k => k >= rough)!
    const lo = Math.floor(Math.min(...ys) / step) * step; let hi = Math.ceil(Math.max(...ys) / step) * step; if (hi === lo) hi = lo + step
    const ticks: number[] = []; for (let t = lo; t <= hi + step / 1e6; t += step) ticks.push(t)
    const L = 44, R = 12, T = 10, B = 24, x0 = day(dates[0]), x1 = day(dates[dates.length - 1])
    const X = (d: string) => x1 === x0 ? (L + w - R) / 2 : L + (day(d) - x0) / (x1 - x0) * (w - L - R), Y = (v: number) => T + (hi - v) / (hi - lo) * (height - T - B)
    const move = (e: React.PointerEvent<SVGSVGElement>) => { const px = e.clientX - e.currentTarget.getBoundingClientRect().left; setHover(dates.reduce((a, d) => Math.abs(X(d) - px) < Math.abs(X(a) - px) ? d : a)) }
    svg = <svg width={w} height={height} role="img" aria-label={title} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)}>
      {ticks.map(t => <g key={t}><line x1={L} x2={w - R} y1={Y(t)} y2={Y(t)} className="grid" /><text x={L - 8} y={Y(t) + 4} textAnchor="end">{fmt(t, step < 1 ? 1 : 0)}</text></g>)}
      <text x={x1 === x0 ? X(dates[0]) : L} y={height - 5} textAnchor={x1 === x0 ? 'middle' : 'start'}>{shortDate(dates[0])}</text>
      {x1 !== x0 && <text x={w - R} y={height - 5} textAnchor="end">{shortDate(dates[dates.length - 1])}</text>}
      {hover && dates.includes(hover) && <line x1={X(hover)} x2={X(hover)} y1={T} y2={height - B} className="cross" />}
      {live.map(s => <g key={s.name}>
        {!s.dots && <path d={s.pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.date).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('')} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" strokeDasharray={s.dash ? '5 5' : undefined} />}
        {(s.dots || (s.pts.length < 15 && !s.dash)) && s.pts.map(p => <circle key={p.date} cx={X(p.date)} cy={Y(p.y)} r={s.dots ? 3 : 4} fill={s.color} className={s.dots ? 'faint' : 'mark'} />)}
      </g>)}
    </svg>
  }
  const at = hover && dates.includes(hover) ? hover : dates[dates.length - 1]
  return <div className="chart" ref={box}>
    {svg ? <>{svg}
      <div className="legend" aria-live="off"><span className="when">{shortDate(at)}</span>{live.map(s => { const p = s.pts.find(p => p.date === at); return <span key={s.name}><i style={{ background: s.color }} className={s.dash ? 'dash' : ''} />{s.name} <b>{p ? fmt(p.y, dec) + ' ' + unit : '–'}</b></span> })}</div>
    </> : <p className="muted">Még nincs adat. Az első mérés után itt látod a trendet.</p>}
  </div>
}
export async function shareFile(name: string, type: string, text: string | ArrayBuffer) {
  const file = new File([text], name, { type })
  if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file] }); return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(a.href), 6e4)
}
let ctx: AudioContext | null = null
export function unlockAudio() { try { ctx ??= new AudioContext(); void ctx.resume() } catch { /* hang nélkül is működik */ } }
export function beep() {
  if (!ctx) return
  void ctx.resume()
  for (let i = 0; i < 3; i++) { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * .28; o.frequency.value = 880; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .23) }
}
export function useNow(active: boolean) {
  const [n, setN] = useState(Date.now())
  useEffect(() => { if (!active) return; const f = () => setN(Date.now()); f(); const i = setInterval(f, 250); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }, [active])
  return n
}
/** Ébren tartja a képernyőt, ahol a böngésző engedi. */
export function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on) return
    let lock: WakeLockSentinel | null = null, off = false
    const ask = async () => { try { if (!document.hidden && !off) { const l = await navigator.wakeLock?.request('screen'); if (off) void l?.release(); else lock = l ?? null } } catch { /* nem támogatott */ } }
    void ask(); document.addEventListener('visibilitychange', ask)
    return () => { off = true; document.removeEventListener('visibilitychange', ask); void lock?.release() }
  }, [on])
}
