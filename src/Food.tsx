import { useState } from 'react'
import { SHOPPING, type Meal } from './plan'
import { addDays, DAYS, dow, eatenOn, fmt, iso, mealParts, menuOn, monday, num, range, shortDate, sumMacros, SWAPS, swapLabel, targets, uid, type Swap } from './logic'
import { update, updateDay, useStore } from './store'
import { Bar, check, Check, Field, Seg, Sheet } from './ui'

export function MealRow({ meal, date }: { meal: Meal; date: string }) {
  const { state } = useStore(), d = state.days[date], [open, setOpen] = useState(false), sw = d?.swaps?.[meal.slot] ?? {}, swapped = Object.keys(sw).length > 0
  return <div className="meal">
    <input type="checkbox" aria-label={`${meal.slot}: ${meal.name}, megettem`} checked={!!d?.eaten?.[meal.slot]} onChange={e => { const v = e.target.checked; updateDay(date, x => { (x.eaten ??= {})[meal.slot] = v }) }} />
    <button onClick={() => setOpen(true)}><small>{meal.slot}{meal.double && <em>2 adagot készíts</em>}</small><b>{meal.name}</b><small>{swapped && 'kb. '}{fmt(meal.kcal)} kcal · {fmt(meal.p)} g fehérje{swapped && ' · cserélve'}</small></button>
    {open && <MealSheet meal={meal} date={date} onClose={() => setOpen(false)} />}
  </div>
}
function MealSheet({ meal, date, onClose }: { meal: Meal; date: string; onClose: () => void }) {
  const { state } = useStore(), sw = state.days[date]?.swaps?.[meal.slot] ?? {}, [pick, setPick] = useState<Swap | null>(null), kb = Object.keys(sw).length ? 'kb. ' : ''
  const choose = (s: Swap, i: number) => { updateDay(date, x => { const m = ((x.swaps ??= {})[meal.slot] ??= {}); if (i === s.item) delete m[s.key]; else m[s.key] = i }); setPick(null) }
  return <Sheet title={meal.name} onClose={onClose}>
    {meal.double && <p className="tag">2 adagot készíts: a másik a holnapi ebéd.</p>}
    <p className="recipe">{mealParts(meal.desc, sw).map((p, i) => p.swap ? <button key={i} aria-expanded={pick?.key === p.swap.key} className={p.swapped ? 'on' : ''} onClick={() => setPick(pick?.key === p.swap!.key ? null : p.swap!)}>{p.text}</button> : <span key={i}>{p.text}</span>)}</p>
    {pick ? <div className="pick"><p>Mire cseréled?</p>{SWAPS[pick.group].items.map((_, i) => { const cur = (sw[pick.key] ?? pick.item) === i; return <button key={i} aria-pressed={cur} onClick={() => choose(pick, i)}>{i === pick.item ? `${swapLabel(pick, i)} (eredeti)` : swapLabel(pick, i)}</button> })}</div> : <p className="muted">Az aláhúzott hozzávalók koppintással cserélhetők.</p>}
    {/tonhal|bab|káposzta/i.test(meal.desc) && !/zöldbab/i.test(meal.desc) && <p className="muted">A konzerv babot, tonhalat és savanyú káposztát öblítsd át hideg vízben.</p>}
    <dl className="macros"><div><dt>Kalória</dt><dd>{kb}{fmt(meal.kcal)} kcal</dd></div><div><dt>Fehérje</dt><dd>{kb}{fmt(meal.p, 1)} g</dd></div><div><dt>Szénhidrát</dt><dd>{kb}{fmt(meal.c, 1)} g</dd></div><div><dt>Zsír</dt><dd>{kb}{fmt(meal.f, 1)} g</dd></div></dl>
  </Sheet>
}
export function Food() {
  const { state } = useStore(), today = iso(new Date()), [view, setView] = useState<'menu' | 'shop'>('menu'), [date, setDate] = useState(today), [add, setAdd] = useState(false)
  const mon = monday(date), t = targets(state, date), d = state.days[date], plan = sumMacros(menuOn(date)), eaten = eatenOn(date, d), diff = t.mid - plan.kcal
  return <><header className="top"><h1>Étrend</h1></header>
    <Seg label="Nézet" value={view} onChange={setView} options={[['menu', 'Heti menü'], ['shop', 'Bevásárlólista']]} />
    {view === 'shop' ? <Shop mon={monday(today)} /> : <>
      <div className="weeknav"><button aria-label="Előző hét" onClick={() => setDate(addDays(date, -7))}>‹</button>{DAYS.map((n, i) => { const x = addDays(mon, i); return <button key={n} aria-label={`${n}, ${shortDate(x)}`} aria-pressed={x === date} className={x === today ? 'today' : ''} onClick={() => setDate(x)}><small>{['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V'][i]}</small>{Number(x.slice(8))}</button> })}<button aria-label="Következő hét" onClick={() => setDate(addDays(date, 7))}>›</button></div>
      <section className="card"><div className="head"><h2>{DAYS[dow(date)]}</h2><span className="muted">{shortDate(date)}</span></div>
        {menuOn(date).map(m => <MealRow key={m.slot} meal={m} date={date} />)}
        {d?.extra?.map(x => <div className="meal" key={x.id}><div><small>Saját étel</small><b>{x.name}</b><small>{fmt(x.kcal)} kcal · {fmt(x.p)} g fehérje</small></div><button className="txt" onClick={() => updateDay(date, y => { y.extra = y.extra!.filter(z => z.id !== x.id) })}>Törlés</button></div>)}
        <button className="big soft" onClick={() => setAdd(true)}>Saját étel hozzáadása</button>
      </section>
      <section className="card"><h2>Napi keret: {range(t.kcal)} kcal</h2>
        <p>{t.p} g fehérje · {t.c} g szénhidrát · {t.f} g zsír</p>
        <p className="muted">A mai minta {fmt(plan.kcal)} kcal. {Math.abs(diff) <= 50 ? 'Ez megfelel a keretnek.' : diff > 0 ? `Adj hozzá kb. ${fmt(diff)} kcal-t, elsősorban szénhidrátból (pl. rizs, burgonya, teljes kiőrlésű kenyér, gyümölcs).` : `Vegyél el kb. ${fmt(-diff)} kcal-t a szénhidrátból vagy a zsírból (pl. kisebb köret, kevesebb olaj vagy mag).`} A 165 g fehérje ne változzon.</p>
        <Bar label="Eddig megettem" value={eaten.kcal} max={t.mid} unit="kcal" />
        <p className="muted">Rost 30–35 g, só legfeljebb 5 g naponta.</p></section></>}
    {add && <AddFood date={date} onClose={() => setAdd(false)} />}
  </>
}
function AddFood({ date, onClose }: { date: string; onClose: () => void }) {
  const { state } = useStore(), [v, setV] = useState({ name: '', kcal: '', p: '', c: '', f: '' }), [fav, setFav] = useState(false), [err, setErr] = useState('')
  const save = () => {
    const e = !v.name.trim() ? 'Írd be az étel nevét.' : check('Kalória', v.kcal, 0, 5000) ?? check('Fehérje', v.p, 0, 500, true) ?? check('Szénhidrát', v.c, 0, 800, true) ?? check('Zsír', v.f, 0, 500, true)
    if (e) return setErr(e)
    const x = { id: uid(), name: v.name.trim(), kcal: num(v.kcal)!, p: num(v.p) ?? 0, c: num(v.c) ?? 0, f: num(v.f) ?? 0 }
    update(s => { ((s.days[date] ??= {}).extra ??= []).push(x); if (fav) s.favs.push({ ...x, id: uid() }) }); onClose()
  }
  const f = (k: keyof typeof v, label: string, unit: string) => <Field label={label} unit={unit} value={v[k]} onChange={x => setV({ ...v, [k]: x })} />
  return <Sheet title="Saját étel" onClose={onClose}>
    {!!state.favs.length && <><h3>Kedvencek</h3><ul className="rows">{state.favs.map(x => <li key={x.id}><span><b>{x.name}</b><small>{fmt(x.kcal)} kcal</small></span><span><button className="txt" onClick={() => update(s => { s.favs = s.favs.filter(y => y.id !== x.id) })}>Törlés</button><button className="txt" onClick={() => { updateDay(date, d => { (d.extra ??= []).push({ ...x, id: uid() }) }); onClose() }}>Hozzáadás</button></span></li>)}</ul><h3>Új étel</h3></>}
    <form onSubmit={e => { e.preventDefault(); save() }}>
      <label className="field"><span>Név</span><span className="inp wide"><input value={v.name} maxLength={60} onChange={e => setV({ ...v, name: e.target.value })} /></span></label>
      {f('kcal', 'Kalória', 'kcal')}{f('p', 'Fehérje', 'g')}{f('c', 'Szénhidrát', 'g')}{f('f', 'Zsír', 'g')}
      <Check on={fav} onChange={setFav}>Mentés a kedvencek közé</Check>
      {err && <p className="err" role="alert">{err}</p>}<button className="big">Hozzáadás</button></form>
  </Sheet>
}
function Shop({ mon }: { mon: string }) {
  const { state } = useStore(), on = new Set(state.shop[mon] ?? []), total = SHOPPING.reduce((a, c) => a + c.items.length, 0)
  return <><p className="muted pad">1 főre, a teljes hétre (hétfő: {shortDate(mon)}). Hétfőnként magától újraindul. Kész: {on.size}/{total}</p>
    {SHOPPING.map(c => <section className="card" key={c.cat}><h2>{c.cat}</h2>{c.items.map(i => <Check key={i} on={on.has(i)} onChange={b => update(s => { const x = new Set(s.shop[mon] ?? []); b ? x.add(i) : x.delete(i); s.shop = { [mon]: [...x] } })}>{i[0].toUpperCase() + i.slice(1)}</Check>)}</section>)}
    <button className="big soft" disabled={!on.size} onClick={() => update(s => { s.shop = {} })}>Pipák törlése</button></>
}
