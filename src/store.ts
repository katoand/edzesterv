import { get, set } from 'idb-keyval'
import { useSyncExternalStore } from 'react'
import { empty, migrate } from './logic'
import { setWho } from './program'
import type { Day, State } from './types'

const KEY = 'edzesterv'
let state: State = empty(), error = ''
let snap = { state, error }
const subs = new Set<() => void>()
const emit = () => { setWho(state.settings?.who ?? 'ferj'); snap = { state, error }; subs.forEach(f => f()) }

export async function load() {
  const s = await get<State>(KEY)
  if (s) state = migrate(s)
  emit()
  void navigator.storage?.persist?.()
}
export function replace(s: State) {
  state = s; emit()
  set(KEY, s).then(() => { if (error) { error = ''; emit() } }, () => { error = 'Nem sikerült menteni. Ellenőrizd a telefon szabad tárhelyét, majd próbáld újra.'; emit() })
}
export function update(f: (d: State) => void) { const d = structuredClone(state); f(d); replace(d) }
export const updateDay = (date: string, f: (d: Day) => void) => update(s => { f(s.days[date] ??= {}) })
export const useStore = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => snap)
