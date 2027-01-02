import { useEffect, useState, type ReactNode } from 'react'

// Ízületi pontokból rajzolt emberalak, rögzített testarányokkal. A talaj y = 140.
type V = [number, number]
const LEN = { torso: 46, head: 18, arm: 24, fore: 23, thigh: 36, shin: 36, foot: 13 }
export interface Pose {
  hip: V; /** törzs dőlése a függőlegestől; jobbra előre pozitív */ t?: number; /** fej elfordulása a törzshöz képest */ hd?: number
  h1: V; h2?: V; f1: V; f2?: V; /** lábfej iránya fokban */ a1?: number; a2?: number
  /** könyök- és térdhajlás iránya (−1…1) */ e1?: number; e2?: number; k1?: number; k2?: number; /** kézzel megadott térdpont */ kn1?: V; kn2?: V
  /** rövidülés (kar, láb, törzs) a néző felé mutató testrészeknél */ la?: number; l1?: number; l2?: number; tl?: number
}
export type Prop =
  | { k: 'chair'; x: number; y: number; w?: number; back?: 'l' | 'r'; top?: number; front?: boolean }
  | { k: 'table'; x: number; y: number; w: number } | { k: 'box'; x: number; y: number; w: number } | { k: 'wall'; x: number; top?: number }
  | { k: 'band'; a: string | V; b: string | V; c?: string | V } | { k: 'mini'; side?: boolean } | { k: 'db'; at: string; dir?: 'h' | 'v' | 'e'; off?: V }
