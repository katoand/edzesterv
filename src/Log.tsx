import { useState } from 'react'
import { addDays, fmt, highBP, iso, num, shortDate, uid } from './logic'
import { updateDay, useStore } from './store'
import { check, Field, Seg, Sheet } from './ui'

export type LogKind = 'weight' | 'bp' | 'steps' | 'water' | 'sleep' | 'body'
const DEF = { weight: ['Testsúly', 'kg', 40, 250, 1], steps: ['Lépésszám', 'lépés', 0, 100000, 0], water: ['Folyadék', 'liter', 0, 10, 2], sleep: ['Alvás', 'óra', 0, 16, 1] } as const
const str = (n?: number) => n == null ? '' : String(n).replace('.', ',')

export const BPWarning = () => <div className="alert"><b>Nagyon magas érték</b><p>Pihenj 5 percet, és mérd újra. Ha továbbra is ilyen magas, még ma keress orvost. Mellkasi fájdalom, légszomj, zsibbadás, gyengeség, látás- vagy beszédzavar esetén azonnal hívd a 112-t.</p><a className="big danger" href="tel:112">112 hívása</a></div>

export function LogSheet({ kind, date: d0, onClose }: { kind: LogKind; date: string; onClose: () => void }) {
  const { state } = useStore(), today = iso(new Date())
  const [date, setDate] = useState(d0), d = state.days[date] ?? {}
  return <Sheet title={kind === 'bp' ? 'Vérnyomás és pulzus' : kind === 'body' ? 'Derék- és mellbőség' : DEF[kind][0]} onClose={onClose}>
    <div className="datenav"><button aria-label="Előző nap" onClick={() => setDate(addDays(date, -1))}>‹</button><span>{date === today ? 'Ma' : shortDate(date)}</span><button aria-label="Következő nap" disabled={date >= today} onClick={() => setDate(addDays(date, 1))}>›</button></div>
    {kind === 'bp' ? <BPForm key={date} date={date} /> : kind === 'body' ? <BodyForm key={date} date={date} waist={d.waist} chest={d.chest} onClose={onClose} /> : <One key={date} kind={kind} date={date} value={d[kind]} onClose={onClose} />}
  </Sheet>
}
function One({ kind, date, value, onClose }: { kind: keyof typeof DEF; date: string; value?: number; onClose: () => void }) {
  const [label, unit, lo, hi, dec] = DEF[kind], [v, setV] = useState(str(value)), [err, setErr] = useState('')
  const save = () => { const e = check(label, v, lo, hi); if (e) return setErr(e); updateDay(date, x => { x[kind] = Number(num(v)!.toFixed(dec)) }); onClose() }
  return <form onSubmit={e => { e.preventDefault(); save() }}>
    {kind === 'weight' && <p className="muted">Reggel, éhgyomorra mérd.</p>}
    <Field label={label} unit={unit} value={v} onChange={setV} decimal={dec > 0} />
    {err && <p className="err" role="alert">{err}</p>}
    <button className="big">Mentés</button>
    {value != null && <button type="button" className="txt wide" onClick={() => { updateDay(date, x => { delete x[kind] }); onClose() }}>Érték törlése</button>}
  </form>
}
function BodyForm({ date, waist, chest, onClose }: { date: string; waist?: number; chest?: number; onClose: () => void }) {
  const [w, setW] = useState(str(waist)), [c, setC] = useState(str(chest)), [err, setErr] = useState('')
  return <form onSubmit={e => { e.preventDefault(); const er = check('Derékbőség', w, 50, 220, true) ?? check('Mellbőség', c, 50, 220, true); if (er) return setErr(er)
    updateDay(date, x => { const a = num(w), b = num(c); if (a == null) delete x.waist; else x.waist = a; if (b == null) delete x.chest; else x.chest = b }); onClose() }}>
    <p className="muted">2 hetente, reggel, laza kilégzéskor mérd centivel.</p>
    <Field label="Derékbőség" unit="cm" value={w} onChange={setW} /><Field label="Mellbőség" unit="cm" value={c} onChange={setC} />
    {err && <p className="err" role="alert">{err}</p>}<button className="big">Mentés</button></form>
}
function BPForm({ date }: { date: string }) {
  const { state } = useStore(), day = state.days[date], now = new Date()
  const [when, setWhen] = useState<'reggel' | 'este'>(now.getHours() < 14 ? 'reggel' : 'este'), [s, setS] = useState(''), [d, setD] = useState(''), [p, setP] = useState(''), [err, setErr] = useState('')
  const save = () => {
    const e = check('Felső érték', s, 60, 260) ?? check('Alsó érték', d, 30, 180) ?? check('Pulzus', p, 30, 220, true) ?? (num(s)! <= num(d)! ? 'A felső értéknek nagyobbnak kell lennie az alsónál.' : null)
    if (e) return setErr(e)
    updateDay(date, x => { (x.bp ??= []).push({ id: uid(), when, time: now.toTimeString().slice(0, 5), sys: Math.round(num(s)!), dia: Math.round(num(d)!), pulse: num(p) == null ? null : Math.round(num(p)!) }) })
    setS(''); setD(''); setP(''); setErr('')
  }
  return <form onSubmit={e => { e.preventDefault(); save() }}>
    {highBP(day) && <BPWarning />}
    <p className="muted">5 perc nyugodt ülés után mérd.</p>
    <Seg label="Napszak" value={when} onChange={setWhen} options={[['reggel', 'Reggel'], ['este', 'Este']]} />
    <Field label="Felső (systolés)" unit="Hgmm" value={s} onChange={setS} decimal={false} /><Field label="Alsó (diasztolés)" unit="Hgmm" value={d} onChange={setD} decimal={false} /><Field label="Pulzus (nem kötelező)" unit="/perc" value={p} onChange={setP} decimal={false} />
    {err && <p className="err" role="alert">{err}</p>}<button className="big">Mérés mentése</button>
    {!!day?.bp?.length && <ul className="rows">{day.bp.map(b => <li key={b.id}><span>{b.when} <b>{b.sys}/{b.dia}</b>{b.pulse ? ` · pulzus ${fmt(b.pulse)}` : ''}</span><button type="button" className="txt" onClick={() => updateDay(date, x => { x.bp = x.bp!.filter(y => y.id !== b.id) })}>Törlés</button></li>)}</ul>}
  </form>
}
