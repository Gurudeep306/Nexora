/*
  Every formula of a subject on one page (:::formulas). A formula is found by its
  name, its symbols or its condition; its derivation plays here, in the figure of
  the lesson that makes it; its worked example is one click away. "Test me" covers
  the formulas and remembers, on this device, which ones were not known yet.
*/
import { Suspense, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { FigureByKind } from '@/motion/FigureByKind'
import { NOTES_ROUTES } from '../api'
import type { DirectiveNode, FormulaEntry } from '../types'
import { TexLine, useNotesContext } from './NotesContent'
import { MarkButtons, Sheet, type Mark } from './Sheet'

/** "T_t" and "Tt" find the same formula. */
const plain = (s: string) => s.toLowerCase().replace(/\\[a-z]+|[^a-z0-9]+/g, ' ').replace(/ +/g, ' ')
const hay = (f: FormulaEntry) => `${plain(`${f.name} ${f.when} ${f.title}`)} ${plain(f.tex).replace(/ /g, '')}`
const find = (f: FormulaEntry, q: string) => plain(q).split(' ').every((w) => hay(f).includes(w))
const keyOf = (f: FormulaEntry) => f.id
const NONE: never[] = []

/** The words of the ledger, with their small maths: T_p, 2^(k − 1), \\lceil. */
function Said({ text }: { text: string }) {
  const t = text.replace(/\\lceil ?/g, '⌈').replace(/ ?\\rceil/g, '⌉').replace(/\\lfloor ?/g, '⌊').replace(/ ?\\rfloor/g, '⌋').replace(/\\cdot/g, '·').replace(/\\times/g, '×')
  return (
    <>
      {t.split(/(_\{[^}]*\}|_[A-Za-z0-9]+|\^\{[^}]*\}|\^\([^)]*\)|\^[−-]?[A-Za-z0-9]+)/).map((part, i) => {
        if (i % 2 === 0) return part
        const inner = part.slice(1).replace(/^[{(]|[})]$/g, '')
        return part[0] === '_' ? <sub key={i}>{inner}</sub> : <sup key={i}>{inner}</sup>
      })}
    </>
  )
}

export function FormulaSheet({ node }: { node: DirectiveNode }) {
  const subject = useNotesContext()?.subject.id ?? ''
  const [testing, setTesting] = useState(false)
  return (
    <Sheet
      id={node.id}
      block="formulas"
      subject={subject}
      chapters={node.sheet ?? NONE}
      keyOf={keyOf}
      find={find}
      placeholder="A word of the formula or its lesson…"
      none="No formula has these words. Try its name, or one symbol."
      action={
        <button type="button" className="fs-btn" aria-pressed={testing} onClick={() => setTesting((t) => !t)}>
          Test me
        </button>
      }
    >
      {/* A new turn covers every formula again. */}
      {(f, mark, onMark) => <Entry key={`${f.id}${testing}`} f={f} subject={subject} covered={testing} mark={mark} onMark={onMark} />}
    </Sheet>
  )
}

function Entry({ f, subject, covered, mark, onMark }: { f: FormulaEntry; subject: string; covered: boolean; mark?: Mark; onMark: (as: Mark) => void }) {
  const spec = useNotesContext()?.machines?.[f.figure ?? '']
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(false)
  const hidden = covered && !seen
  const tex = useRef<HTMLDivElement>(null)
  const [wide, setWide] = useState(false)
  // Too long for half of the row: it gets a whole line, and keeps it.
  const [long, setLong] = useState(false)
  // Only a formula too long for its place is a stop for the keyboard.
  useLayoutEffect(() => {
    const el = tex.current
    if (!el) return
    const measure = () => {
      const over = el.scrollWidth > el.clientWidth + 1
      setWide(over)
      if (over) setLong(true)
    }
    const look = new ResizeObserver(measure)
    look.observe(el)
    void document.fonts.ready.then(measure)
    return () => look.disconnect()
  }, [hidden])
  return (
    <article className={long ? 'fs-item fs-long' : 'fs-item'}>
      <div className="fs-words">
        <h4 className="fs-name">{f.name}</h4>
        <p className="fs-when">
          <Said text={f.when} />
        </p>
      </div>
      <div className="fs-tex" ref={tex} {...(wide ? { tabIndex: 0, role: 'group', 'aria-label': `${f.name}, scrolls sideways` } : {})}>
        {hidden ? (
          <button type="button" className="fs-btn" onClick={() => setSeen(true)}>
            Show the formula
          </button>
        ) : (
          <TexLine src={f.tex} />
        )}
      </div>
      {!hidden && (
        <div className="fs-more">
          <p className="fs-wrong">
            <b>Not</b> <Said text={f.wrong} />
          </p>
          <div className="fs-actions">
            {spec && (
              <button type="button" className="fs-link" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
                {open ? 'Close the derivation' : 'Watch it being derived'}
              </button>
            )}
            <Link className="fs-link" to={`${NOTES_ROUTES.lesson(subject, f.lesson)}#${f.example}`}>
              Worked example
            </Link>
            {covered && <MarkButtons mark={mark} onMark={onMark} />}
          </div>
        </div>
      )}
      {open && spec && (
        <div className="fs-figure">
          <Suspense fallback={<div className="nb-machine-wait" aria-busy="true" />}>
            <FigureByKind spec={spec} />
          </Suspense>
        </div>
      )}
    </article>
  )
}
