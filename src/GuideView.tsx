import type { ReactNode } from 'react'
import { Figure } from './figure'
import { guideFor, STOP, type Guide } from './guide'
import type { Exercise } from './plan'
import { P } from './program'
import { Sheet } from './ui'
import type { Variant } from './types'

export function GuideText({ g }: { g: Guide }) {
  return <div className="guide"><h4>Kiindulás</h4><p>{g.start}</p><h4>Mozdulat</h4><ol>{g.steps.map(x => <li key={x}>{x}</li>)}</ol>
    <h4>Légzés</h4><p>{g.breath} Ne tartsd vissza a levegőt.</p><h4>Itt érezd</h4><p>{g.feel}</p>
    <h4>Gyakori hibák</h4><ul>{g.errors.map(([a, b]) => <li key={a}><b>{a}.</b> {b}</li>)}</ul></div>
}
export function Moves({ moves, note, text = true, extra }: { moves: Guide[]; note?: string; text?: boolean; extra?: ReactNode }) {
  return <>{note && <p className="tag">{note}</p>}{moves.map((g, i) => <div key={g.id}>{(text || moves.length > 1) && <p className="mname">{g.name}</p>}<Figure m={g} extra={i === moves.length - 1 ? extra : undefined} />{text && <GuideText g={g} />}</div>)}{text && <p className="err">{STOP}</p>}</>
}
export function GuideSheet({ title, moves, note, onClose }: { title: string; moves: Guide[]; note?: string; onClose: () => void }) {
  return <Sheet title={title} onClose={onClose}><Moves moves={moves} note={note} /></Sheet>
}
export function ExVariant({ e, v, label, text }: { e: Exercise; v: Variant; label: string; text: string }) {
  const g = guideFor(P.who, e.id, v)
  return <div className="variant"><p><small>{label}</small><br /><b>{text}</b></p><Moves moves={g.moves} note={g.note} text={false} />
    <details><summary>Leírás</summary>{g.moves.map(m => <div key={m.id}>{g.moves.length > 1 && <p className="mname">{m.name}</p>}<GuideText g={m} /></div>)}<p className="err">{STOP}</p></details></div>
}
