import { useEffect, useRef, useState, type ReactNode } from 'react'
import { LABS, REGEN, RULES } from './plan'
import { addDays, buildICS, empty, fmt, iso, monday, num, readBackup, shortDate, targets } from './logic'
import { replace, update, useStore } from './store'
import { Check, check, Confirm, Field, Seg, shareFile, Sheet, useNow } from './ui'
import type { Settings, State } from './types'

export async function doBackup(s: State) {
  const today = iso(new Date())
  await shareFile(`edzesterv-mentes-${today}.json`, 'application/json', JSON.stringify(s))
  update(x => { x.backupAt = today })
}
const mondays = (cur?: string) => { const m = monday(iso(new Date())), l = Array.from({ length: 13 }, (_, i) => addDays(m, (i - 4) * 7)); return cur && !l.includes(cur) ? [cur, ...l] : l }
export const StartSelect = ({ value, onChange }: { value: string; onChange: (s: string) => void }) => <label className="field"><span>Kezdőnap (hétfő)</span><select value={value} onChange={e => onChange(e.target.value)}>{mondays(value).map(m => <option key={m} value={m}>{m.slice(0, 4)}. {shortDate(m)}</option>)}</select></label>
type Panel = 'set' | 'shift' | 'labs' | 'know' | 'breath' | null
export function More() {
  const { state } = useStore(), [p, setP] = useState<Panel>(null), [msg, setMsg] = useState(''), [wipe, setWipe] = useState(false), [imp, setImp] = useState<State | null>(null), [ics, setIcs] = useState(false), file = useRef<HTMLInputElement>(null)
  const tryIt = (f: () => Promise<void>, ok: string) => f().then(() => setMsg(ok), e => { if (e.name !== 'AbortError') setMsg('Nem sikerült. Próbáld újra.') })
  const row = (t: string, sub: string, f: () => void) => <li><button onClick={f}><span><b>{t}</b><small>{sub}</small></span><i aria-hidden="true">›</i></button></li>
  return <><header className="top"><h1>Több</h1></header>{msg && <div className="note" role="status"><p>{msg}</p><button className="txt" onClick={() => setMsg('')}>Rendben</button></div>}
    <section className="card"><ul className="menu">{row('Légzésgyakorlat', '3 perc lefekvés előtt', () => setP('breath'))}{row('Tudástár', 'Alapszabályok, regeneráció, gyógyszerek', () => setP('know'))}{row('Vizsgálatok', `${Object.values(state.labs).filter(l => l.done).length}/${LABS.length} kész`, () => setP('labs'))}</ul></section>
    <section className="card"><ul className="menu">{row('Beállítások', 'Kezdőnap, célsúly, felszerelés, téma', () => setP('set'))}{row('Program eltolása', 'Kihagyott hét vagy extra diet break', () => setP('shift'))}{row('Emlékeztetők a naptárba', 'Edzések és mérések naptárfájlként', () => setIcs(true))}</ul></section>
    <section className="card"><ul className="menu">{row('Biztonsági mentés', `Legutóbb: ${shortDate(state.backupAt)}`, () => tryIt(() => doBackup(state), 'A mentés elkészült.'))}{row('Visszaállítás mentésből', 'JSON-fájl betöltése', () => file.current!.click())}{row('Minden adat törlése', 'Végleges', () => setWipe(true))}</ul></section>
    <p className="muted pad">Minden adatod csak ezen a telefonon van. Az app nem helyettesíti az orvost.</p>
    <input ref={file} type="file" accept=".json,application/json" hidden onChange={async e => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; try { setImp(readBackup(await f.text())) } catch { setMsg('Ez a fájl nem ennek az appnak a mentése.') } }} />
    {imp && <Confirm title="Visszaállítod a mentést?" text={`A mentésben ${Object.keys(imp.days).length} nap és ${imp.workouts.length} edzés van. A telefonon lévő jelenlegi adatokat felülírja.`} yes="Visszaállítás" onYes={() => { replace(imp); setMsg('A mentés visszaállt.') }} onClose={() => setImp(null)} />}
    {wipe && <Confirm danger title="Minden adatot törölsz?" text="A mérések, az edzésnapló és a beállítások is elvesznek. Előtte érdemes biztonsági mentést készíteni." yes="Végleges törlés" onYes={() => replace(empty())} onClose={() => setWipe(false)} />}
    {ics && <Ics onClose={() => setIcs(false)} done={f => { setIcs(false); void tryIt(f, 'A naptárfájl elkészült. Nyisd meg, és add hozzá az eseményeket.') }} />}
    {p === 'set' && <Sheet title="Beállítások" onClose={() => setP(null)}><SettingsForm onClose={() => setP(null)} /></Sheet>}
    {p === 'shift' && <Shifts onClose={() => setP(null)} />}{p === 'labs' && <Labs onClose={() => setP(null)} />}{p === 'breath' && <Breath onClose={() => setP(null)} />}
    {p === 'know' && <Sheet title="Tudástár" onClose={() => setP(null)}><Know /></Sheet>}</>
}
const List = ({ t, x }: { t: string; x: ReactNode[] }) => <><h3>{t}</h3><ul className="bul">{x.map((y, i) => <li key={i}>{y}</li>)}</ul></>
const Know = () => <><List t="Alapszabályok" x={RULES} /><List t="Regeneráció és gyógyszerek" x={REGEN.map(r => r.replace(' Ehhez legyen vezetett légzésanimáció.', ''))} />
  <List t="Progresszió" x={['RIR 2: a sorozat végén marad 2 tiszta ismétlés benned.', 'Hetente törekedj +1 ismétlésre.', 'Ha minden sorozatban megvan a felső határ, lépj egy fokozatot, és térj vissza a tartomány aljára.']} />
  <List t="Ülő munka mellett" x={['50–60 percenként állj fel 2–3 percre, sétálj egyet.', 'Végezz 10 vállkörzést és 10 laza guggolást.']} />
  <List t="Azonnal hagyd abba az edzést" x={['Szédülés, mellkasi nyomás vagy szorítás, szokatlan légszomj vagy erős fejfájás esetén.', 'Mellkasi nyomásnál, légszomjnál vagy nem múló panasznál hívd a 112-t.']} />
  <List t="Só nélkül ízesítve" x={['Fokhagyma, fűszerpaprika, bors, oregánó, bazsalikom, kömény, kapor, citromlé.']} />
  <List t="A számok mögött" x={['Alapanyagcsere induláskor: 2 020 kcal/nap (Mifflin–St Jeor).', 'Energiafelhasználás: ülő életmóddal 2 424, enyhén aktívan 2 778 kcal/nap.', 'Testtömegindex: 34,6 → 29,3 kg/m².']} /></>
