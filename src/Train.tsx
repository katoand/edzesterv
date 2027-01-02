import { useEffect, useRef, useState } from 'react'
import type { Exercise } from './plan'
import { P } from './program'
import { addDays, advise, BANDS, DAYS, defaultVariant, diffDays, fmt, highBP, iso, kindOn, lastLog, loadLabel, loadOf, monday, num, setsFor, shortDate, targets, uid, type Advice } from './logic'
import { update, useStore } from './store'
import { beep, Check, Confirm, Seg, Sheet, unlockAudio, useNow, useWakeLock } from './ui'
import { guideFor, guideOfText, type Guide } from './guide'
import { ExVariant, GuideSheet, Moves } from './GuideView'
import { Figure } from './figure'
import type { Active, Kind, SetLog, Variant, Workout } from './types'

export const vText = (e: Exercise, v: Variant) => v === 'early' ? e.early : v === 'late' ? e.late : e.alt
const reps = (e: Exercise) => `${e.lo}–${e.hi}${e.side ? '/' + e.side : ''}`
const rest = (e: Exercise) => e.rest === e.restMax ? `${e.rest} mp` : `${e.rest}–${e.restMax} mp`

export function beginWorkout(kind: Kind, slot: string, week: number) {
  unlockAudio()
  update(s => {
    if (s.active) return
    const ex = Object.fromEntries(P.exercises[kind].map(e => [e.id, { variant: defaultVariant(week, e, s.settings!.equip), sets: [] }]))
    s.active = { id: uid(), date: iso(new Date()), slot, kind, week, ex, done: false, start: Date.now(), step: 0, restEnd: null, checks: {} }
  })
}
export function Train({ open }: { open: (k: Kind, slot: string) => void }) {
  const { state } = useStore(), today = iso(new Date()), [mon, setMon] = useState(monday(today)), t = targets(state, mon), [show, setShow] = useState<Kind | null>(null), [item, setItem] = useState<Workout | null>(null)
  const ld = loadOf(Math.max(1, t.week)), bad = highBP(state.days[today]), near = state.workouts.some(w => w.done && diffDays(w.date, today) <= 1)
  const log = [...state.workouts].sort((a, b) => b.start - a.start)
  return <><header className="top"><h1>Edzés</h1></header>
    <section className="card"><div className="datenav"><button aria-label="Előző hét" onClick={() => setMon(addDays(mon, -7))}>‹</button><span><b>{t.week < 1 ? 'Kezdés előtt' : `${t.week}. hét`}</b> · {shortDate(mon)}–{shortDate(addDays(mon, 6))}</span><button aria-label="Következő hét" onClick={() => setMon(addDays(mon, 7))}>›</button></div>
      {t.week < 1 ? <p>A program {shortDate(state.settings!.start)} indul, hétfőn.</p> : t.shift?.kind === 'skip' ? <p>Kihagyott hét: nincs edzés.</p> : <>
        <p>{t.week > 8 ? 'A részletes terv 8 hétre szól; ez a 7–8. hét folytatása.' : ld.name}</p><p className="muted">{ld.setsLabel} sorozat · RIR {ld.rirLabel} · {ld.cardio}</p>
        {[0, 2, 4].map(i => { const d = addDays(mon, i), k = kindOn(state, d)!, w = state.workouts.find(w => w.slot === d && w.done); return <div className="slot" key={i}><span className="kind">{k}</span><span><b>{DAYS[i]}</b><small>{shortDate(d)}{w ? ` · elvégezve${w.date !== d ? ' ' + shortDate(w.date) : ''}` : d < today ? ' · pótolható' : ''}</small></span>
          {w ? <button className="txt" onClick={() => setItem(w)}>Napló</button> : mon === monday(today) && !bad ? <button className="pill" onClick={() => open(k, d)}>{state.active?.slot === d ? 'Folytatás' : 'Indítás'}</button> : null}</div> })}
        {near && mon === monday(today) && <p className="muted">Két edzés között legyen legalább 1 pihenőnap.</p>}
        {bad && <p className="err">A mai magas vérnyomásérték miatt ma ne eddz.</p>}</>}
    </section>
    <section className="card"><h2>Gyakorlatok</h2><div className="two"><button className="big soft" onClick={() => setShow('A')}>A nap</button><button className="big soft" onClick={() => setShow('B')}>B nap</button></div></section>
    <section className="card"><h2>Edzésnapló</h2>{log.length ? <ul className="rows">{log.map(w => <li key={w.id}><span><b>{w.kind} nap</b><small>{shortDate(w.date)} · {w.week}. hét{w.stopped ? ' · megszakítva' : ''}</small></span><button className="txt" onClick={() => setItem(w)}>Részletek</button></li>)}</ul> : <p className="muted">Az első edzésed után itt látod a sorozataidat.</p>}</section>
    {show && <Sheet title={`${show} nap`} onClose={() => setShow(null)}>{P.exercises[show].map(e => <div className="exinfo" key={e.id}><h3>{e.name}</h3><p>{e.setsText ?? (e.fixed2 ? '2' : '2–3')} × {reps(e)} · pihenő {rest(e)}</p><ExVariant e={e} v="early" label="1–4. hét" text={e.early} /><ExVariant e={e} v="late" label="5. héttől" text={e.late} /><ExVariant e={e} v="alt" label="Ízületkímélő" text={e.alt} /></div>)}</Sheet>}
    {item && <LogItem w={item} onClose={() => setItem(null)} />}
  </>
}
function LogItem({ w, onClose }: { w: Workout; onClose: () => void }) {
  const [del, setDel] = useState(false)
  return <Sheet title={`${w.kind} nap, ${shortDate(w.date)}`} onClose={onClose}>
    {P.exercises[w.kind].map(e => { const l = w.ex[e.id]; return <div className="exinfo" key={e.id}><h3>{e.name}</h3>{l?.sets.length ? <><p className="muted">{vText(e, l.variant)}</p><p>{l.sets.map(s => `${s.reps}× ${loadLabel(s)} (RIR ${s.rir})`).join(' · ')}</p></> : <p className="muted">Nem rögzítettél sorozatot.</p>}</div> })}
    {del ? <><p>Biztosan törlöd ezt az edzést? Nem vonható vissza.</p><button className="big danger" onClick={() => { update(s => { s.workouts = s.workouts.filter(x => x.id !== w.id) }); onClose() }}>Edzés törlése</button></> : <button className="txt wide" onClick={() => setDel(true)}>Törlés a naplóból</button>}
  </Sheet>
}

