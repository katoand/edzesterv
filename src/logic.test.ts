import { describe, expect, it } from 'vitest'
import { EXERCISES, MENU } from './plan'
import { PROGRAMS, setWho } from './program'
import { addDays, advise, buildICS, cookRows, defaultVariant, empty, exById, findSwaps, fmt, highBP, kindOn, mealParts, num, plannedWeight, plateau, readBackup, swapsOn, setsFor, sumMacros, targets, weekOf } from './logic'
import type { State } from './types'

const START = '2027-01-04'
const st = (o: Partial<State> = {}): State => ({ ...empty(), settings: { who: 'ferj', start: START, height: 180, age: 46, startW: 112, goalW: 95, equip: 'sulyzo', theme: 'auto' }, ...o })
const wk = (n: number, d = 0) => addDays(START, (n - 1) * 7 + d)

describe('terv', () => {
  it('napi összegek', () => expect(MENU.map(d => sumMacros(d).kcal)).toEqual([2102, 2119, 2112, 2114, 2075, 2076, 2132]))
  it('A/B beosztás', () => {
    const w = (n: number) => [0, 1, 2, 3, 4, 5, 6].map(d => kindOn(st(), wk(n, d)) ?? '-').join('')
    expect([1, 2, 5, 9].map(w)).toEqual(['A-B-A--', 'B-A-B--', 'A-B-A--', 'A-B-A--'])
    expect(kindOn(st(), wk(0))).toBe(null)
  })
  it('sorozat és változat', () => {
    expect([1, 2, 5, 9].map(n => setsFor(n, EXERCISES.A[0]))).toEqual([2, 2, 3, 3])
    expect(setsFor(9, exById('A6'))).toBe(2); expect(setsFor(9, exById('B6'))).toBe(2)
    expect([1, 2, 5, 9].map(n => defaultVariant(n, EXERCISES.A[0], 'sulyzo'))).toEqual(['early', 'early', 'late', 'late'])
    expect(defaultVariant(9, EXERCISES.A[0], 'szalag')).toBe('early')
  })
  it('kalóriakeret', () => {
    expect([10, 11, 12, 22, 23, 33].map(n => targets(st(), wk(n)).kcal)).toEqual([[2100, 2100], [2600, 2600], [2000, 2000], [2500, 2500], [1950, 2000], [2500, 2600]])
    expect(targets(st({ adj: { kcal: -400, steps: 0, date: null } }), wk(12)).kcal[0]).toBe(1850)
    expect(targets(st(), wk(11))).toMatchObject({ p: 165, c: 339, f: 65 })
  })
  it('tervezett súly', () => {
    expect([1, 11, 22, 33].map(n => plannedWeight(st(), wk(n)))).toEqual([112, 106, 100.5, 95])
  })
  it('eltolás', () => {
    const s = st({ shifts: [{ monday: wk(5), kind: 'skip' }] })
    expect([4, 5, 6].map(n => weekOf(s, wk(n)).week)).toEqual([4, 4, 5])
    expect(kindOn(s, wk(5))).toBe(null); expect(kindOn(s, wk(6))).toBe('A')
  })
})
describe('progresszió', () => {
  const e = EXERCISES.A[0], set = (reps: number, rir = 2, band = -1, kg = 10) => ({ reps, rir, band, kg }), log = (...sets: ReturnType<typeof set>[]) => ({ variant: 'late' as const, sets })
  it('esetek', () => {
    expect(advise(e, 3, log(set(12), set(12), set(12)))).toMatchObject({ up: true, kg: 11, reps: 8 })
    expect(advise(e, 3, log(set(12), set(12)))).toMatchObject({ up: false, reps: 12 })
    expect(advise(e, 3, log(set(9), set(8), set(8)))).toMatchObject({ up: false, reps: 9 })
    expect(advise(e, 3, log(set(12), set(12), set(12, 1)))).toMatchObject({ up: false, reps: 12, kg: 10 })
    expect(advise(e, 3, log(set(12, 2, 1), set(12, 2, 1), set(12, 2, 1)))).toMatchObject({ up: true, band: 2 })
  })
})
describe('étrend', () => {
  it('cserék', () => {
    const all = MENU.flat().map(m => findSwaps(m.desc).map(s => m.desc.slice(s.at, s.at + s.len)))
    const d = MENU[0][1].desc, k = findSwaps(d)[0].key
    expect(mealParts(d, { [k]: 2 })[0].text).toBe('225 g tőkehal/tilápia')
    expect(MENU.flat().every(m => mealParts(m.desc).map(p => p.text).join('') === m.desc)).toBe(true)
    expect(all.flat().some(x => /sonka|lazac/.test(x))).toBe(false)
  })
})
describe('megtorpanás', () => {
  const mk = (w: number[], from: number, waist?: [number, number]) => {
    const s = st()
    w.forEach((x, i) => { for (let d = 0; d < 7; d++) s.days[wk(from + i, d)] = { weight: x } })
    if (waist) { s.days[wk(from, 6)].waist = waist[0]; s.days[wk(from + w.length - 1, 6)].waist = waist[1] }
    return plateau(s, wk(from + w.length)).kind
  }
  it('esetek', () => {
    expect(mk([110, 109.4, 108.8, 108.2], 2)).toBe('none')
    expect(mk([110, 109, 109, 109], 2)).toBe('hidden')
    expect(mk([109, 109, 109, 109], 2)).toBe('measure')
    expect(mk([109, 109, 109, 109], 2, [115, 115])).toBe('real')
    expect(mk([109, 109, 109, 109], 2, [115, 113])).toBe('water')
    expect(mk([106, 106, 106, 106], 8)).toBe('none')
  })
})
it('segédek', () => {
  expect([num('106,4'), num('106.4'), num('2 100'), num('abc'), num('')]).toEqual([106.4, 106.4, 2100, null, null])
  expect(fmt(2100)).toBe('2\u00a0100'); expect(fmt(106.44, 1)).toBe('106,4'); expect(fmt(-0.01, 1)).toBe('0,0')
  expect(highBP({ bp: [{ id: '', when: 'este', time: '', sys: 150, dia: 120, pulse: null }] })).toBe(true)
  const s = st({ days: { [START]: { weight: 111 } } })
  expect(readBackup(JSON.stringify(s))).toEqual(s); expect(() => readBackup('{"v":1}')).toThrow()
  const ics = buildICS(st(), START, '18:00'); expect(ics.match(/Edzés: [AB] nap\r\nBEGIN/g)).toHaveLength(96)
})
describe('feleség', () => {
  const run = (f: () => void) => { setWho('feleseg'); try { f() } finally { setWho('ferj') } }
  const fs = (o: Partial<State> = {}): State => { const s = st(o); s.settings = { ...s.settings!, who: 'feleseg', startW: 80, goalW: 70 }; return s }
  it('keretek és szakaszok', () => run(() => {
    expect([10, 11, 12, 22, 23].map(n => targets(fs(), wk(n)).kcal)).toEqual([[1450, 1450], [1800, 1800], [1400, 1420], [1750, 1750], [1750, 1800]])
    expect([1, 11, 23].map(n => +plannedWeight(fs(), wk(n)).toFixed(1))).toEqual([80, 75.3, 70])
    expect(targets(fs(), wk(1)).p).toBe(115); expect(kindOn(fs(), wk(2))).toBe('B')
    expect(targets(fs(), wk(12), PROGRAMS.ferj).kcal).toEqual([2000, 2000])
    expect(buildICS(fs(), START, '18:00').match(/Edzés: [AB] nap\r\nBEGIN/g)).toHaveLength(66)
  }))
  it('RIR 1 elfogadható a 7. héttől', () => {
    const l = { variant: 'late' as const, sets: [12, 12, 12].map(reps => ({ reps, rir: 1, band: -1, kg: 5 })) }
    expect(advise(PROGRAMS.feleseg.exercises.A[0], 3, l, 1).up).toBe(true); expect(advise(PROGRAMS.feleseg.exercises.A[0], 3, l, 2).up).toBe(false)
  })
  it('közös főzés és csere', () => run(() => {
    expect(cookRows({}, wk(1, 4), 1)[0]).toMatchObject({ sum: '540 g', h: '160 g', w: '110 g' })
    const fri = PROGRAMS.feleseg.menu[4][1], key = findSwaps(fri.desc)[0].key, days = { [wk(1, 4)]: { swaps: { 'Ebéd': { [key]: 0 } } } }
    expect(cookRows(days, wk(1, 4), 1)[0]).toMatchObject({ name: 'csirkemell', sum: '540 g', swapped: true })
    expect(cookRows(days, wk(1, 5), 1)[0]).toMatchObject({ name: 'csirkemell', w: '110 g' })
    expect(Object.keys(swapsOn(days, wk(1, 5), PROGRAMS.feleseg.menu[5][1]))).toHaveLength(1)
  }))
  it('régi mentés a férjé', () => { const s = st(); delete (s.settings as { who?: string }).who; expect(readBackup(JSON.stringify(s)).settings!.who).toBe('ferj') })
})
