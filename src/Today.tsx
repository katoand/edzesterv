import { useState } from 'react'
import { addDays, DAYS, diffDays, dow, eatenOn, fmt, highBP, iso, kindOn, loadOf, menuOn, monday, range, shortDate, targets } from './logic'
import { BPWarning, bodyTitle, LogSheet, type LogKind } from './Log'
import { MealRow } from './Food'
import { P } from './program'
import { updateDay, useStore } from './store'
import { Bar } from './ui'
import type { Kind } from './types'

export function Today({ go, startWorkout, backup }: { go: (t: 'edzes' | 'etrend') => void; startWorkout: (k: Kind, slot: string) => void; backup: () => void }) {
  const { state } = useStore(), today = iso(new Date()), [date, setDate] = useState(today), [log, setLog] = useState<LogKind | null>(null)
  const d = state.days[date] ?? {}, t = targets(state, date), k = kindOn(state, date), eaten = eatenOn(date, d), done = state.workouts.find(w => w.slot === date && w.done)
  const training = !!k, water = d.water ?? 0
  const lastBody = Object.keys(state.days).filter(x => state.days[x].waist != null || state.days[x].hip != null).sort().pop()
  const bp = d.bp?.[d.bp.length - 1]
  const tile = (kind: LogKind, label: string, val: string | null, hint: string) => <button className="tile" onClick={() => setLog(kind)}><span>{label}</span><b className={val ? '' : 'none'}>{val ?? 'Rögzítés'}</b><small>{hint}</small></button>
  return <>
    <header className="top"><div className="datenav"><button aria-label="Előző nap" onClick={() => setDate(addDays(date, -1))}>‹</button><h1>{date === today ? 'Ma' : DAYS[dow(date)]}<small>{date === today ? `${DAYS[dow(date)]}, ` : ''}{shortDate(date)}</small></h1><button aria-label="Következő nap" onClick={() => setDate(addDays(date, 1))}>›</button></div>
      <p>{t.week < 1 ? `A program ${shortDate(state.settings!.start)} indul` : t.week > P.weeks ? `${t.week}. hét · ${t.phase.name}` : `${t.week}. hét a ${P.weeks}-ből · ${t.phase.name}`}{t.shift && (t.shift.kind === 'break' ? ' · beiktatott diet break' : ' · kihagyott hét')}</p>
      {t.week > 0 && t.week <= P.weeks && <div className="weeks" aria-hidden="true">{Array.from({ length: P.weeks }, (_, i) => <i key={i} className={i + 1 < t.week ? 'past' : i + 1 === t.week ? 'now' : ''} />)}</div>}
    </header>
    {diffDays(state.backupAt, today) >= 14 && <div className="note"><p>{diffDays(state.backupAt, today)} napja nem készült biztonsági mentés.</p><button className="txt" onClick={backup}>Mentés most</button></div>}
    {highBP(d) && <BPWarning />}
    <section className="card hero">
      {k ? <><p className="muted">{date === today ? 'Mai edzés' : 'Edzés'}</p><h2>{k} nap · teljes test</h2><p>{loadOf(t.week).name}: {loadOf(t.week).setsLabel} sorozat, RIR {loadOf(t.week).rirLabel} · 45–60 perc</p>
        {done ? <p className="ok">✓ Elvégezve</p> : highBP(d) ? <p>A magas vérnyomás miatt erre a napra nincs edzés. Pihenj.</p> : date === today ? <button className="big" onClick={() => startWorkout(k, date)}>{state.active ? 'Edzés folytatása' : 'Edzés indítása'}</button> : <button className="txt" onClick={() => go('edzes')}>Megnyitás az Edzés fülön</button>}</>
        : <><p className="muted">{date === today ? 'Ma' : 'Ezen a napon'}</p><h2>{t.week < 1 ? 'Még nem indult el a program' : t.shift?.kind === 'skip' ? 'Kihagyott hét' : 'Pihenőnap'}</h2><p>{t.week < 1 ? 'Addig szerezd be a hozzávalókat és a gumiszalagot, és egyeztess a háziorvosoddal.' : `Séta a héten: ${loadOf(t.week).cardio}.`}</p></>}
    </section>
    <div className="tiles">
      {tile('weight', 'Reggeli súly', d.weight != null ? fmt(d.weight, 1) + ' kg' : null, 'éhgyomorra')}
      {P.bp && tile('bp', 'Vérnyomás', bp ? `${bp.sys}/${bp.dia}` : null, bp ? `${d.bp!.length} mérés` : 'reggel és este')}
      {tile('steps', 'Lépések', d.steps != null ? fmt(d.steps) : null, `cél: ${range(t.steps)}`)}
      {tile('sleep', 'Alvás', d.sleep != null ? fmt(d.sleep, d.sleep % 1 ? 1 : 0) + ' óra' : null, 'cél: 7–8 óra')}
      {(!lastBody || diffDays(lastBody, date) >= 14 || lastBody === date) && tile('body', bodyTitle(), d.waist != null ? fmt(d.waist, 1) + ' cm' : d.hip != null ? fmt(d.hip, 1) + ' cm' : null, '2 hetente esedékes')}
      <div className="tile water"><button onClick={() => setLog('water')}><span>Folyadék</span><b>{fmt(water, water * 10 % 1 ? 2 : 1)} l</b><small>cél: {P.water[training ? 1 : 0]} l</small></button><button className="plus" onClick={() => updateDay(date, x => { x.water = Math.min(10, Math.round(((x.water ?? 0) + .25) * 100) / 100) })}>+2,5 dl</button></div>
    </div>
    <section className="card"><div className="head"><h2>Étkezések</h2><button className="txt" onClick={() => go('etrend')}>{P.who === 'feleseg' ? 'Közös főzés' : 'Teljes étrend'}</button></div>
      <Bar label="Kalória" value={eaten.kcal} max={t.mid} unit="kcal" />
      <div className="bars"><Bar label="Fehérje" value={eaten.p} max={t.p} unit="g" /><Bar label="Szénhidrát" value={eaten.c} max={t.c} unit="g" /><Bar label="Zsír" value={eaten.f} max={t.f} unit="g" /></div>
      {menuOn(date).map(m => <MealRow key={m.slot} meal={m} date={date} />)}
    </section>
    {date !== today && <button className="txt wide" onClick={() => setDate(today)}>Vissza a mai napra</button>}
    {log && <LogSheet kind={log} date={date > today ? today : date} onClose={() => setLog(null)} />}
    {dow(date) === 6 && date === today && <p className="muted pad">Vasárnap van: nézd meg a heti átlagsúlyodat a Haladás fülön ({shortDate(monday(date))} óta).</p>}
  </>
}
