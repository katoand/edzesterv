import type { Exercise, Meal } from './plan'
import { KITCHEN, P, type Program } from './program'
import type { Day, ExLog, Kind, SetLog, State, Variant, Workout } from './types'

// ---------- dátum ----------
const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12) }
export const addDays = (s: string, n: number) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d) }
export const diffDays = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 864e5)
export const dow = (s: string) => (parse(s).getDay() + 6) % 7 // 0 = hétfő
export const monday = (s: string) => addDays(s, -dow(s))
export const DAYS = ['Hétfő', 'Kedd', 'Szerda', 'Csütörtök', 'Péntek', 'Szombat', 'Vasárnap']
const MONTHS = ['jan.', 'febr.', 'márc.', 'ápr.', 'máj.', 'jún.', 'júl.', 'aug.', 'szept.', 'okt.', 'nov.', 'dec.']
export const shortDate = (s: string) => `${MONTHS[parse(s).getMonth()]} ${parse(s).getDate()}.`

// ---------- számok ----------
export const num = (s: string): number | null => {
  const t = s.replace(/[\s\u00a0]/g, '').replace(',', '.')
  return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : null
}
export const fmt = (n: number, dec = 0) => {
  const [a, b] = Math.abs(n).toFixed(dec).split('.')
  const neg = n < 0 && Number(n.toFixed(dec)) !== 0
  return (neg ? '−' : '') + a.replace(/\B(?=(\d{3})+$)/g, '\u00a0') + (b ? ',' + b : '')
}
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

// ---------- program ----------
export const phaseOf = (week: number, p = P) => p.phases.find(x => week <= x.to)!
export const loadOf = (week: number, p = P) => p.loads.find(l => week <= l.to) ?? p.loads[p.loads.length - 1]

type Prog = Pick<State, 'settings' | 'shifts' | 'adj'>
/** Hányadik programhétre esik a nap. 0 vagy negatív: még nem indult el. Eltolt héten az előző hét száma marad. */
export function weekOf(s: Prog, date: string) {
  const m = monday(date), raw = diffDays(s.settings!.start, m) / 7 + 1
  const shift = s.shifts.find(x => x.monday === m)
  if (raw < 1) return { week: 0, shift }
  return { week: Math.max(1, raw - s.shifts.filter(x => x.monday <= m).length), shift }
}
export function targets(s: Prog, date: string, p: Program = P) {
  const { week, shift } = weekOf(s, date)
  const ph = phaseOf(Math.max(1, week), p), isBreak = shift?.kind === 'break'
  const brk = isBreak || !!ph.rest
  const base: [number, number] = isBreak ? (week <= 11 ? [p.extraBreak[0], p.extraBreak[0]] : [p.extraBreak[1], p.extraBreak[1]]) : ph.kcal
  const adjK = brk || week > p.weeks || p !== P ? 0 : s.adj.kcal
  const kcal = base.map(k => Math.max(p.floor, k + adjK)) as [number, number]
  const mid = Math.round((kcal[0] + kcal[1]) / 2), d = mid - p.base.kcal
  // A fehérje állandó; többletnél a szénhidrát nő, csökkentésnél a szénhidrát és a zsír fele-fele arányban.
  const c = Math.round(p.base.c + (d > 0 ? d / 4 : d / 8)), f = Math.round(p.base.f + (d > 0 ? 0 : d / 18))
  const st = week <= 8 ? loadOf(Math.max(1, week), p).steps : ph.steps
  const steps = st.map(x => x + s.adj.steps) as [number, number]
  return { week, shift, phase: ph, isBreak: brk, kcal, mid, p: p.base.p, c, f, steps }
}
export const range = (r: [number, number]) => r[0] === r[1] ? fmt(r[0]) : `${fmt(r[0])}–${fmt(r[1])}`

