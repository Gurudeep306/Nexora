import { PageLoading } from '@/components/page/Loading'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SearchInput, Select, Tabs } from '@/components/ui'
import { notesApi, NOTES_ROUTES, type BankItem, type BankPage } from './api'
import { NotesContextProvider, Nodes, type NotesContext } from './render/NotesContent'
import { PracticeEmbed } from './render/PracticeEmbed'
import { RelatedQuestions } from './RelatedQuestions'
import type { NotesSubject } from './types'
import './notes.css'
import './bank.css'

const PyqEmbed = lazy(() => import('./render/PyqEmbed'))

/*
  A subject's question bank (server: src/gate/notes-bank.js): every worked
  example, practice question and past GATE question its lessons hold, in
  lesson order, with one search and a few filters. Questions are answered
  right here, the same cards as in the lessons; each one links to its lesson.
*/

const PAGE = 15

/** `?q=` opens the bank on one question (links from "Related questions"); a new one starts afresh. */
export function QuestionBank({ subject }: { subject: string }) {
  const [params] = useSearchParams()
  const first = params.get('q') ?? ''
  return <Bank key={first} subject={subject} first={first} />
}

function Bank({ subject, first }: { subject: string; first: string }) {
  const [q, setQ] = useState(first)
  const [query, setQuery] = useState(first)
  const [kind, setKind] = useState('')
  const [lesson, setLesson] = useState('')
  const [type, setType] = useState('')
  const [page, setPage] = useState<BankPage | null>(null)
  const [items, setItems] = useState<BankItem[]>([])
  const [doneKey, setDoneKey] = useState('')
  const [more, setMore] = useState(false)
  const [failed, setFailed] = useState(false)
  const [card, setCard] = useState<NotesSubject | null>(null)
  const ask = useRef(0)

  useEffect(() => {
    notesApi
      .tree(subject)
      .then((t) => setCard(t.subject))
      .catch(() => {})
  }, [subject])

  // Search as you type, a moment after the last key.
  useEffect(() => {
    const t = window.setTimeout(() => setQuery(q.trim()), 250)
    return () => window.clearTimeout(t)
  }, [q])

  const key = JSON.stringify([subject, query, kind, lesson, type])
  const loading = doneKey !== key || more
  const load = (offset: number) => {
    const my = ++ask.current
    return notesApi
      .bank(subject, { q: query, kind, lesson, type, offset, limit: PAGE })
      .then((p) => {
        if (my !== ask.current) return
        setFailed(false)
        setPage(p)
        setItems((cur) => (offset ? [...cur, ...p.items] : p.items))
      })
      .catch(() => my === ask.current && setFailed(true))
      .finally(() => {
        if (my !== ask.current) return
        setDoneKey(key)
        setMore(false)
      })
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void load(0), [key])

  const totals = page?.totals
  const all = totals ? totals.example + totals.practice + totals.pyq : 0
  const counts = page?.counts
  const kinds = useMemo(
    () => [
      { id: '', label: 'All', badge: counts ? counts.example + counts.practice + counts.pyq : undefined },
      { id: 'example', label: 'Worked examples', badge: counts?.example },
      { id: 'practice', label: 'Practice', badge: counts?.practice },
      { id: 'pyq', label: 'Past GATE', badge: counts?.pyq },
    ],
    [counts],
  )

  return (
    <section className="qb" aria-labelledby="qb-title">
      <header className="qb-head">
        <h2 id="qb-title" className="m-0 text-[17px] font-semibold text-text-primary">
          Question bank
        </h2>
        <p className="m-0 text-[13.5px] text-text-secondary">{all ? `${all.toLocaleString('en-IN')} worked examples and questions from every lesson, all searchable.` : 'Every worked example and question from the lessons.'}</p>
      </header>

      <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search questions, e.g. page fault, Booth, deadlock" aria-label="Search the question bank" containerClassName="w-full" />

      <div className="qb-filters">
        <Tabs variant="pill" items={kinds} active={kind} onChange={setKind} />
        <span className="qb-selects">
          <Select value={lesson} onChange={(e) => setLesson(e.target.value)} aria-label="Lesson">
            <option value="">Every lesson</option>
            {page?.lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.chapter}. {l.title}
              </option>
            ))}
          </Select>
          {kind !== 'example' && (
            <Select value={type} onChange={(e) => setType(e.target.value)} aria-label="Question type">
              <option value="">Any type</option>
              <option value="MCQ">MCQ · one answer</option>
              <option value="MSQ">MSQ · many answers</option>
              <option value="NAT">NAT · a number</option>
            </Select>
          )}
        </span>
      </div>

      <p className="qb-count" role="status">
        {failed ? 'The bank could not be loaded. Try again in a moment.' : page ? `${page.total.toLocaleString('en-IN')} ${page.total === 1 ? 'match' : 'matches'}` : ' '}
      </p>

      {card && (
        <ol className="qb-list">
          {items.map((it) => (
            <li key={`${it.kind}:${it.id}`} className="qb-item">
              <p className="qb-meta">
                From{' '}
                <Link className="qb-lesson" to={`${NOTES_ROUTES.lesson(subject, it.lesson)}${it.kind === 'example' ? `#${it.id.split('#')[1]}` : ''}`}>
                  {it.lessonTitle}
                </Link>
              </p>
              <BankBody item={it} subject={card} />
              <RelatedQuestions subject={subject} kind={it.kind} id={it.id} />
            </li>
          ))}
        </ol>
      )}

      {page && items.length < page.total && (
        <div className="flex justify-center">
          <button type="button" className="qb-more" onClick={() => {
            setMore(true)
            void load(items.length)
          }} disabled={loading}>
            {loading ? 'Loading…' : `Show ${Math.min(PAGE, page.total - items.length)} more`}
          </button>
        </div>
      )}
      {loading && !items.length && <PageLoading label="Loading the questions" />}
      {page && !page.total && !loading && <p className="qb-count">Nothing matches. Try fewer words or another lesson.</p>}
    </section>
  )
}

function BankBody({ item, subject }: { item: BankItem; subject: NotesSubject }) {
  const ctx = useMemo<NotesContext>(
    () => ({
      subject,
      lessonId: item.lesson,
      practice: item.question ? { [item.id]: item.question } : {},
      viz: {},
      pyqTopics: [],
      idPrefix: `qb-${item.kind}-`,
    }),
    [item, subject],
  )
  if (item.kind === 'practice' && item.question) return <PracticeEmbed q={item.question} />
  if (item.kind === 'pyq')
    return (
      <Suspense fallback={<p className="qb-count">Loading the question…</p>}>
        <PyqEmbed id={item.id} topics={[]} />
      </Suspense>
    )
  if (item.kind === 'example' && item.block)
    return (
      <NotesContextProvider value={ctx}>
        <div className="nr-prose qb-example">
          <Nodes nodes={[item.block]} />
        </div>
      </NotesContextProvider>
    )
  return null
}
