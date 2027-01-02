import { expect, it } from 'vitest'
import { GUIDE, guideFor, guideOfText } from './guide'
import { bounds, solve } from './figure'
import { POSES } from './poses'
import { addDays, cookRows, findSwaps, isLeftover, SWAPS } from './logic'
import { KITCHEN, PROGRAMS, setWho } from './program'
import { amount, buildSteps, findRow, RECIPES, REHEAT, swapNotes } from './recipes'
import type { Day } from './types'

const MON = '2027-01-04'
it('minden ételhez recept vagy melegítés tartozik, érvényes hivatkozásokkal', () => {
  KITCHEN.forEach((d, i) => d.forEach((_, j) => {
    const r = isLeftover(i, j) ? REHEAT[i] : RECIPES[i][j]; expect(r, `${i}/${j}`).toBeTruthy()
    if (!isLeftover(i, j)) { expect(r!.steps.length).toBeGreaterThanOrEqual(3); expect(r!.steps.length).toBeLessThanOrEqual(7) } else expect(RECIPES[i][j]).toBeNull()
    const rows = cookRows({}, addDays(MON, i), j), txt = buildSteps(r!, rows, 'both').map(x => x.t).join(' ')
    expect(txt).not.toMatch(/[{}]/)
    for (const s of r!.steps) { for (const m of s.t.matchAll(/\{([^}]+)\}/g)) expect(findRow(rows, m[1]), `${i}/${j} ${m[1]}`).toBeTruthy(); if (s.of) expect(findRow(rows, s.of), s.of).toBeTruthy() }
    if (!isLeftover(i, j)) for (const row of rows) expect(txt, `${i}/${j} ${row.name}`).toContain(amount(row, 'both'))
  }))
})
it('csere után is minden mennyiség szerepel a receptben, mindkét programnál', () => {
  let n = 0
  for (const who of ['ferj', 'feleseg'] as const) { setWho(who)
    PROGRAMS[who].menu.forEach((d, i) => d.forEach((m, j) => { if (isLeftover(i, j)) return
      for (const sw of findSwaps(m.desc)) SWAPS[sw.group].items.forEach((_, alt) => { if (alt === sw.item) return
        const date = addDays(MON, i), days: Record<string, Day> = { [date]: { swaps: { [m.slot]: { [sw.key]: alt } } } }, rows = cookRows(days, date, j)
        expect(rows.filter(r => r.swapped).length, `${who} ${m.name} ${sw.key}`).toBe(1); expect(swapNotes(RECIPES[i][j]!, rows).length).toBe(1)
        for (const scope of ['both', who] as const) { const txt = buildSteps(RECIPES[i][j]!, rows, scope).map(x => x.t).join(' '); for (const row of rows) expect(txt, `${m.name}: ${SWAPS[sw.group].items[alt][1]}`).toContain(amount(row, scope)) }
        n++
      }) }))
  } setWho('ferj'); expect(n).toBeGreaterThan(200)
})
it('minden gyakorlatváltozathoz, bemelegítéshez és levezetéshez van rajz és leírás', () => {
  for (const who of ['ferj', 'feleseg'] as const) {
    for (const k of ['A', 'B'] as const) for (const e of PROGRAMS[who].exercises[k]) for (const v of ['early', 'late', 'alt'] as const) for (const g of guideFor(who, e.id, v).moves) expect(g?.poses, `${who} ${e.id} ${v}`).toBeTruthy()
    for (const t of [...PROGRAMS[who].warm[1], ...PROGRAMS[who].cool[1]]) expect(guideOfText(t).length, t).toBeGreaterThan(0)
  }
  expect(Object.keys(GUIDE).sort()).toEqual(Object.keys(POSES).sort())
  for (const g of Object.values(GUIDE)) { expect([g.name, g.alt, g.start, g.breath, g.feel].every(Boolean), g.id).toBe(true); expect(g.steps.length, g.id).toBeGreaterThanOrEqual(2); expect(g.steps.length, g.id).toBeLessThanOrEqual(4); expect(g.errors.every(x => x.length === 2), g.id).toBe(true); expect(bounds(g).every(Number.isFinite)).toBe(true); for (const p of g.poses) expect(solve(p, g.front).over, g.id).toBeLessThan(2) }
})
