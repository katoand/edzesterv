import { expect, it } from 'vitest'
import { MENU } from './plan'
import { KITCHEN, PROGRAMS, SHOPPING } from './program'

it('a feleség napi összegei', () => expect(PROGRAMS.feleseg.menu.map(d => d.reduce((a, m) => a + m.kcal, 0))).toEqual([1448, 1440, 1458, 1482, 1415, 1416, 1482]))
it('a férj konyhai adagjai egyeznek a receptjeivel', () => {
  MENU.forEach((d, i) => d.forEach((m, j) => {
    const want = [...m.desc.replace(/1 (alma|banán) \((\d+) g\)/g, '$2 g $1').replace(/\([^)]*\)/g, '').replace(/1,5% /g, '').matchAll(/(\d+) /g)].map(x => Number(x[1])).sort((a, b) => a - b)
    expect([m.name, KITCHEN[i][j].map(x => x.h).sort((a, b) => a - b)]).toEqual([m.name, want])
  }))
})
it('a konyhai összegek egyeznek a közös bevásárlólistával', () => {
  const sum = (re: RegExp) => KITCHEN.flat(2).filter(x => re.test(x.name)).reduce((a, x) => a + x.h + x.w, 0)
  const list = SHOPPING.flatMap(c => c.items)
  const amt = (re: RegExp) => { const m = list.find(i => re.test(i))!.match(/: ~?([\d ,]+) (kg|g|db|ml)/)!; return Number(m[1].replace(/ /g, '').replace(',', '.')) * (m[2] === 'kg' ? 1000 : 1) }
  const rows: [RegExp, RegExp][] = [[/csirkemell \(/, /^Csirkemellf/], [/pulykamell/, /^Pulykamell/], [/karaj/, /karaj/], [/marha/, /marha/], [/tőkehal/, /^Tőkehal/], [/lazac/, /^Lazac/], [/sonka/, /sonka/], [/tojás/, /^Tojás/], [/túró/, /túró/], [/Skyr/, /Skyr/], [/joghurt/, /joghurt/], [/cottage/, /^Cottage/], [/sajt/, /^Light/], [/tej$/, /^Tej/], [/kenyér/, /kenyér/], [/tortilla/, /tortilla/], [/zabpehely/, /^Zab/], [/basmati/, /^Basmati/], [/bulgur/, /^Bulgur/], [/tészta/, /tészta/], [/humusz/, /^Humusz/], [/passata/, /passata/], [/^(főtt )?burgonya/, /^Burgonya/], [/édesb/, /^Édesb/], [/brokkoli/, /^Brokkoli/], [/zöldbab/, /^Zöldbab/], [/cukkini/, /^Cukkini/], [/káposzta/, /káposzta/], [/lecsó/, /^Lecsó/], [/alma/, /^Alma/], [/banán/, /^Banán/], [/bogyós/, /bogyós/], [/olaj/, /olaj/], [/dió/, /dió/], [/mandula/, /mandula/], [/tökmag/, /tökmag/]]
  const bad = rows.map(([a, b]) => [String(b), sum(a), amt(b)] as const).filter(([, x, y]) => Math.abs(x - y) > y * .035)
  expect(bad).toEqual([])
})
