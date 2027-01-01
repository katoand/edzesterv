export type Kind = 'A' | 'B'
export type Variant = 'early' | 'late' | 'alt'
export interface BP { id: string; when: 'reggel' | 'este'; time: string; sys: number; dia: number; pulse: number | null }
export interface Food { id: string; name: string; kcal: number; p: number; c: number; f: number }
export interface Day {
  weight?: number; waist?: number; chest?: number; hip?: number; thigh?: number; steps?: number; water?: number; sleep?: number
  bp?: BP[]; eaten?: Record<string, boolean>; swaps?: Record<string, Record<string, number>>; extra?: Food[]
}
/** band: 0 = testsúly, 1..4 = szalagfokozat; kg esetén band = -1 */
export interface SetLog { reps: number; band: number; kg: number; rir: number }
export interface ExLog { variant: Variant; sets: SetLog[] }
export interface Workout { id: string; date: string; slot: string; kind: Kind; week: number; ex: Record<string, ExLog>; done: boolean; stopped?: boolean; start: number; end?: number }
export interface Active extends Workout { step: number; restEnd: number | null; checks: Record<string, boolean> }
export interface Settings { who: 'ferj' | 'feleseg'; start: string; height: number; age: number; startW: number; goalW: number; equip: 'szalag' | 'sulyzo'; theme: 'auto' | 'light' | 'dark' }
export interface Shift { monday: string; kind: 'skip' | 'break' }
export interface State {
  v: 1; settings: Settings | null; days: Record<string, Day>; workouts: Workout[]; active: Active | null
  favs: Food[]; shop: Record<string, string[]>; labs: Record<string, { done: boolean; date: string; note: string }>
  shifts: Shift[]; adj: { kcal: number; steps: number; date: string | null }; docCode: string; backupAt: string
}
