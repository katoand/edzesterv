import { useState } from 'react'
import { P } from './program'
import { addDays, BANDS, diffDays, fmt, iso, lastLog, monday, plannedWeight, plateau, rolling, shortDate, targets, weekAvg } from './logic'
import { bodyFields, bodyTitle, LogSheet, type LogKind } from './Log'
import { update, useStore } from './store'
import { Chart, Seg, shareFile } from './ui'
import type { State } from './types'

const BLUE = 'var(--s1)', ORANGE = 'var(--s2)', THIRD = 'var(--s3)', GREY = 'var(--s0)'
export function Progress() {
  const { state } = useStore(), today = iso(new Date()), [span, setSpan] = useState<number>(56), [log, setLog] = useState<LogKind | null>(null), s = state.settings!
  const from = span ? addDays(today, -span) : '0000', keys = Object.keys(state.days).filter(k => k >= from && k <= today).sort()
  const pick = (f: (k: string) => number | undefined | null) => keys.flatMap(k => { const y = f(k); return y == null ? [] : [{ date: k, y }] })
  const weights = pick(k => state.days[k].weight), roll = rolling(state.days).filter(p => p.date >= from), first = weights[0]?.date
  const plan = first ? Array.from({ length: diffDays(first, today) + 1 }, (_, i) => addDays(first, i)).map(date => ({ date, y: plannedWeight(state, date) })) : []
  const all = Object.keys(state.days).filter(k => state.days[k].weight != null).sort(), cur = rolling(state.days).pop()?.y ?? (all.length ? state.days[all[all.length - 1]].weight! : null)
  const lost = cur == null ? null : s.startW - cur, weeks = Array.from({ length: 8 }, (_, i) => weekAvg(state.days, addDays(monday(today), -7 * i))).filter(w => w.n)
  const bp = (f: 'sys' | 'dia' | 'pulse') => pick(k => { const v = (state.days[k].bp ?? []).map(b => b[f]).filter((x): x is number => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null })
  return <><header className="top"><h1>Haladás</h1></header>
    <section className="card hero">{cur == null ? <><h2>{fmt(s.startW, 1)} → {fmt(s.goalW, 1)} kg</h2><p>Rögzítsd a reggeli súlyodat, és innen követheted az utat.</p></> : <><p className="muted">Jelenlegi súly</p><p className="huge">{fmt(cur, 1)} <small>kg</small></p><p>{lost! >= 0 ? `${fmt(lost!, 1)} kg mínusz` : `${fmt(-lost!, 1)} kg plusz`} a kezdés óta. {cur > s.goalW ? `Még ${fmt(cur - s.goalW, 1)} kg a célig.` : 'Elérted a célsúlyodat!'}</p><div className="track"><div style={{ width: `${Math.max(0, Math.min(100, lost! / (s.startW - s.goalW) * 100))}%` }} /></div></>}<button className="big soft" onClick={() => setLog('weight')}>Súly rögzítése</button></section>
    <PlateauCard s={state} today={today} measure={() => setLog('body')} />
    <Seg label="Időszak" value={span} onChange={setSpan} options={[[28, '4 hét'], [56, '8 hét'], [0, 'Mind']]} />
    <section className="card"><h2>Testsúly</h2><Chart title="Testsúly alakulása a tervhez képest" unit="kg" height={230} series={[{ name: 'Terv', color: GREY, pts: plan, dash: true }, { name: 'Napi mérés', color: BLUE, pts: weights, dots: true }, { name: '7 napos átlag', color: BLUE, pts: roll }]} />
      <h3>Heti átlagok</h3>{weeks.length ? <table><thead><tr><th>Hét</th><th>Átlag</th><th>Változás</th>{P.who === 'feleseg' && <th>4 hete</th>}</tr></thead><tbody>{weeks.map(w => { const p = weekAvg(state.days, addDays(w.monday, -7)).avg; return <tr key={w.monday}><td>{shortDate(w.monday)}</td><td>{w.avg == null ? <span className="muted">kevés adat ({w.n}/4)</span> : fmt(w.avg, 1) + ' kg'}</td><td>{w.avg != null && p != null ? (w.avg - p > 0.04 ? '+' : '') + fmt(w.avg - p, 1) + ' kg' : '–'}</td>{P.who === 'feleseg' && <td>{(v => v == null ? '–' : fmt(v, 1) + ' kg')(weekAvg(state.days, addDays(w.monday, -28)).avg)}</td>}</tr> })}</tbody></table> : <p className="muted">Az átlaghoz hetente legalább 4 mérés kell.</p>}<p className="muted">Jó ütem: hetente {P.rate} kg csökkenés.{P.who === 'feleseg' && ' A ciklus 1–2 kg vízingadozást okozhat, ezért a 4 héttel korábbi értéket is nézd.'}</p></section>
    <section className="card"><div className="head"><h2>{bodyTitle()}</h2><button className="txt" onClick={() => setLog('body')}>Rögzítés</button></div><Chart title={bodyTitle()} unit="cm" series={bodyFields().map(([f, l], i) => ({ name: l.replace('bőség', ''), color: [BLUE, ORANGE, THIRD][i], pts: pick(k => state.days[k][f]) }))} /></section>
    <section className="card"><div className="head"><h2>Vérnyomás</h2><button className="txt" onClick={() => setLog('bp')}>Rögzítés</button></div><Chart title="Vérnyomás napi átlaga" unit="Hgmm" dec={0} series={[{ name: 'Felső', color: BLUE, pts: bp('sys') }, { name: 'Alsó', color: ORANGE, pts: bp('dia') }]} /><h3>Pulzus</h3><Chart title="Pulzus napi átlaga" unit="/perc" dec={0} height={130} series={[{ name: 'Pulzus', color: BLUE, pts: bp('pulse') }]} /></section>
    {P.bp && <Report s={state} today={today} />}
    <Strength s={state} />
    <section className="card"><h2>Lépések</h2><Chart title="Napi lépésszám" unit="lépés" dec={0} height={150} series={[{ name: 'Lépés', color: BLUE, pts: pick(k => state.days[k].steps) }]} /><h2>Alvás</h2><Chart title="Alvás óraszáma" unit="óra" height={150} series={[{ name: 'Alvás', color: BLUE, pts: pick(k => state.days[k].sleep) }]} /></section>
    {log && <LogSheet kind={log} date={today} onClose={() => setLog(null)} />}</>
}
function PlateauCard({ s, today, measure }: { s: State; today: string; measure: () => void }) {
  const p = plateau(s, today); if (p.kind === 'none') return null
  const t = targets(s, today), set = (k: number, st: number) => update(x => { x.adj = { kcal: x.adj.kcal + k, steps: x.adj.steps + st, date: today } })
  return <section className="card"><h2>{p.weeks} hete nem csökken az átlagsúlyod</h2>
    {p.kind === 'water' ? <p>A centiben mért méreted közben {fmt(-p.waist!, 1)} cm-rel csökkent, tehát zsírt vesztettél, csak vizet tart vissza a szervezeted (sósabb nap, izomláz, stressz). Ne változtass semmin még 1 hétig.</p>
      : p.kind === 'real' ? <><p>A centik sem csökkentek érdemben, ez valódi plató. Ha a rejtett kalóriákat már kizártad, válassz egyetlen apró korrekciót. A {t.p} g fehérje nem változik.</p><button className="big" onClick={() => set(0, 1000)}>Napi +1 000 lépés</button>{t.kcal[0] - 100 >= P.floor && <button className="big soft" onClick={() => set(-100, 0)}>Napi −100 kcal</button>}</>
        : <><p>Először nézd át a rejtett kalóriákat: mérés nélküli olaj a serpenyőben, tej vagy cukor a kávéban, „egy marék” mag, hétvégi csipegetés. Ezek együtt könnyen napi 150–300 kcal-t jelentenek.</p><p>{p.waist == null ? 'Mérd meg a centiket is: ebből derül ki, hogy tényleg megálltál-e.' : 'A centik még nem mutatnak egyértelmű csökkenést. Egy hét múlva újra megnézzük.'}</p><button className="big soft" onClick={measure}>Centik rögzítése</button></>}
  </section>
}
function Strength({ s }: { s: State }) {
  const ids = [...P.exercises.A, ...P.exercises.B], [id, setId] = useState('A1'), ws = s.workouts.filter(w => w.ex[id]?.sets.length).sort((a, b) => a.start - b.start), cur = ws[ws.length - 1]?.ex[id].variant, l = cur ? lastLog(s.workouts, id, cur)!.log : null
  const same = ws.filter(w => w.ex[id].variant === cur), kg = l ? l.sets[0].band < 0 : false, usable = same.filter(w => (w.ex[id].sets[0].band < 0) === kg)
  const avg = (w: typeof ws[0]) => w.ex[id].sets.reduce((a, x) => a + x.reps, 0) / w.ex[id].sets.length
  return <section className="card"><h2>Erőszint</h2><label className="field"><span>Gyakorlat</span><select value={id} onChange={e => setId(e.target.value)}>{ids.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
    {kg && <><h3>Legnagyobb súly</h3><Chart title="Legnagyobb súly edzésenként" unit="kg" height={140} series={[{ name: 'Súly', color: BLUE, pts: usable.map(w => ({ date: w.date, y: Math.max(...w.ex[id].sets.map(x => x.kg)) })) }]} /></>}
    <h3>Átlagos ismétlésszám</h3><Chart title="Átlagos ismétlésszám edzésenként" unit="ism." height={140} series={[{ name: 'Ismétlés', color: BLUE, pts: usable.map(w => ({ date: w.date, y: avg(w) })) }]} />
    {l && !kg && <p className="muted">Jelenlegi ellenállás: {BANDS[l.sets[0].band].toLowerCase()}. Fokozatváltáskor az ismétlésszám visszaesik: ez a fejlődés jele.</p>}</section>
}
function Report({ s, today }: { s: State; today: string }) {
  const [n, setN] = useState(14), [err, setErr] = useState(''), from = addDays(today, 1 - n), rows = Object.keys(s.days).filter(k => k >= from && k <= today).sort().flatMap(k => [...(s.days[k].bp ?? [])].sort((a, b) => a.time.localeCompare(b.time)).map(b => ({ date: k, ...b })))
  const avg = (f: 'sys' | 'dia') => Math.round(rows.reduce((a, r) => a + r[f], 0) / rows.length), date = (d: string) => d.replace(/-/g, '.') + '.'
  return <section className="card report"><h2>Vérnyomásnapló az orvosnak</h2><div className="noprint"><Seg label="Napló időszaka" value={n} onChange={setN} options={[[14, '2 hét'], [30, '30 nap'], [90, '90 nap']]} /></div>
    <p>{date(from)} – {date(today)}</p>
    {rows.length ? <><p><b>Átlag: {avg('sys')}/{avg('dia')} Hgmm</b> ({rows.length} mérés)</p><div className="longtable"><table><thead><tr><th>Dátum</th><th>Mikor</th><th>Hgmm</th><th>Pulzus</th></tr></thead><tbody>{rows.map(r => <tr key={r.id}><td>{date(r.date)}</td><td>{r.when}</td><td>{r.sys}/{r.dia}</td><td>{r.pulse ?? '–'}</td></tr>)}</tbody></table></div>
      <div className="two noprint"><button className="big soft" onClick={() => window.print()}>Nyomtatás</button><button className="big soft" onClick={() => shareFile(`vernyomasnaplo-${today}.csv`, 'text/csv', '\ufeffDátum;Napszak;Felső;Alsó;Pulzus\r\n' + rows.map(r => [r.date, r.when, r.sys, r.dia, r.pulse ?? ''].join(';')).join('\r\n')).catch(e => { if (e.name !== 'AbortError') setErr('A megosztás nem sikerült.') })}>Megosztás</button></div>{err && <p className="err">{err}</p>}</> : <p className="muted">Ebben az időszakban nincs mérés.</p>}</section>
}
