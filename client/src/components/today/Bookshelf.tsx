import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { prefetchHandlers } from '@/routes'
import { SUBJECT_COLOR_VAR, useNotesSubjects, useSubjectTree } from '@/gate/notes/api'
import { progressOf, useNotesProgress } from '@/gate/notes/progress'
import type { NotesSubject } from '@/gate/notes/types'
import { DSA_TOPICS } from '@/learn/content/dsa/syllabus'
import { isDone, type ItemState } from '@/learn/progress'
import { Reveal } from './Today'

/*
 * The library: every subject with lessons written, as a book — how far you
 * have read, and the next lesson, one tap from the full reader. The flagship
 * (DSA) is shown large with its chapters; the others sit beside it, smaller.
 */

interface Book {
  id: string
  title: string
  blurb: string
  colour: string
  read: number
  total: number
  unit: string
  next: { title: string; to: string } | null
  home: string
  /** The flagship's chapters, shown on its large card (real titles, your progress). */
  chapters?: { id: string; title: string; to: string; read: number; of: number }[]
}

function BookCard({ b }: { b: Book }) {
  const pct = b.total ? Math.round((b.read / b.total) * 100) : 0
  return (
    <li className={b.chapters ? 'shelf-book is-featured' : 'shelf-book'} style={{ ['--book' as string]: b.colour }}>
      <Link to={b.home} {...prefetchHandlers(b.home)} className="shelf-cover">
        <span className="shelf-spine" aria-hidden="true" />
        <span className="ed-label ed-muted block">{b.read ? `${pct}% read` : 'Not started'}</span>
        <span className="shelf-title ed-serif block">{b.title}</span>
        <span className="shelf-blurb">{b.blurb}</span>
        <span className="shelf-bar" aria-hidden="true">
          <span style={{ width: `${pct}%` }} />
        </span>
        <span className="ed-mono ed-muted block text-[12px]">
          {b.read} of {b.total} {b.unit} read
        </span>
      </Link>
      {b.chapters && (
        <ol className="shelf-chapters">
          {b.chapters.map((c, i) => (
            <li key={c.id}>
              <Link to={c.to} {...prefetchHandlers(c.to)}>
                <span className="ed-mono ed-muted shelf-ch-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="min-w-0 flex-1 truncate">{c.title}</span>
                <span className="ed-mono ed-muted text-[12px]">{c.read ? `${c.read}/${c.of}` : `${c.of} pages`}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
      {b.next && (
        <Link to={b.next.to} {...prefetchHandlers(b.next.to)} className="shelf-next">
          <span className="min-w-0 flex-1">
            <span className="ed-caption ed-muted block">{b.read ? 'Next lesson' : 'First lesson'}</span>
            <span className="ed-ui block truncate font-medium">{b.next.title}</span>
          </span>
          <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
        </Link>
      )}
    </li>
  )
}

/** One GATE notes subject as a book (its own hooks: the tree and progress). */
function NotesBookCard({ s, home }: { s: NotesSubject; home: string }) {
  const tree = useSubjectTree(s.id)
  const progress = useNotesProgress(s.id)
  const book = useMemo<Book>(() => {
    const lessons = (tree.data?.chapters ?? []).flatMap((c) => c.lessons)
    const read = lessons.filter((l) => progressOf(progress, s.id, l.id).completed).length
    const nx = lessons.find((l) => !progressOf(progress, s.id, l.id).completed) ?? null
    return {
      id: s.id,
      title: s.title,
      blurb: s.description,
      colour: SUBJECT_COLOR_VAR[s.color] ?? SUBJECT_COLOR_VAR.accent,
      read,
      total: lessons.length || s.lessonCount,
      unit: 'lessons',
      next: nx ? { title: nx.title, to: `/gate/notes/${s.id}/${nx.id}` } : null,
      home,
    }
  }, [tree.data, progress, s, home])
  return <BookCard b={book} />
}

export function Bookshelf({ items, homeOf, subjectCount }: { items: Record<string, ItemState>; homeOf: (notesId: string) => string; subjectCount?: number }) {
  const subjects = useNotesSubjects()
  const dsa = useMemo<Book>(() => {
    const ready = DSA_TOPICS.filter((t) => t.load)
    const total = ready.reduce((n, t) => n + (t.pages ?? 0), 0)
    const readOf = (id: string) => Object.entries(items).filter(([k, v]) => k.startsWith(`page:${id}/`) && isDone(v)).length
    const read = ready.reduce((n, t) => n + readOf(t.id), 0)
    const nx = ready.find((t) => readOf(t.id) < (t.pages ?? 0)) ?? null
    return {
      id: 'dsa',
      title: 'Data Structures & Algorithms',
      blurb: 'The flagship course. Every idea animated, every problem in five languages.',
      colour: 'var(--color-accent-brand)',
      read,
      total,
      unit: 'pages',
      next: nx ? { title: nx.title, to: `/learn/dsa/${nx.id}` } : null,
      home: '/learn/dsa',
      chapters: ready.slice(0, 6).map((t) => ({ id: t.id, title: t.title, to: `/learn/dsa/${t.id}`, read: readOf(t.id), of: t.pages ?? 0 })),
    }
  }, [items])
  // Hidden only means not on the GATE notes index; written lessons belong on the shelf.
  const notes = (subjects.data ?? []).filter((s) => s.lessonCount > 0)

  return (
    <Reveal aria-labelledby="today-shelf">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="ed-label ed-muted m-0">The library</p>
          <h2 id="today-shelf" className="ed-h2 mt-3 mb-0">
            Courses ready to read
          </h2>
        </div>
        <Link to="/learn" className="ed-link ed-ui">
          Every subject
        </Link>
      </div>
      <ul className="shelf mt-6 mb-0 list-none p-0">
        <BookCard b={dsa} />
        {notes.map((s) => (
          <NotesBookCard key={s.id} s={s} home={homeOf(s.id)} />
        ))}
        <li>
          <Link to="/learn" {...prefetchHandlers('/learn')} className="shelf-more h-full">
            <span>
              <span className="ed-label ed-muted block">The whole library</span>
              <span className="shelf-title ed-serif mt-2 block">{subjectCount ? `${subjectCount} subjects` : 'Every subject'}</span>
              <span className="shelf-blurb mt-2">Every subject with its skill tree, from programming to machine learning.</span>
            </span>
            <span className="ed-ui flex items-center gap-2 font-medium">
              Browse every subject <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          </Link>
        </li>
      </ul>
    </Reveal>
  )
}