export function kindOn(s: Prog, date: string): Kind | null {
  const { week, shift } = weekOf(s, date), i = [0, 2, 4].indexOf(dow(date))
  if (week < 1 || i < 0 || shift?.kind === 'skip') return null
  return (week + i) % 2 === 1 ? 'A' : 'B'
}
export const setsFor = (week: number, e: Exercise) => e.fixed2 ? 2 : loadOf(week).sets
export const exById = (id: string) => P.exercises[id[0] as Kind].find(e => e.id === id)!
export function defaultVariant(week: number, e: Exercise, equip: 'szalag' | 'sulyzo'): Variant {
  if (week <= 4) return 'early'
  return equip === 'szalag' && /kézisúlyz|goblet/i.test(e.late) ? 'early' : 'late'
}
/** A tervezett súly a hét végén, a saját induló/célsúlyra arányosítva. */
export function plannedWeight(s: Prog, date: string) {
  const set = s.settings!, { week, shift } = weekOf(s, date)
  if (week < 1) return set.startW
  const ph = phaseOf(week)
  const frac = ph.to === Infinity ? 1 : shift ? (week - ph.from + 1) / (ph.to - ph.from + 1) : (week - ph.from + dow(date) / 7) / (ph.to - ph.from + 1)
  return set.startW - (ph.f0 + (ph.f1 - ph.f0) * frac) * (set.startW - set.goalW)
}

// ---------- edzés ----------
export const BANDS = ['Testsúly', 'Könnyű szalag', 'Közepes szalag', 'Erős szalag', 'Extra erős szalag']
export const loadLabel = (x: SetLog) => x.band < 0 ? `${fmt(x.kg, x.kg % 1 ? 1 : 0)} kg` : BANDS[x.band]
export function lastLog(ws: Workout[], id: string, variant: Variant): { date: string; log: ExLog } | null {
  const w = [...ws].filter(w => w.ex[id]?.variant === variant && w.ex[id].sets.length).sort((a, b) => b.start - a.start)[0]
  return w ? { date: w.date, log: w.ex[id] } : null
}
export interface Advice { text: string; reps: number; band: number; kg: number; up: boolean }
/** Dupla progresszió. */
export function advise(e: Exercise, planned: number, last: ExLog | null, minRir = 2): Advice {
  if (!last) return { text: `Válassz olyan ellenállást, amellyel a ${e.lo} ismétlés tisztán, tartalékkal megy.`, reps: e.lo, band: 0, kg: 0, up: false }
  const s = last.sets, r = s[s.length - 1], min = Math.min(...s.map(x => x.reps)), same = { band: r.band, kg: r.kg }
  if (s.some(x => x.rir < 1)) return { ...same, reps: Math.max(e.lo, min - 1), up: false, text: 'Legutóbb bukásig vagy annak közelébe mentél. Most hagyj több tartalékot, szükség esetén csökkents az ellenálláson.' }
  if (s.length >= planned && s.every(x => x.reps >= e.hi && x.rir >= minRir)) {
    if (r.band === 4) return { ...same, reps: e.hi, up: false, text: 'Elérted a legerősebb szalagot: lassíts a leengedésen, vagy válts kézisúlyzóra.' }
    const up = r.band < 0 ? { band: -1, kg: r.kg + 1 } : { band: r.band + 1, kg: 0 }
    return { ...up, reps: e.lo, up: true, text: `Megvolt a felső határ! Lépj a következő fokozatra (pl. ${loadLabel({ ...up, reps: 0, rir: 0 })}), és kezdd újra ${e.lo} ismétléssel.` }
  }
  if (s.some(x => x.rir < minRir)) return { ...same, reps: Math.max(e.lo, min), up: false, text: 'Maradj ugyanennél az ellenállásnál és ismétlésszámnál, amíg RIR ' + minRir + ' tartalékkal megy.' }
  const reps = Math.max(e.lo, Math.min(e.hi, min + 1))
  return { ...same, reps, up: false, text: `Ugyanazzal az ellenállással cél: ${reps} ismétlés sorozatonként.` }
}
export const highBP = (d?: Day) => !!d?.bp?.some(b => b.sys >= 180 || b.dia >= 120)