function SettingsForm({ onClose }: { onClose: () => void }) {
  const { state } = useStore(), s = state.settings!, str = (n: number) => String(n).replace('.', ',')
  const [v, setV] = useState({ start: s.start, height: str(s.height), age: str(s.age), startW: str(s.startW), goalW: str(s.goalW), equip: s.equip, theme: s.theme }), [adjOff, setAdjOff] = useState(false), [err, setErr] = useState('')
  const save = () => {
    const e = checkBody(v) ?? check('Magasság', v.height, 120, 230) ?? check('Életkor', v.age, 18, 100); if (e) return setErr(e)
    update(x => { x.settings = { start: v.start, height: num(v.height)!, age: num(v.age)!, startW: num(v.startW)!, goalW: num(v.goalW)!, equip: v.equip, theme: v.theme }; if (adjOff) x.adj = { kcal: 0, steps: 0, date: null } }); onClose()
  }
  const bmi = (num(v.startW) ?? 0) / ((num(v.height) ?? 1) / 100) ** 2
  return <><StartSelect value={v.start} onChange={start => setV({ ...v, start })} />
    <Field label="Induló súly" unit="kg" value={v.startW} onChange={startW => setV({ ...v, startW })} /><Field label="Célsúly" unit="kg" value={v.goalW} onChange={goalW => setV({ ...v, goalW })} /><Field label="Magasság" unit="cm" value={v.height} onChange={height => setV({ ...v, height })} /><Field label="Életkor" unit="év" value={v.age} onChange={age => setV({ ...v, age })} />
    {bmi > 15 && bmi < 80 && <p className="muted">Induló testtömegindex: {fmt(bmi, 1)}. A kalóriakeret a terv szerinti, nem ezekből számolódik újra.</p>}
    <p className="lab">Felszerelés</p><Seg label="Felszerelés" value={v.equip} onChange={equip => setV({ ...v, equip })} options={[['szalag', 'Gumiszalag'], ['sulyzo', 'Szalag + kézisúlyzó']]} />
    <p className="lab">Téma</p><Seg label="Téma" value={v.theme} onChange={theme => setV({ ...v, theme })} options={[['auto', 'Rendszer'], ['light', 'Világos'], ['dark', 'Sötét']]} />
    {(state.adj.kcal !== 0 || state.adj.steps !== 0) && <Check on={adjOff} onChange={setAdjOff}>Plató-korrekció visszavonása ({[state.adj.kcal && fmt(state.adj.kcal) + ' kcal', state.adj.steps && '+' + fmt(state.adj.steps) + ' lépés'].filter(Boolean).join(', ')})</Check>}
    {err && <p className="err" role="alert">{err}</p>}<button className="big" onClick={save}>Mentés</button></>
}
const checkBody = (v: { startW: string; goalW: string }) => check('Induló súly', v.startW, 40, 250) ?? check('Célsúly', v.goalW, 40, 250) ?? (num(v.goalW)! >= num(v.startW)! ? 'A célsúly legyen kisebb az induló súlynál.' : null)
function Shifts({ onClose }: { onClose: () => void }) {
  const { state } = useStore(), now = monday(iso(new Date())), list = [-2, -1, 0, 1, 2, 3, 4].map(i => addDays(now, i * 7)).filter(m => m >= state.settings!.start && !state.shifts.some(s => s.monday === m)), [m, setM] = useState(list.includes(now) ? now : list[0] ?? ''), [k, setK] = useState<'skip' | 'break'>('skip')
  return <Sheet title="Program eltolása" onClose={onClose}><p>A kiválasztott hét után onnan folytatod a programot, ahol abbahagytad.</p>
    {list.length ? <><label className="field"><span>Melyik hét</span><select value={m} onChange={e => setM(e.target.value)}>{list.map(x => <option key={x} value={x}>{shortDate(x)} ({targets(state, x).week}. hét)</option>)}</select></label>
      <Seg label="Típus" value={k} onChange={setK} options={[['skip', 'Kihagyott hét'], ['break', 'Extra diet break']]} /><p className="muted">{k === 'skip' ? 'Ezen a héten nincs edzés (pl. betegség, utazás).' : 'Emelt, súlytartó kalóriakeret; az edzések maradnak.'}</p>
      <button className="big" onClick={() => { update(s => { s.shifts.push({ monday: m, kind: k }) }); onClose() }}>Eltolás egy héttel</button></> : <p className="muted">Az eltolás a program indulása után érhető el.</p>}
    {!!state.shifts.length && <ul className="rows">{state.shifts.map(s => <li key={s.monday}><span><b>{s.kind === 'skip' ? 'Kihagyott hét' : 'Extra diet break'}</b><small>{shortDate(s.monday)}</small></span><button className="txt" onClick={() => update(x => { x.shifts = x.shifts.filter(y => y.monday !== s.monday) })}>Visszavonás</button></li>)}</ul>}</Sheet>
}
function Labs({ onClose }: { onClose: () => void }) {
  const { state } = useStore()
  return <Sheet title="Vizsgálatok" onClose={onClose}><p className="muted">Egyeztesd a háziorvosoddal.</p>{LABS.map((l, i) => { const x = state.labs[i] ?? { done: false, date: '', note: '' }, set = (o: Partial<typeof x>) => update(s => { s.labs[i] = { ...(s.labs[i] ?? { done: false, date: '', note: '' }), ...o } })
    return <div className="lab-item" key={l}><Check on={x.done} onChange={done => set({ done, date: x.date || (done ? iso(new Date()) : '') })}>{l}</Check><div className="two"><input type="date" aria-label="Dátum" value={x.date} onChange={e => set({ date: e.target.value })} /><input placeholder="Jegyzet, eredmény" aria-label="Jegyzet" defaultValue={x.note} onBlur={e => set({ note: e.target.value })} /></div></div> })}</Sheet>
}
function Ics({ onClose, done }: { onClose: () => void; done: (f: () => Promise<void>) => void }) {
  const { state } = useStore(), [t, setT] = useState('18:00')
  return <Sheet title="Emlékeztetők a naptárba" onClose={onClose}><p>Az app önállóan nem tud értesítést küldeni, a naptárad viszont igen. A fájl a hátralévő edzéseket, a reggeli és esti méréseket és a 2 hetente esedékes derékmérést tartalmazza.</p>
    <label className="field"><span>Edzés időpontja</span><input type="time" value={t} onChange={e => setT(e.target.value || '18:00')} /></label><p className="muted">Ha később eltolod a programot, töröld a régi eseményeket, és készíts új fájlt.</p>
    <button className="big" onClick={() => done(() => shareFile('edzesterv.ics', 'text/calendar', buildICS(state, iso(new Date()), t)))}>Naptárfájl készítése</button></Sheet>
}
function Breath({ onClose }: { onClose: () => void }) {
  const [start, setStart] = useState<number | null>(null), now = useNow(start != null), e = start == null ? 0 : Math.max(0, (now - start) / 1000), over = e >= 180, c = e % 10, on = start != null && !over
  useEffect(() => { if (over) setStart(null) }, [over])
  return <Sheet title="Lassú légzés" onClose={onClose}><p>4 másodperc be az orrodon, 6 másodperc ki a szádon. 3 percig.</p>
    <div className="breathe"><div className={on ? (c < 4 ? 'in' : 'out') : ''} /><span>{on ? <><b>{c < 4 ? 'Be' : 'Ki'}</b>{Math.ceil(c < 4 ? 4 - c : 10 - c)}</> : <b>{e ? 'Kész' : 'Készen állsz?'}</b>}</span></div>
    <p className="muted center">{on ? `Hátravan: ${Math.floor((180 - e) / 60)}:${String(Math.floor((180 - e) % 60)).padStart(2, '0')}` : '\u00a0'}</p><button className="big" onClick={() => setStart(on ? null : Date.now())}>{on ? 'Leállítás' : 'Indítás'}</button></Sheet>
}
export function Onboarding() {
  const today = iso(new Date()), m = monday(today), [step, setStep] = useState(0), [ok, setOk] = useState(false), [err, setErr] = useState(''), [v, setV] = useState({ start: m === today ? m : addDays(m, 7), startW: '112', goalW: '95', waist: '', sys: '', dia: '', equip: 'szalag' as Settings['equip'] })
  const file = useRef<HTMLInputElement>(null)
  const save = () => {
    const e = checkBody(v) ?? check('Derékbőség', v.waist, 50, 220, true) ?? (v.sys || v.dia ? check('Felső vérnyomás', v.sys, 60, 260) ?? check('Alsó vérnyomás', v.dia, 30, 180) ?? (num(v.sys)! <= num(v.dia)! ? 'A felső vérnyomásérték legyen nagyobb az alsónál.' : null) : null); if (e) return setErr(e)
    update(s => { s.settings = { start: v.start, height: 180, age: 46, startW: num(v.startW)!, goalW: num(v.goalW)!, equip: v.equip, theme: 'auto' }; s.backupAt = today; const now = new Date(), d = (s.days[today] ??= {}); d.weight = num(v.startW)!; if (v.waist) d.waist = num(v.waist)!; if (v.sys) d.bp = [{ id: 'start', when: now.getHours() < 14 ? 'reggel' : 'este', time: now.toTimeString().slice(0, 5), sys: Math.round(num(v.sys)!), dia: Math.round(num(v.dia)!), pulse: null }] })
  }
  return <main className="onb">{step === 0 ? <><h1>112-ről 95 kilóra, 32 hét alatt</h1><p>Naponta megmutatja, mit eszel és mit edzel, és jelzi, hogy jó úton jársz-e.</p><section className="card"><h2>Mielőtt elkezded</h2><p>Az app nem helyettesíti az orvost. Magas vérnyomás mellett a program megkezdése előtt egyeztess a háziorvosoddal az edzésről, az étrendről és a gyógyszereidről.</p><Check on={ok} onChange={setOk}>Megértettem, egyeztetek a háziorvosommal</Check></section><button className="big" disabled={!ok} onClick={() => { setStep(1); scrollTo(0, 0) }}>Tovább</button><button className="txt wide" onClick={() => file.current!.click()}>Van már biztonsági mentésem</button></>
    : <><h1>Kiinduló adatok</h1><section className="card"><StartSelect value={v.start} onChange={start => setV({ ...v, start })} /><Field label="Mai súly" unit="kg" value={v.startW} onChange={startW => setV({ ...v, startW })} /><Field label="Célsúly" unit="kg" value={v.goalW} onChange={goalW => setV({ ...v, goalW })} /><Field label="Derékbőség" unit="cm" value={v.waist} onChange={waist => setV({ ...v, waist })} /><Field label="Vérnyomás, felső" unit="Hgmm" decimal={false} value={v.sys} onChange={sys => setV({ ...v, sys })} /><Field label="Vérnyomás, alsó" unit="Hgmm" decimal={false} value={v.dia} onChange={dia => setV({ ...v, dia })} /><p className="lab">Felszerelés</p><Seg label="Felszerelés" value={v.equip} onChange={equip => setV({ ...v, equip })} options={[['szalag', 'Gumiszalag'], ['sulyzo', 'Szalag + kézisúlyzó']]} /><p className="muted">A derékbőséget és a vérnyomást később is megadhatod.</p></section></>}
    {err && <p className="err" role="alert">{err}</p>}{step === 1 && <button className="big" onClick={save}>Kezdjük</button>}
    <input ref={file} type="file" accept=".json,application/json" hidden onChange={async e => { const f = e.target.files?.[0]; if (f) try { replace(readBackup(await f.text())) } catch { setErr('Ez a fájl nem ennek az appnak a mentése.') } }} /></main>
}
