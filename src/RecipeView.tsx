import { useEffect, useRef, useState } from 'react'
import { addDays, cookRows, dow, isLeftover, menuOn, type CookRow } from './logic'
import { P } from './program'
import { buildSteps, RECIPES, REHEAT, swapNotes, type Scope } from './recipes'
import { useStore } from './store'
import { beep, Seg, Sheet, unlockAudio, useNow, useWakeLock } from './ui'

export const recipeOf = (day: number, slot: number) => isLeftover(day, slot) ? REHEAT[day] : RECIPES[day][slot]!
export function CookTable({ rows, sum }: { rows: CookRow[]; sum: boolean }) {
  return <table><thead><tr><th>Hozzávaló</th>{sum && <th>Együtt</th>}<th>Férj</th><th>Feleség</th></tr></thead><tbody>{rows.map(r => <tr key={r.orig}><td>{r.name}{r.swapped && <em>csere</em>}</td>{sum && <td><b>{r.sum}</b></td>}<td>{r.h}</td><td>{r.w}</td></tr>)}</tbody></table>
}
interface Timer { id: string; label: string; end: number; rang?: boolean }
interface Saved { key: string; who?: 'both' | 'one'; step: number | null; timers: Timer[] }
const KEY = 'edzesterv-fozes'
const read = (key: string): Saved => { try { const x = JSON.parse(localStorage.getItem(KEY)!) as Saved; const timers = x.timers.filter(t => t.end > Date.now() - 36e5); return x.key === key ? { ...x, timers } : { key, step: null, timers } } catch { /* nincs mentés */ } return { key, step: null, timers: [] } }
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function RecipeSheet({ date, slot, both, onClose }: { date: string; slot: number; both: boolean; onClose: () => void }) {
  const { state } = useStore(), day = dow(date), left = isLeftover(day, slot), meal = menuOn(date)[slot], key = `${date}/${slot}`, [sv, setSv] = useState(() => read(key)), [who, setWho] = useState<'both' | 'one'>((sv.step !== null && sv.who) || (both ? 'both' : 'one')), scope: Scope = who === 'both' ? 'both' : P.who
  const rows = cookRows(state.days, date, slot), r = recipeOf(day, slot), steps = buildSteps(r, rows, scope), notes = left ? [] : swapNotes(r, rows)
  const step = sv.step === null ? null : Math.min(sv.step, steps.length - 1), now = useNow(sv.timers.length > 0), rang = useRef(new Set<string>())
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(sv)) } catch { /* mentés nélkül is működik */ } }, [sv])
  useEffect(() => { for (const t of sv.timers) if (t.end <= now && !rang.current.has(t.id + t.end)) { rang.current.add(t.id + t.end); if (now - t.end < 5000) beep() } }, [now, sv.timers])
  useWakeLock(step !== null || sv.timers.length > 0)
  const go = (n: number | null) => { unlockAudio(); setSv({ ...sv, who, step: n }) }
  const start = (i: number, min: number) => { unlockAudio(); setSv({ ...sv, timers: [...sv.timers.filter(t => t.id !== `${key}/${i}`), { id: `${key}/${i}`, label: `${name}, ${i + 1}. lépés`, end: Date.now() + min * 60000 }] }) }
  const drop = (id: string) => setSv({ ...sv, timers: sv.timers.filter(t => t.id !== id) })
  const name = left ? menuOn(addDays(date, -1))[slot].name : meal.name, cur = step === null ? null : steps[step]
  return <Sheet title={left ? `Melegítés: ${name}` : name} onClose={onClose}>
    {cur && step !== null ? <div className="cookmode"><p className="muted" aria-live="polite">{step + 1}. lépés / {steps.length} · {left ? 'melegítés' : who === 'one' ? 'csak nekem' : meal.double ? 'kettőtöknek, 2 napra' : 'kettőtöknek'}</p><p className="now">{cur.t}</p>
      {cur.min && <button className="big soft" onClick={() => start(step, cur.min!)}>Időzítő indítása: {cur.min} perc</button>}
      <div className="two">{<button className="big soft" onClick={() => go(step ? step - 1 : null)}>{step ? 'Vissza' : 'Recept'}</button>}{step < steps.length - 1 ? <button className="big" onClick={() => go(step + 1)}>Következő</button> : <button className="big" onClick={() => go(null)}>Kész</button>}</div>
    </div> : <>
      <p className="muted">Kb. {r.total} perc, ebből {r.active} perc munka. Kell hozzá: {r.tools}.</p>
      {!left && <Seg label="Hány főre" value={who} onChange={setWho} options={[['both', meal.double ? 'Kettőtöknek, 2 napra' : 'Kettőtöknek'], ['one', 'Csak nekem']]} />}
      {!left && who === 'both' && <CookTable rows={rows} sum />}
      {!left && who === 'one' && meal.double && <p className="tag">Ez csak a mai adagod. A holnapi ebéddel együtt a „Kettőtöknek, 2 napra” nézet számol.</p>}
      {notes.map(n => <p className="tag" key={n}>{n}</p>)}
      <button className="big" onClick={() => go(0)}>{left ? 'Melegítés lépésenként' : 'Főzés lépésenként'}</button>
      <ol className="steps-list">{steps.map((x, i) => <li key={i}>{x.t}{x.min && <small> ({x.min}{'\u00a0'}perc)</small>}</li>)}</ol>
      {who === 'both' && <><h3>Tálalás</h3><p>{r.serve}</p></>}<h3>Só helyett</h3><p>{r.spice}</p><h3>{left ? 'Jó tudni' : 'Eltartás'}</h3><p>{r.keep}</p></>}
    {sv.timers.length > 0 && <div className="ktimers">{sv.timers.map(t => { const s = Math.ceil((t.end - now) / 1000); return <div key={t.id} role="timer" className={s <= 0 ? 'over' : ''}><span>{t.label}</span><b>{s > 0 ? mmss(s) : 'Lejárt!'}</b><button onClick={() => drop(t.id)}>{s > 0 ? 'Leállítás' : 'Rendben'}</button></div> })}</div>}
  </Sheet>
}
