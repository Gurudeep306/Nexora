/*
  A list of a whole subject on one page, by chapter: every formula (FormulaSheet)
  or every trick (TrickSheet). It has a search, a choice of chapter, and marks
  that this device remembers: what was known, and what to repeat.
*/
import { useMemo, useState, type ReactNode } from 'react'
import { SearchInput } from '@/components/ui/Input'
import { Dropdown } from '@/components/sc/dropdown'
import type { SheetChapter } from '../types'
import './formula-sheet.css'

export type Mark = 'known' | 'again'
type Marks = Record<string, Mark>
function load(key: string): Marks {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(key) || '{}')
    return v && typeof v === 'object' ? (v as Marks) : {}
  } catch {
    return {}
  }
}

interface Props<T> {
  id: string
  block: 'formulas' | 'tricks'
  subject: string
  chapters: SheetChapter<T>[]
  /** The name of an entry's mark; it may not change. */
  keyOf: (item: T) => string
  /** Does the entry have these words? */
  find: (item: T, query: string) => boolean
  placeholder: string
  none: string
  /** One more button in the bar. */
  action?: ReactNode
  children: (item: T, mark: Mark | undefined, onMark: (as: Mark) => void) => ReactNode
}

export function Sheet<T>({ id, block, subject, chapters, keyOf, find, placeholder, none, action, children }: Props<T>) {
  const store = `nexora:${block}:${subject}`
  const [q, setQ] = useState('')
  const [chapter, setChapter] = useState('all')
  const [onlyAgain, setOnlyAgain] = useState(false)
  const [marks, setMarks] = useState<Marks>(() => load(store))

  const shown = useMemo(
    () =>
      chapters
        .filter((c) => chapter === 'all' || String(c.n) === chapter)
        .map((c) => ({ ...c, items: c.items.filter((f) => (!onlyAgain || marks[keyOf(f)] === 'again') && find(f, q)) }))
        .filter((c) => c.items.length),
    [chapters, chapter, onlyAgain, marks, q, keyOf, find],
  )
  const count = (list: { items: unknown[] }[]) => list.reduce((n, c) => n + c.items.length, 0)
  const total = count(chapters)
  const marked = (as: Mark) => chapters.flatMap((c) => c.items).filter((f) => marks[keyOf(f)] === as).length
  const [known, again] = [marked('known'), marked('again')]

  const mark = (key: string, as: Mark) => {
    const next = { ...marks, [key]: as }
    setMarks(next)
    try {
      localStorage.setItem(store, JSON.stringify(next))
    } catch {
      /* storage is blocked: the marks live until the page closes */
    }
  }

  return (
    <div className="fs" id={id} data-block={block} data-block-id={id}>
      <div className="fs-bar">
        <SearchInput containerClassName="fs-search" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder={placeholder} aria-label={`Search the ${block}`} />
        <Dropdown value={chapter} onValueChange={setChapter} aria-label="Chapter" options={[{ value: 'all', label: 'All chapters', hint: String(total) }, ...chapters.map((c) => ({ value: String(c.n), label: `${c.n}. ${c.title}`, hint: String(c.items.length) }))]} />
        {action}
      </div>
      <p className="fs-count" aria-live="polite">
        <span>{count(shown) === total ? `${total} ${block}` : `${count(shown)} of ${total} ${block}`}</span>
        {known > 0 && <span>{known} known</span>}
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
          {c.items.map((f) => children(f, marks[keyOf(f)], (as) => mark(keyOf(f), as)))}
        </section>
      ))}
      {!shown.length && <p className="fs-none">{onlyAgain ? 'Nothing left to repeat here.' : none}</p>}
    </div>
  )
}

export function MarkButtons({ mark, onMark }: { mark?: Mark; onMark: (as: Mark) => void }) {
  return (
    <span className="fs-marks">
      <button type="button" className="fs-btn" aria-pressed={mark === 'known'} onClick={() => onMark('known')}>
        I knew it
      </button>
      <button type="button" className="fs-btn" aria-pressed={mark === 'again'} onClick={() => onMark('again')}>
        Repeat it
      </button>
    </span>
  )
}