// ---------- étrend ----------
export const SWAPS: { items: [number, string][] }[] = [
  { items: [[160, 'csirkemell'], [160, 'pulykamell'], [200, 'tőkehal/tilápia'], [130, 'sovány sertéskaraj'], [125, 'natúr tonhal'], [160, 'sovány darált marhahús (5%)']] },
  { items: [[150, 'zsírszegény túró'], [200, 'natúr Skyr'], [180, 'cottage cheese'], [30, 'tejsavófehérje vízzel']] },
  { items: [[80, 'basmati rizs (nyers)'], [80, 'bulgur (nyers)'], [80, 'kuszkusz (nyers)'], [80, 'tk. tészta (nyers)'], [350, 'burgonya'], [300, 'édesburgonya'], [100, 'tk. kenyér']] },
  { items: [[15, 'sótlan mandula'], [15, 'sótlan dió'], [18, 'sótlan tökmag'], [10, 'olívaolaj']] },
  { items: [[150, 'alma'], [150, 'körte'], [160, 'bogyós gyümölcs'], [200, 'narancs']] },
]
const MATCH: [RegExp, number, number][] = [
  [/csirkemellsonka/i, -1, 0], [/csirkemell/i, 0, 0], [/pulykamell/i, 0, 1], [/tőkehal|tilápia/i, 0, 2], [/karaj/i, 0, 3], [/tonhal/i, 0, 4], [/marha/i, 0, 5],
  [/túró/i, 1, 0], [/skyr/i, 1, 1], [/cottage/i, 1, 2],
  [/basmati/i, 2, 0], [/bulgur/i, 2, 1], [/tészta/i, 2, 3], [/édesburgonya/i, 2, 5], [/burgonya/i, 2, 4], [/kenyér/i, 2, 6],
  [/mandula/i, 3, 0], [/dió/i, 3, 1], [/tökmag/i, 3, 2], [/olívaolaj/i, 3, 3],
  [/alma/i, 4, 0], [/bogyós/i, 4, 2],
]
export interface Swap { key: string; at: number; len: number; group: number; item: number; grams: number }
export function findSwaps(desc: string): Swap[] {
  const out: Swap[] = []
  for (const m of desc.matchAll(/1 alma \(150 g\)|(\d+) g ([^,+(\d]+)(\(nyers\)|\(5%\))?/g)) {
    const text = m[0].trimEnd(), hit = MATCH.find(x => x[0].test(text))
    if (!hit || hit[1] < 0) continue
    out.push({ key: String(m.index), at: m.index!, len: text.length, group: hit[1], item: hit[2], grams: m[1] ? Number(m[1]) : 150 })
  }
  return out
}
export function swapLabel(sw: Swap, alt: number) {
  const g = SWAPS[sw.group].items, raw = sw.grams / g[sw.item][0] * g[alt][0]
  return `${raw >= 40 ? Math.round(raw / 5) * 5 : Math.round(raw)} g ${g[alt][1]}`
}
export function mealParts(desc: string, chosen: Record<string, number> = {}) {
  const out: { text: string; swap?: Swap; swapped?: boolean }[] = []; let i = 0
  for (const sw of findSwaps(desc)) {
    if (sw.at > i) out.push({ text: desc.slice(i, sw.at) })
    const alt = chosen[sw.key]
    out.push({ text: alt === undefined ? desc.slice(sw.at, sw.at + sw.len) : swapLabel(sw, alt), swap: sw, swapped: alt !== undefined })
    i = sw.at + sw.len
  }
  if (i < desc.length) out.push({ text: desc.slice(i) })
  return out
}
export const sumMacros = (xs: { kcal: number; p: number; c: number; f: number }[]) =>
  xs.reduce((a, x) => ({ kcal: a.kcal + x.kcal, p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }), { kcal: 0, p: 0, c: 0, f: 0 })
export const menuOn = (date: string): Meal[] => P.menu[dow(date)]
/** Az előző napról maradt ebéd az előző nap cseréit is örökli. */
export const isLeftover = (day: number, slot: number) => slot === 1 && [1, 3, 5].includes(day)
export function swapsOn(days: Record<string, Day>, date: string, meal: Meal): Record<string, number> {
  if (!isLeftover(dow(date), SLOTS.indexOf(meal.slot))) return days[date]?.swaps?.[meal.slot] ?? {}
  const prev = addDays(date, -1), from = menuOn(prev)[1], chosen = days[prev]?.swaps?.[from.slot] ?? {}, out: Record<string, number> = {}
  const mine = findSwaps(meal.desc)
  for (const s of findSwaps(from.desc)) if (chosen[s.key] !== undefined) { const m = mine.find(x => x.group === s.group && x.item === s.item); if (m) out[m.key] = chosen[s.key] }
  return { ...out, ...days[date]?.swaps?.[meal.slot] }
}
export const SLOTS = ['Reggeli', 'Ebéd', 'Uzsonna', 'Vacsora']
export interface CookRow { name: string; h: string; w: string; sum: string; swapped: boolean; /** a hozzávaló eredeti neve */ orig: string }
/** Közös főzés: az ezen a telefonon kiválasztott cserék mindkét adagra érvényesek. */
export function cookRows(days: Record<string, Day>, date: string, slot: number): CookRow[] {
  const day = dow(date), meal = menuOn(date)[slot], chosen = swapsOn(days, date, meal), mine = findSwaps(meal.desc), times = meal.double ? 2 : 1
  const r = (n: number) => n >= 40 ? Math.round(n / 5) * 5 : Math.round(n)
  return KITCHEN[day][slot].map(x => {
    const hit = MATCH.find(m => m[0].test(x.name)), sw = x.unit === 'g' && hit && hit[1] >= 0 ? mine.find(m => m.group === hit[1] && m.item === hit[2] && chosen[m.key] !== undefined) : undefined
    let { name, h, w } = x
    if (sw) { const g = SWAPS[sw.group].items, to = g[chosen[sw.key]], k = to[0] / g[sw.item][0]; name = to[1]; h = r(h * k); w = r(w * k) }
    const u = (n: number) => `${fmt(n)} ${x.unit}`
    return { name, h: u(h), w: u(w), sum: u((h + w) * times), swapped: !!sw, orig: x.name }
  })
}
export const eatenOn = (date: string, d?: Day) => sumMacros([...menuOn(date).filter(m => d?.eaten?.[m.slot]), ...(d?.extra ?? [])])

// ---------- haladás ----------
export interface WeekAvg { monday: string; avg: number | null; n: number }
export function weekAvg(days: Record<string, Day>, mon: string): WeekAvg {
  const v = Array.from({ length: 7 }, (_, i) => days[addDays(mon, i)]?.weight).filter((x): x is number => x != null)
  return { monday: mon, n: v.length, avg: v.length >= 4 ? v.reduce((a, b) => a + b, 0) / v.length : null }
}
/** 7 napos gördülő átlag azokra a napokra, ahol van mérés (legalább 4 adatból). */
export function rolling(days: Record<string, Day>) {
  return Object.keys(days).filter(k => days[k].weight != null).sort().flatMap(k => {
    const v = Array.from({ length: 7 }, (_, i) => days[addDays(k, -i)]?.weight).filter((x): x is number => x != null)
    return v.length >= 4 ? [{ date: k, y: v.reduce((a, b) => a + b, 0) / v.length }] : []
  })
}
export type Plateau = { kind: 'none' } | { kind: 'hidden' | 'measure' | 'water' | 'real'; weeks: number; waist: number | null }
export function plateau(s: Pick<State, 'settings' | 'shifts' | 'adj' | 'days'>, today: string): Plateau {
  // Csak lezárt heteket vizsgálunk: vasárnap már az aktuális is annak számít.
  const end = dow(today) === 6 ? monday(today) : addDays(monday(today), -7)
  const wk = [0, 1, 2, 3].map(i => addDays(end, -7 * i)), avg = wk.map(m => weekAvg(s.days, m).avg)
  if (avg[0] == null) return { kind: 'none' }
  const w4 = weekAvg(s.days, addDays(end, -28)).avg
  // Nőknél a ciklus elfedheti a fogyást: ha 4 héthez képest csökkent, nincs megtorpanás.
  if (P.who === 'feleseg' && w4 != null && avg[0] < w4 - 0.5) return { kind: 'none' }
  let weeks = 0
  for (let n = 1; n <= 3; n++) {
    const t = targets(s, wk[n - 1])
    if (t.week < 1 || t.week > P.weeks || t.isBreak || t.shift) break
    if (s.adj.date && wk[n] < monday(s.adj.date)) break // korrekció után újrakezdjük a számlálást
    const a = avg[n]
    if (a == null) break
    if (avg[0] > a - 0.2) weeks = n // 0,2 kg alatti változás mérési zaj
  }
  if (weeks < (P.who === 'feleseg' ? 3 : 2)) return { kind: 'none' }
  const last = addDays(end, 6), from = addDays(last, -7 * weeks - 6)
  const change = (f: 'waist' | 'hip' | 'thigh') => {
    const ws = Object.keys(s.days).filter(k => s.days[k][f] != null && k >= from && k <= today).sort(), a = ws[0], b = ws[ws.length - 1]
    return ws.length >= 2 && diffDays(a, b) >= 10 ? s.days[b][f]! - s.days[a][f]! : null
  }
  const ch = (P.body === 'hip' ? ['waist', 'hip', 'thigh'] as const : ['waist'] as const).map(change).filter((x): x is number => x != null)
  const waist = ch.length ? Math.min(...ch) : null
  if (waist != null && waist <= -1) return { kind: 'water', weeks, waist }
  if (weeks === 3) return { kind: waist == null ? 'measure' : 'real', weeks, waist }
  return { kind: 'hidden', weeks, waist }
}

// ---------- naptár ----------
export function buildICS(s: Prog, from: string, time: string) {
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Edzesterv//HU', 'CALSCALE:GREGORIAN']
  const dt = (d: string, t: string) => d.replace(/-/g, '') + 'T' + t.replace(':', '') + '00'
  const ev = (id: string, d: string, t: string, dur: string, title: string, extra: string[] = []) =>
    L.push('BEGIN:VEVENT', `UID:${id}@edzesterv`, `DTSTAMP:${stamp}`, `DTSTART:${dt(d, t)}`, `DURATION:${dur}`, `SUMMARY:${title}`, ...extra, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT')
  const first = from > s.settings!.start ? from : s.settings!.start
  let last = first
  for (let d = first; weekOf(s, d).week <= P.weeks; d = addDays(d, 1)) {
    last = d
    const k = kindOn(s, d); if (k) ev('edzes-' + d, d, time, 'PT1H', `Edzés: ${k} nap`)
  }
  const until = `UNTIL=${last.replace(/-/g, '')}T235959`
  ev('suly', first, '07:00', 'PT10M', P.bp ? 'Reggeli súly- és vérnyomásmérés' : 'Reggeli súlymérés', [`RRULE:FREQ=DAILY;${until}`])
  if (P.bp) ev('vernyomas', first, '20:30', 'PT10M', 'Esti vérnyomásmérés', [`RRULE:FREQ=DAILY;${until}`])
  const back = diffDays(s.settings!.start, first) % 14, w = addDays(first, back ? 14 - back : 0)
  if (w <= last) ev('derek', w, '07:05', 'PT10M', P.body === 'hip' ? 'Derék-, csípő- és combbőség mérése' : 'Derék- és mellbőség mérése', [`RRULE:FREQ=WEEKLY;INTERVAL=2;${until}`])
  L.push('END:VCALENDAR')
  return L.join('\r\n') + '\r\n'
}

// ---------- mentés ----------
export const empty = (): State => ({ v: 1, settings: null, days: {}, workouts: [], active: null, favs: [], shop: {}, labs: {}, shifts: [], adj: { kcal: 0, steps: 0, date: null }, docCode: '', backupAt: iso(new Date()) })
/** Régebbi mentésekben még nincs benne, kié a telefon: az mind a férjé. */
export const migrate = (o: State): State => ({ ...empty(), ...o, settings: o.settings && { ...o.settings, who: o.settings.who ?? 'ferj' } })
export function readBackup(text: string): State {
  const o = JSON.parse(text), obj = (x: unknown) => !!x && typeof x === 'object' && !Array.isArray(x)
  const ok = obj(o) && o.v === 1 && obj(o.settings) && /^\d{4}-\d\d-\d\d$/.test(o.settings.start) && [o.settings.startW, o.settings.goalW].every(Number.isFinite)
    && obj(o.days) && Object.entries(o.days).every(([k, d]) => /^\d{4}-\d\d-\d\d$/.test(k) && obj(d)) && Array.isArray(o.workouts) && o.workouts.every((w: Workout) => obj(w) && obj(w.ex))
    && Array.isArray(o.shifts) && Array.isArray(o.favs) && obj(o.adj) && obj(o.shop) && obj(o.labs)
  if (!ok) throw new Error('Ez a fájl nem ennek az appnak a mentése.')
  return migrate(o)
}