const act = (f: (a: Active) => void) => update(s => { if (s.active) f(s.active) })
export function Session({ close }: { close: () => void }) {
  const { state } = useStore(), a = state.active!, [sick, setSick] = useState(false), [quit, setQuit] = useState(false), list = P.exercises[a.kind]
  const now = useNow(a.restEnd != null), left = a.restEnd == null ? null : Math.ceil((a.restEnd - now) / 1000), rang = useRef<number | null>(null)
  useEffect(() => { if (left != null && left <= 0 && rang.current !== a.restEnd) { rang.current = a.restEnd; if (left > -5) beep() } }, [left, a.restEnd])
  useWakeLock(true)
  const finish = (stopped: boolean) => {
    update(s => { const { step: _s, restEnd: _r, checks: _c, ...w } = s.active!; s.active = null; if (Object.values(w.ex).some(x => x.sets.length) || !stopped) s.workouts.push({ ...w, done: !stopped, stopped: stopped || undefined, end: Date.now() }) })
  }
  const step = (n: number) => { unlockAudio(); act(x => { x.step = n; x.restEnd = null }); window.scrollTo(0, 0) }
  if (sick) return <Sick onBack={() => setSick(false)} onStop={() => { finish(true); close() }} />
  const e = a.step >= 1 && a.step <= 6 ? list[a.step - 1] : null, sets = Object.values(a.ex).reduce((n, x) => n + x.sets.length, 0)
  return <div className="session">
    <header><button className="txt" onClick={() => setQuit(true)}>Kilépés</button><span>{a.kind} nap{e && ` · ${a.step}/6`}</span><button className="sick" onClick={() => setSick(true)}>Rosszul vagyok</button></header>
    <div className="weeks steps" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <i key={i} className={i < a.step ? 'past' : i === a.step ? 'now' : ''} />)}</div>
    {e ? <Ex key={e.id} e={e} a={a} /> : <List title={a.step ? 'Levezetés' : 'Bemelegítés'} sub={(a.step ? P.cool : P.warm)[0]} items={(a.step ? P.cool : P.warm)[1]} pre={a.step ? 'c' : 'w'} a={a} />}
    <div className="two nav">{a.step > 0 && <button className="big soft" onClick={() => step(a.step - 1)}>Vissza</button>}
      {a.step < 7 ? <button className={'big' + (e && a.ex[e.id].sets.length < setsFor(a.week, e) ? ' soft' : '')} onClick={() => step(a.step + 1)}>{a.step === 0 ? 'Első gyakorlat' : a.step === 6 ? 'Levezetés' : 'Következő gyakorlat'}</button> : <button className="big" onClick={() => { finish(false); close() }}>Edzés befejezése</button>}</div>
    {a.step === 7 && <p className="muted pad">{sets} sorozat rögzítve, {Math.max(1, Math.round((Date.now() - a.start) / 6e4))} perc.</p>}
    {left != null && <div className={'timer' + (left <= 0 ? ' over' : '')} role="timer"><div><small>{left > 0 ? 'Pihenő' : 'Jöhet a következő sorozat'}</small><b>{left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Mehet!'}</b></div>{left > 0 && <button onClick={() => act(x => { x.restEnd! += 15000 })}>+15 mp</button>}<button onClick={() => act(x => { x.restEnd = null })}>{left > 0 ? 'Kihagyás' : 'Rendben'}</button></div>}
    {quit && <Sheet title="Kilépés az edzésből" onClose={() => setQuit(false)}><p>Az eddig rögzített sorozatok megmaradnak.</p><button className="big" onClick={close}>Később folytatom</button><button className="big soft" onClick={() => { finish(true); close() }}>Edzés lezárása most</button></Sheet>}
  </div>
}
function List({ title, sub, items, pre, a }: { title: string; sub: string; items: string[]; pre: string; a: Active }) {
  const [show, setShow] = useState<{ t: string; g: Guide[] } | null>(null)
  return <><h1>{title}</h1><p className="muted">{sub}</p><section className="card">{items.map((x, i) => { const g = guideOfText(x); return <div className="wrow" key={i}><Check on={!!a.checks[pre + i]} onChange={b => act(y => { y.checks[pre + i] = b })}>{x}</Check>{g[0] && <button aria-label={`Rajz és leírás: ${g[0].name}`} onClick={() => setShow({ t: title, g })}><Figure m={g[0]} small /></button>}</div> })}</section><p className="muted pad">A rajzra koppintva nagyban is látod, leírással.</p>
    {show && <GuideSheet title={show.t} moves={show.g} onClose={() => setShow(null)} />}</>
}
function Ex({ e, a }: { e: Exercise; a: Active }) {
  const { state } = useStore(), l = a.ex[e.id], planned = setsFor(a.week, e), last = lastLog(state.workouts, e.id, l.variant), adv = advise(e, planned, last?.log ?? null, loadOf(a.week).minRir)
  const main = defaultVariant(a.week, e, state.settings!.equip), slow = a.week >= 7, g = guideFor(P.who, e.id, l.variant), [help, setHelp] = useState(false)
  return <><h1>{e.name}</h1><p className="how">{vText(e, l.variant)}</p>
    {l.sets.length ? <button className="txt wide" onClick={() => setHelp(true)}>Rajz és leírás</button> : <Moves moves={g.moves} text={false} extra={<button className="txt" onClick={() => setHelp(true)}>Hogyan csináld?</button>} />}{help && <GuideSheet title={e.name} moves={g.moves} note={g.note} onClose={() => setHelp(false)} />}
    <dl className="facts"><div><dt>Sorozat</dt><dd>{planned}</dd></div><div><dt>Ismétlés</dt><dd>{e.lo}–{e.hi}</dd>{e.side && <small>/{e.side}</small>}</div><div><dt>RIR</dt><dd>{loadOf(a.week).rirLabel}</dd></div><div><dt>Pihenő</dt><dd>{e.rest}</dd><small>{e.rest === e.restMax ? 'mp' : `–${e.restMax} mp`}</small></div></dl>
    <p className="breath">Erőkifejtésnél kilégzés, visszaengedésnél belégzés. Ne tartsd vissza a levegőt!{slow && ' Leengedés: 3 mp, kontrolláltan.'}</p>
    {!l.sets.length && <Seg label="Gyakorlatváltozat" value={l.variant} onChange={v => act(x => { x.ex[e.id].variant = v })} options={a.week <= 4 ? [['early', 'Alap'], ['alt', 'Ízületkímélő']] : [['early', 'Könnyebb'], ['late', main === 'late' ? 'E heti' : 'Nehezebb'], ['alt', 'Ízületkímélő']]} />}
    <section className="card">
      {last && <p><span className="muted">Legutóbb ({shortDate(last.date)}):</span> {last.log.sets.map(s => `${s.reps}× ${loadLabel(s)}`).join(', ')}</p>}
      <p className={adv.up ? 'ok' : ''}>{adv.text}</p>
      {l.sets.map((s, i) => <div className="done" key={i}><b>{i + 1}. sorozat</b><span>{s.reps}× {loadLabel(s)} · RIR {s.rir}</span><button className="txt" aria-label={`${i + 1}. sorozat törlése`} onClick={() => act(x => { x.ex[e.id].sets.splice(i, 1) })}>Törlés</button></div>)}
      <SetForm key={l.sets.length + l.variant} e={e} n={l.sets.length + 1} planned={planned} prev={l.sets[l.sets.length - 1]} adv={adv} rir={loadOf(a.week).rir} />
    </section></>
}
function SetForm({ e, n, planned, prev, adv, rir: r0 }: { e: Exercise; n: number; planned: number; prev?: SetLog; adv: Advice; rir: number }) {
  const [r, setR] = useState(prev?.reps ?? adv.reps), [band, setBand] = useState(prev?.band ?? adv.band), [kg, setKg] = useState(String(prev?.kg || adv.kg || 5).replace('.', ',')), [rir, setRir] = useState(r0), [err, setErr] = useState('')
  const save = () => {
    const k = num(kg); if (band < 0 && (k == null || k <= 0 || k > 200)) return setErr('Súly: 0 és 200 kg közötti értéket adj meg.')
    unlockAudio(); act(x => { x.ex[e.id].sets.push({ reps: r, band, kg: band < 0 ? k! : 0, rir }); x.restEnd = Date.now() + e.rest * 1000 })
  }
  const bump = (d: number) => setKg(fmt(Math.max(.5, (num(kg) ?? 5) + d), 1).replace(/,0$/, ''))
  return <div className="setform"><h2>{n <= planned ? `${n}. sorozat` : 'Ráadás sorozat'}</h2>
    <div className="step"><button aria-label="Kevesebb ismétlés" onClick={() => setR(Math.max(1, r - 1))}>−</button><div><b>{r}</b><small>ismétlés{e.side && ' / ' + e.side}</small></div><button aria-label="Több ismétlés" onClick={() => setR(Math.min(50, r + 1))}>+</button></div>
    <label className="field"><span>Ellenállás</span><select value={band} onChange={x => setBand(Number(x.target.value))}>{BANDS.map((b, i) => <option key={b} value={i}>{b}</option>)}<option value={-1}>Súly (kg)</option></select></label>
    {band < 0 && <div className="step small"><button aria-label="Kisebb súly" onClick={() => bump(-1)}>−</button><label><input inputMode="decimal" aria-label="Súly kilogrammban" value={kg} onChange={x => setKg(x.target.value)} /><small>kg</small></label><button aria-label="Nagyobb súly" onClick={() => bump(1)}>+</button></div>}
    <p className="lab">Hány tiszta ismétlés maradt benned? (RIR)</p><Seg label="RIR" value={rir} onChange={setRir} options={[[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4+']]} />
    {err && <p className="err" role="alert">{err}</p>}
    <button className={'big' + (n > planned ? ' soft' : '')} onClick={save}>Sorozat mentése</button></div>
}
export function Sick({ onBack, onStop }: { onBack: () => void; onStop: () => void }) {
  const [sure, setSure] = useState(false)
  return <div className="sickview"><h1>Azonnal hagyd abba az edzést</h1><p>Ülj vagy feküdj le, és lélegezz lassan.</p>
    <p>Szédülés, mellkasi nyomás vagy szorítás, szokatlan légszomj vagy erős fejfájás esetén ne folytasd.</p><p><b>Mellkasi nyomásnál, légszomjnál vagy nem múló panasznál hívd a 112-t.</b></p>
    <a className="big danger call" href="tel:112">112 hívása</a><button className="big soft" onClick={onStop}>Edzés lezárása</button><button className="txt wide" onClick={() => setSure(true)}>Véletlenül nyomtam meg</button>
    {sure && <Confirm title="Folytatod az edzést?" text="Csak akkor folytasd, ha nincs semmilyen panaszod." yes="Jól vagyok, folytatom" onYes={onBack} onClose={() => setSure(false)} />}</div>
}