export interface Move {
  name: string; alt: string; front?: boolean; poses: Pose[]; props?: Prop[]; /** ennek az ízületnek az útját mutatja a nyíl */ arrow?: { j: string; off?: V; bow?: number }[]
  fixed?: { from: V; to: V; bow?: number }[]; circles?: [number, number, number][]; still?: boolean; /** szőnyegen, oldalt fekve, arccal a néző felé, kicsit felülről nézve */ lying?: boolean; labels?: string[]
}
const rad = (d: number) => d * Math.PI / 180
function ik(a: V, b: V, l1: number, l2: number, bend: number): { mid: V; end: V; over: number } {
  let dx = b[0] - a[0], dy = b[1] - a[1]; const d0 = Math.hypot(dx, dy) || .01, d = Math.min(d0, (l1 + l2) * .999)
  dx /= d0; dy /= d0
  const m = (d * d + l1 * l1 - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * bend
  return { mid: [a[0] + dx * m - dy * h, a[1] + dy * m + dx * h], end: [a[0] + dx * d, a[1] + dy * d], over: d0 - d }
}
export function solve(p: Pose, front = false) {
  const t = rad(p.t ?? 0), T = LEN.torso * (p.tl ?? 1), sh: V = [p.hip[0] + T * Math.sin(t), p.hip[1] - T * Math.cos(t)], a = t + rad(p.hd ?? 0)
  const head: V = [sh[0] + LEN.head * Math.sin(a), sh[1] - LEN.head * Math.cos(a)], cx = p.hip[0]
  const s1: V = front ? [sh[0] - 13, sh[1] + 3] : sh, s2: V = front ? [sh[0] + 13, sh[1] + 3] : sh, p1: V = front ? [cx - 7, p.hip[1]] : p.hip, p2: V = front ? [cx + 7, p.hip[1]] : p.hip
  // Szemből nézve a vízszintes érték a középvonalhoz képest értendő, a jobb oldal alapból tükörkép.
  const abs = (v: V): V => front ? [cx + v[0], v[1]] : v, mir = (v: V): V => front ? [-v[0], v[1]] : v
  const h1 = abs(p.h1), h2 = abs(p.h2 ?? mir(p.h1)), f1 = abs(p.f1), f2 = abs(p.f2 ?? mir(p.f1)), la = p.la ?? 1, l1 = p.l1 ?? 1, l2 = p.l2 ?? (front ? l1 : 1)
  const A1 = ik(s1, h1, LEN.arm * la, LEN.fore * la, p.e1 ?? 1), A2 = ik(s2, h2, LEN.arm * la, LEN.fore * la, p.e2 ?? (front ? -(p.e1 ?? 1) : p.e1 ?? 1))
  const L1 = ik(p1, f1, LEN.thigh * l1, LEN.shin * l1, p.k1 ?? (front ? 1 : -1)), L2 = ik(p2, f2, LEN.thigh * l2, LEN.shin * l2, p.k2 ?? (front ? -(p.k1 ?? 1) : p.k1 ?? -1))
  if (p.kn1) L1.mid = abs(p.kn1)
  if (p.kn2) L2.mid = abs(p.kn2)
  const a1 = p.a1 ?? (front ? 130 : 0), a2 = p.a2 ?? (front ? 180 - a1 : a1), F = front ? 8 : LEN.foot, toe = (f: V, x: number): V => [f[0] + F * Math.cos(rad(x)), f[1] + F * Math.sin(rad(x))]
  return { j: { hip: p.hip, sh, head, s1, s2, p1, p2, e1: A1.mid, h1: A1.end, e2: A2.mid, h2: A2.end, k1: L1.mid, f1: L1.end, k2: L2.mid, f2: L2.end, t1: toe(L1.end, a1), t2: toe(L2.end, a2) } as Record<string, V>, a, over: Math.max(A1.over, A2.over, L1.over, L2.over) }
}
const mix = (a: number, b: number, u: number) => a + (b - a) * u
function lerp(a: Pose, b: Pose, u: number, front: boolean): Pose {
  const D: Record<string, number> = { t: 0, hd: 0, a1: front ? 130 : 0, e1: 1, k1: front ? 1 : -1, la: 1, l1: 1, tl: 1 }, out: Record<string, unknown> = {}
  for (const k of ['hip', 'h1', 'h2', 'f1', 'f2'] as const) { const m = (q: Pose): V | undefined => q[k] ?? (k === 'h2' ? (front ? [-q.h1[0], q.h1[1]] : q.h1) : k === 'f2' ? (front ? [-q.f1[0], q.f1[1]] : q.f1) : undefined), x = m(a)!, y = m(b)!; out[k] = [mix(x[0], y[0], u), mix(x[1], y[1], u)] }
  for (const k of ['t', 'hd', 'a1', 'a2', 'e1', 'e2', 'k1', 'k2', 'la', 'l1', 'l2', 'tl'] as const) {
    if (a[k] === undefined && b[k] === undefined) continue
    const def = (q: Pose) => q[k] ?? (k === 'a2' ? (front ? 180 - (q.a1 ?? 130) : q.a1 ?? 0) : k === 'e2' ? (front ? -(q.e1 ?? 1) : q.e1 ?? 1) : k === 'k2' ? (front ? -(q.k1 ?? 1) : q.k1 ?? -1) : k === 'l2' ? (front ? q.l1 ?? 1 : 1) : D[k])
    out[k] = mix(def(a), def(b), u)
  }
  for (const k of ['kn1', 'kn2'] as const) { const x = a[k], y = b[k]; if (x && y) out[k] = [mix(x[0], y[0], u), mix(x[1], y[1], u)] }
  return out as unknown as Pose
}
const P = (...v: V[]) => v.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('')
function Props({ props, j, layer }: { props: Prop[]; j: Record<string, V>; layer: 0 | 1 }) {
  const at = (x: string | V): V => typeof x === 'string' ? j[x] : x
  return <>{props.map((p, i) => {
    const late = p.k === 'band' || p.k === 'mini' || p.k === 'db'
    if (late !== !!layer) return null
    if (p.k === 'chair') {
      const w = p.w ?? 34, top = p.top ?? p.y - 42, bx = p.back === 'r' ? p.x + w : p.x
      return p.front ? <g key={i}><path className="fp" d={`M${p.x} ${p.y}V140M${p.x + w} ${p.y}V140M${p.x + 2} ${p.y}V${top}H${p.x + w - 2}V${p.y}`} /><path className="fpt" d={`M${p.x - 2} ${p.y}H${p.x + w + 2}`} /></g>
        : <g key={i}><path className="fp" d={`M${p.x + 2} ${p.y}V140M${p.x + w - 2} ${p.y}V140M${bx} ${p.y}V${top}`} /><path className="fpt" d={`M${p.x} ${p.y}H${p.x + w}`} /></g>
    }
    if (p.k === 'table') return <g key={i}><path className="fp" d={`M${p.x + 5} ${p.y}V140M${p.x + p.w - 4} ${p.y}V140`} /><path className="fpt" d={`M${p.x} ${p.y}H${p.x + p.w}`} /></g>
    if (p.k === 'box') return <rect key={i} className="fbox" x={p.x} y={p.y} width={p.w} height={140 - p.y} rx={2} />
    if (p.k === 'wall') return <rect key={i} className="fbox" x={p.x} y={p.top ?? -30} width={7} height={140 - (p.top ?? -30)} />
    if (p.k === 'band') return <path key={i} className="fband" d={p.c ? P(at(p.a), at(p.c), at(p.b)) : P(at(p.a), at(p.b))} />
    if (p.k === 'db') { const c = at(p.at), x = c[0] + (p.off?.[0] ?? 0), y = c[1] + (p.off?.[1] ?? 0); if (p.dir === 'e') return <circle key={i} className="fdisc" cx={x} cy={y} r={8} />; return <g key={i} className="fdb" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})${p.dir === 'v' ? 'rotate(90)' : ''}`}><path d="M-8 0H8" /><rect x={-12} y={-6} width={7} height={12} rx={2} /><rect x={5} y={-6} width={7} height={12} rx={2} /></g> }
    // miniband a térd fölött
    const q = (h: V, k: V): V => [mix(h[0], k[0], .8), mix(h[1], k[1], .8)], u = q(j.p1, j.k1), v = q(j.p2, j.k2)
    if (Math.hypot(u[0] - v[0], u[1] - v[1]) < 8) { const dx = j.k1[0] - j.p1[0], dy = j.k1[1] - j.p1[1], n = Math.hypot(dx, dy) || 1; return <path key={i} className="fmini" d={P([u[0] - dy / n * 7, u[1] + dx / n * 7], [u[0] + dy / n * 7, u[1] - dx / n * 7])} /> }
    const dx = v[0] - u[0], dy = v[1] - u[1], n = Math.hypot(dx, dy), ex: V = [dx / n * 6, dy / n * 6]
    return <path key={i} className="fband" d={P([u[0] - ex[0], u[1] - ex[1]], [v[0] + ex[0], v[1] + ex[1]])} />
  })}</>
}
function Body({ m, p }: { m: Move; p: Pose }) {
  const { j, a } = solve(p, m.front), far = m.front ? '' : ' far', nose: V = [j.head[0] + 10 * Math.cos(a), j.head[1] + 10 * Math.sin(a)]
  return <>
    <Props props={m.props ?? []} j={j} layer={0} />
    {m.lying ? <path className="fmat" d="M-30 102H146L158 142H-42Z" /> : <path className="ffloor" d="M-60 140H220" />}
    <path className={'farm' + far} d={P(j.s2, j.e2, j.h2)} /><path className={'fleg' + far} d={P(j.p2, j.k2, j.f2)} /><path className={'ffoot' + far} d={P(j.f2, j.t2)} />
    {p.kn1 && <path className="fleg edge" d={P(j.k1, j.f1)} />}{m.front && <path className="fleg" d={P(j.p1, j.k1, j.f1)} />}{m.front && <path className="ffoot" d={P(j.f1, j.t1)} />}
    {m.front ? <path className="ftorso" d={P(j.s1, j.s2, j.p2, j.p1) + 'Z'} /> : <path className="fbody" d={P(j.hip, j.sh)} />}
    <path className="fneck" d={P(j.sh, j.head)} /><circle className="fhead" cx={j.head[0]} cy={j.head[1]} r={9} />{!m.front && !m.lying && <circle className="fhead" cx={nose[0]} cy={nose[1]} r={2} />}
    {m.lying && [-3.5, 3.5].map(d => <circle key={d} className="feye" cx={j.head[0] - 1} cy={j.head[1] + d} r={1.5} />)}
    {!m.front && <>{m.lying && <path className="fleg edge" d={P(j.p1, j.k1, j.f1)} />}<path className="fleg" d={P(j.p1, j.k1, j.f1)} /><path className="ffoot" d={P(j.f1, j.t1)} /></>}
    <path className="farm edge" d={P(j.s1, j.e1, j.h1)} /><path className="farm" d={P(j.s1, j.e1, j.h1)} />{m.front && <><path className="farm edge" d={P(j.s2, j.e2, j.h2)} /><path className="farm" d={P(j.s2, j.e2, j.h2)} /></>}
    <Props props={m.props ?? []} j={j} layer={1} />
  </>
}
function Arrow({ from, to, bow = 0 }: { from: V; to: V; bow?: number }) {
  const dx = to[0] - from[0], dy = to[1] - from[1], n = Math.hypot(dx, dy); if (n < 4) return null
  const c: V = [(from[0] + to[0]) / 2 - dy / n * bow, (from[1] + to[1]) / 2 + dx / n * bow], ax = to[0] - c[0], ay = to[1] - c[1], k = Math.hypot(ax, ay), u: V = [ax / k, ay / k], h = 6
  return <path className="farrow" d={`M${from[0]} ${from[1]}Q${c[0]} ${c[1]} ${to[0]} ${to[1]}M${to[0] - u[0] * h - u[1] * h * .8} ${to[1] - u[1] * h + u[0] * h * .8}L${to[0]} ${to[1]}L${to[0] - u[0] * h + u[1] * h * .8} ${to[1] - u[1] * h - u[0] * h * .8}`} />
}
export function bounds(m: Move): [number, number, number, number] {
  const xs: number[] = [], ys = [144]
  for (const p of m.poses) for (const [x, y] of Object.values(solve(p, m.front).j)) { xs.push(x - 11, x + 11); ys.push(y - 11) }
  for (const p of m.props ?? []) { if (p.k === 'chair') { xs.push(p.x - 4, p.x + (p.w ?? 34) + 4); ys.push((p.top ?? p.y - 42) - 3) } else if (p.k === 'table' || p.k === 'box') xs.push(p.x - 3, p.x + p.w + 3); else if (p.k === 'wall') xs.push(p.x - 2, p.x + 9); else if (p.k === 'band') for (const q of [p.a, p.b]) if (typeof q !== 'string') { xs.push(q[0] - 3, q[0] + 3); ys.push(q[1] - 4) } }
  for (const p of m.props ?? []) if (p.k === 'db') for (const q of m.poses) { const c = solve(q, m.front).j[p.at]; xs.push(c[0] - 15, c[0] + 15); ys.push(c[1] - 15) }
  m.poses.slice(1).forEach((p, k) => m.arrow?.forEach(r => { for (const q of [m.poses[k], p]) { const c = solve(q, m.front).j[r.j], x = c[0] + (r.off?.[0] ?? 0); xs.push(x - 7, x + 7); ys.push(c[1] + (r.off?.[1] ?? 0) - 7) } }))
  for (const r of m.fixed ?? []) for (const q of [r.from, r.to]) { xs.push(q[0] - 7, q[0] + 7); ys.push(q[1] - 7) }
  if (m.lying) xs.push(-43, 159)
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), 144]
}
/** Mozdulat rajza: fázisok egymás mellett, vagy lejátszva. */
export function Figure({ m, play = true, small, extra }: { m: Move; play?: boolean; small?: boolean; /** további gomb a lejátszás mellé */ extra?: ReactNode }) {
  const [on, setOn] = useState(false), [u, setU] = useState(0), can = play && !m.still && !small && m.poses.length > 1 && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => { setOn(false); setU(0) }, [m])
  useEffect(() => {
    if (!on) return
    let id = 0; const t0 = performance.now(), n = m.poses.length - 1
    // Fázisonként 1,6 mp oda, 2,4 mp vissza, rövid megállással.
    const f = (now: number) => { const go = 1600 * n, back = 2400 * n, s = (now - t0) % (go + back + 1000), e = (x: number) => x * x * (3 - 2 * x); setU(s < go ? e(s / go) * n : s < go + 500 ? n : s < go + 500 + back ? (1 - e((s - go - 500) / back)) * n : 0); id = requestAnimationFrame(f) }
    id = requestAnimationFrame(f); return () => cancelAnimationFrame(id)
  }, [on, m])
  const [x0, y0, x1, y1] = bounds(m), W = Math.max(x1 - x0, 96), ox = (x0 + x1 - W) / 2, H = y1 - y0, gap = 10, n = on ? 1 : m.poses.length, i = Math.min(Math.floor(u), m.poses.length - 2)
  const labels = m.labels ?? (m.poses.length === 3 ? ['Kiindulás', 'Y', 'T'] : ['Kiindulás', 'Véghelyzet']), stack = m.lying && !on, row = H + 20
  return <figure className={'fig' + (small ? ' small' : '') + (stack ? ' stack' : '')}>
    <svg viewBox={stack ? `0 0 ${W} ${n * row}` : `0 0 ${n * W + (n - 1) * gap} ${H}`} role="img" aria-label={m.alt}>
      {(on ? [lerp(m.poses[i], m.poses[i + 1], u - i, !!m.front)] : m.poses).map((p, k) => <svg key={k} x={stack ? 0 : k * (W + gap)} y={stack ? k * row : 0} width={W} height={H} viewBox={`${ox} ${y0} ${W} ${H}`}>
        <Body m={m} p={p} />
        {!on && k > 0 && m.arrow?.map((r, q) => { const a = solve(m.poses[k - 1], m.front).j[r.j], b = solve(p, m.front).j[r.j], o = r.off ?? [0, 0]; return <Arrow key={q} from={[a[0] + o[0], a[1] + o[1]]} to={[b[0] + o[0], b[1] + o[1]]} bow={r.bow} /> })}
        {k === m.poses.length - 1 && !on && m.fixed?.map((r, q) => <Arrow key={q} {...r} />)}
        {m.circles?.map(([x, y, r], q) => <g key={q}><path className="farrow" d={`M${x + r} ${y}A${r} ${r} 0 1 1 ${x} ${y - r}l-5 -4m5 4l-4 5`} /></g>)}
      </svg>)}
      {stack && labels.map((l, k) => <text key={l} className="flabel" x={W / 2} y={k * row + H + 10}>{l}</text>)}
    </svg>
    {!small && !on && !stack && m.poses.length > 1 && <figcaption>{labels.map(l => <span key={l}>{l}</span>)}</figcaption>}
    {(can || extra) && <div className="figbtn">{can && <button className="txt" onClick={() => setOn(!on)}>{on ? 'Leállítás' : 'Mozgás lejátszása'}</button>}{extra}</div>}
  </figure>
}
