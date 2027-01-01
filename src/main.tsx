import { Component, useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import { iso, weekOf } from './logic'
import { doBackup, More, Onboarding } from './More'
import { Food } from './Food'
import { Progress } from './Progress'
import { load, useStore } from './store'
import { Today } from './Today'
import { beginWorkout, Session, Train } from './Train'
import type { Kind } from './types'

const I = { ma: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', edzes: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12', etrend: 'M7 3v7a3 3 0 0 1-3-3V3M7 10v11M4 3v4M10 3v4a3 3 0 0 1-3 3M17 21v-7M17 14c-2 0-3-2-3-5s1-6 3-6v11', haladas: 'M3 5l6 6 4-3 8 9M21 11v6h-6', tobb: 'M4 7h16M4 12h16M4 17h16' }
const TABS = [['ma', 'Ma'], ['edzes', 'Edzés'], ['etrend', 'Étrend'], ['haladas', 'Haladás'], ['tobb', 'Több']] as const
type Tab = typeof TABS[number][0]

function App() {
  const { state, error } = useStore(), [tab, setTab] = useState<Tab>('ma'), [session, setSession] = useState(false), [, tick] = useState(iso(new Date()))
  useEffect(() => { const f = () => tick(iso(new Date())); const i = setInterval(f, 30000); document.addEventListener('visibilitychange', f); return () => { clearInterval(i); document.removeEventListener('visibilitychange', f) } }, [])
  const theme = state.settings?.theme ?? 'auto'
  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  const go = (t: Tab) => { setTab(t); scrollTo(0, 0) }
  const start = (k: Kind, slot: string) => { beginWorkout(k, slot, weekOf(state, slot).week); setSession(true); scrollTo(0, 0) }
  const banner = error && <div className="note" role="alert"><p>{error}</p></div>
  if (!state.settings) return <>{banner}<Onboarding /></>
  if (session && state.active) return <main>{banner}<Session close={() => { setSession(false); scrollTo(0, 0) }} /></main>
  return <><main key={iso(new Date())}>{banner}
    {state.active && <button className="resume" onClick={() => { setSession(true); scrollTo(0, 0) }}>Félbehagyott edzés: {state.active.kind} nap <b>Folytatás</b></button>}
    {tab === 'ma' ? <Today go={go} startWorkout={start} backup={() => void doBackup(state).catch(() => {})} /> : tab === 'edzes' ? <Train open={start} /> : tab === 'etrend' ? <Food key={state.settings.who} /> : tab === 'haladas' ? <Progress /> : <More />}</main>
    <nav className="tabs" aria-label="Fő menü">{TABS.map(([k, l]) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={I[k]} /></svg>{l}</button>)}</nav></>
}
class Guard extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false }
  static getDerivedStateFromError() { return { bad: true } }
  render() { return this.state.bad ? <main className="onb"><h1>Hiba történt</h1><p>Az adataid megvannak. Indítsd újra az appot.</p><button className="big" onClick={() => location.reload()}>Újraindítás</button></main> : this.props.children }
}
const root = createRoot(document.getElementById('root')!)
load().then(() => root.render(<Guard><App /></Guard>), () => root.render(<main className="onb"><h1>Nem érhetők el az adatok</h1><p>A böngésző nem engedi a tárolást. Kapcsold ki a privát böngészést, majd töltsd újra az oldalt.</p><button className="big" onClick={() => location.reload()}>Újratöltés</button></main>))
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js')
