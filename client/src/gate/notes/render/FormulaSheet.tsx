/*
  Every formula of a subject on one page (:::formulas). A formula is found by its
  name, its symbols or its condition; its derivation plays here, in the figure of
  the lesson that makes it; its worked example is one click away. "Test me" covers
  the formulas and remembers, on this device, which ones were not known yet.
*/
import { Suspense, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { SearchInput } from '@/components/ui/Input'
import { Dropdown } from '@/components/sc/dropdown'
import { FigureByKind } from '@/motion/FigureByKind'
import { NOTES_ROUTES } from '../api'
import type { DirectiveNode, FormulaEntry } from '../types'
import { TexLine, useNotesContext } from './NotesContent'
import './formula-sheet.css'

type Marks = Record<string, 'known' | 'again'>
const keyOf = (subject: string) => `nexora:formulas:${subject}`
function load(subject: string): Marks {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(keyOf(subject)) || '{}')
    return v && typeof v === 'object' ? (v as Marks) : {}
  } catch {
    return {}
  }
}
/** "T_t" and "Tt" find the same formula. */
const plain = (s: string) => s.toLowerCase().replace(/\\[a-z]+|[^a-z0-9]+/g, ' ').replace(/ +/g, ' ')
const hay = (f: FormulaEntry) => `${plain(`${f.name} ${f.when} ${f.title}`)} ${plain(f.tex).replace(/ /g, '')}`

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
  const all = node.sheet ?? []
  const [q, setQ] = useState('')
  const [chapter, setChapter] = useState('all')
  const [testing, setTesting] = useState(false)
  const [onlyAgain, setOnlyAgain] = useState(false)
  const [marks, setMarks] = useState<Marks>(() => load(subject))

  const words = plain(q).split(' ').filter(Boolean)
  const shown = useMemo(
    () =>
      (node.sheet ?? [])
        .filter((c) => chapter === 'all' || String(c.n) === chapter)
        .map((c) => ({ ...c, items: c.items.filter((f) => (!onlyAgain || marks[f.id] === 'again') && words.every((w) => hay(f).includes(w))) }))
        .filter((c) => c.items.length),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the words come from q
    [node, chapter, onlyAgain, marks, q],
  )
  const count = (list: { items: unknown[] }[]) => list.reduce((n, c) => n + c.items.length, 0)
  const total = count(all)
  const known = all.flatMap((c) => c.items).filter((f) => marks[f.id] === 'known').length
  const again = all.flatMap((c) => c.items).filter((f) => marks[f.id] === 'again').length

  const mark = (id: string, as: 'known' | 'again') => {
    const next = { ...marks, [id]: as }
    setMarks(next)
    try {
      localStorage.setItem(keyOf(subject), JSON.stringify(next))
    } catch {
      /* storage is blocked: the marks live until the page closes */
    }
  }

  return (
    <div className="fs" id={node.id} data-block="formulas" data-block-id={node.id}>
      <div className="fs-bar">
        <SearchInput containerClassName="fs-search" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Efficiency, 2Tp, window…" aria-label="Search the formulas" />
        <Dropdown value={chapter} onValueChange={setChapter} aria-label="Chapter" options={[{ value: 'all', label: 'All chapters', hint: String(total) }, ...all.map((c) => ({ value: String(c.n), label: `${c.n}. ${c.title}`, hint: String(c.items.length) }))]} />
        <button type="button" className="fs-btn" aria-pressed={testing} onClick={() => setTesting((t) => !t)}>
          Test me
        </button>
      </div>
      <p className="fs-count" aria-live="polite">
        <span>{count(shown) === total ? `${total} formulas` : `${count(shown)} of ${total} formulas`}</span>
        {(known > 0 || again > 0) && <span>{known} known</span>}
        {(again > 0 || onlyAgain) && (
          <button type="button" className="fs-link" aria-pressed={onlyAgain} onClick={() => setOnlyAgain((v) => !v)}>
            {onlyAgain ? 'Show all again' : `Only the ${again} to repeat`}
          </button>
        )}
      </p>
      {shown.map((c) => (
        <section key={c.n} className="fs-chapter" aria-label={c.title}>
          <h3 className="fs-title">
            {c.n}. {c.title}
          </h3>
          {c.items.map((f) => (
            // A new turn covers every formula again.
            <Entry key={`${f.id}${testing}`} f={f} subject={subject} covered={testing} mark={marks[f.id]} onMark={(as) => mark(f.id, as)} />
          ))}
        </section>
      ))}
      {!shown.length && <p className="fs-none">{onlyAgain ? 'Nothing left to repeat here.' : 'No formula has these words. Try its name, or one symbol.'}</p>}
    </div>
  )
}

function Entry({ f, subject, covered, mark, onMark }: { f: FormulaEntry; subject: string; covered: boolean; mark?: 'known' | 'again'; onMark: (as: 'known' | 'again') => void }) {
  const spec = useNotesContext()?.machines?.[f.figure ?? '']
  const [open, setOpen] = useState(false)
  const [seen, setSeen] = useState(false)
  const hidden = covered && !seen
  return (
    <article className="fs-item">
      <div className="fs-words">
        <h4 className="fs-name">{f.name}</h4>
        <p className="fs-when">
          <Said text={f.when} />
        </p>
      </div>
      <div className="fs-tex">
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
            {covered && (
              <span className="fs-marks">
                <button type="button" className="fs-btn" aria-pressed={mark === 'known'} onClick={() => onMark('known')}>
                  I knew it
                </button>
                <button type="button" className="fs-btn" aria-pressed={mark === 'again'} onClick={() => onMark('again')}>
                  Repeat it
                </button>
              </span>
            )}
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
