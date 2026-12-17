/*
  The lesson reader: /gate/notes/:subject/:lesson

    ┌ lesson tree ┬ paper: crumbs · meta ……………………………… [≡ On this page] ┐
    │ (sticky,    │ lesson body — every block spans the full column;     │
    │ can hide)   │ running text keeps a ~72ch measure                   │
    │             │ mark complete · prev / next                          │
    └─────────────┴──────────────────────────────────────────────────────┘

  The outline is an icon that opens a small panel; asides sit inline.
  Below lg the tree becomes a "Lessons" disclosure. Study state:
  mark complete, bookmark, reading position (src/gate/notes/progress.ts).

  Extension points for later steps: the toolbar (Explain simpler, revision
  mode, Depth dial), block anchors (data-block-id) for highlights and margin
  notes, and NotesContext for per-lesson features.
*/
import { Suspense, lazy, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ChapterTrail } from '@/components/courses/ChapterTrail'
// Members' video explanations of this lesson (client/src/explain).
const ExplainVideos = lazy(() => import('@/explain/ExplainVideos').then((m) => ({ default: m.ExplainVideos })))
const SectionExplain = lazy(() => import('@/explain/SectionExplain').then((m) => ({ default: m.SectionExplain })))
import { Icon } from '@/components/icon/Icon'
import { EmptyState, LoadingBlock } from '@/components/ui'
import { cn } from '@/lib/utils'
import { useNexusStructure } from '@/lib/lessonSearch'
import { useReaderPanels } from '@/components/reader/panels'
import { PanelLeftClose, PanelRightOpen } from 'lucide-react'
import { DIFFICULTY_LABEL, NOTES_ROUTES, fmtMinutes, useLesson, useSubjectTree } from '@/gate/notes/api'
import { flushScroll, markRead, progressOf, reportScroll, setBookmarked, setCompleted, useNotesProgress } from '@/gate/notes/progress'
import { Crumbs, LessonTree, NotesRoot } from '@/gate/notes/ui'
import { NotesContextProvider, Nodes, type NotesContext } from '@/gate/notes/render/NotesContent'
import { domId } from '@/gate/notes/render/ids'
import type { ChapterSummary, Lesson, LessonPayload, PyqLink } from '@/gate/notes/types'
import { gateApi } from '@/gate/api'
import { questionLink } from '@/gate/shell/links'
import { useScrollSpy, type OutlineItem } from '@/components/reader/outlineSpy'
import { Outline } from '@/components/reader/Outline'
import { EndOfLesson } from '@/components/reader/EndOfLesson'
import { ReadAloud } from '@/components/reader/ReadAloud'
import { ReaderTools } from '@/components/reader/ReaderTools'
import { LanguageMenu } from '@/components/reader/LanguageMenu'
import { LectureButton } from '@/components/reader/LecturePlayer'
import { langInfo, useNotesLang } from '@/gate/notes/lang'
import { LessonHighlights } from '@/components/reader/LessonHighlights'
import { useAuth } from '@/context/AuthContext'
import { useInk } from '@/lib/ink'

// Nexora Ink: the same lesson through the one reader frame (03-learn §E), in its own chunk.
const InkNotesReader = lazy(() => import('./InkNotesReader'))

const BLOCK_LABEL: Record<string, string> = {
  intuition: 'Intuition',
  definition: 'Definition',
  theorem: 'Theorem',
  proof: 'Proof',
  derivation: 'Derivation',
  example: 'Example',
  check: 'Check',
  trick: 'Trick',
  trap: 'Trap',
  table: 'Table',
  summary: 'Summary',
  note: 'Note',
  aside: 'Aside',
}

/** Readable names for every block and heading a PYQ can point at. */
function conceptTitles(lesson: Lesson): Record<string, string> {
  const out: Record<string, string> = {}
  for (const h of lesson.outline) out[h.id] = h.text
  for (const b of lesson.blocks) {
    const kind = BLOCK_LABEL[b.name] ?? b.name
    out[b.id] = b.title ? `${kind}: ${b.title}` : kind
  }
  return out
}

/** GATE notes subject id → its Nexus subject (content/nexus/_hubs.json), where they differ. */
const NEXUS_OF: Record<string, string> = { db: 'dbms', pds: 'c' }

const DIFF = ['', 'Easy', 'Easy-medium', 'Medium', 'Hard', 'Very hard']

/* "PYQs from this lesson": every past question this lesson teaches, with its year, marks and difficulty. */
function LessonPyqs({ links, concepts }: { links: PyqLink[]; concepts: Record<string, string> }) {
  const [diff, setDiff] = useState<Record<string, number | null>>({})
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    let alive = true
    for (const l of links)
      gateApi
        .questionStats(l.id)
        .then((r) => alive && setDiff((d) => ({ ...d, [l.id]: r.stats.difficulty })))
        .catch(() => {})
    return () => {
      alive = false
    }
  }, [open, links])
  return (
    <details className="notes-pyqs" onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}>
      <summary>
        <Icon name="gate" className="size-4" aria-hidden="true" />
        <span>
          PYQs from this lesson <strong>{links.length}</strong>
        </span>
      </summary>
      <ul>
        {links.map((l) => {
          const href = l.embedded ? `#${domId(`pyq-${l.id}`)}` : questionLink(l.id)
          const meta = (
            <>
              <span className="notes-pyq-year">GATE {l.year}</span>
              <span>{l.marks ? `${l.marks} mark${l.marks === 1 ? '' : 's'}` : '—'}</span>
              <span>{l.type}</span>
              <span>{diff[l.id] ? DIFF[diff[l.id]!] : open && !(l.id in diff) ? '…' : 'Difficulty n/a'}</span>
            </>
          )
          return (
            <li key={l.id}>
              {l.embedded ? (
                <a href={href} className="notes-pyq-row">
                  {meta}
                  <span className="notes-pyq-where">in this lesson</span>
                </a>
              ) : (
                <Link to={href} className="notes-pyq-row">
                  {meta}
                  <span className="notes-pyq-where">open in practice</span>
                </Link>
              )}
              {l.tests.length > 0 && <span className="notes-pyq-tests">Tests: {l.tests.map((t) => concepts[t] ?? t).join(' · ')}</span>}
            </li>
          )
        })}
      </ul>
    </details>
  )
}

type ReadStore = { get: () => number; set: (v: number) => void; sub: (f: () => void) => () => void }
function makeReadStore(): ReadStore {
  let v = 0
  const subs = new Set<() => void>()
  return {
    get: () => v,
    set: (n) => {
      if (n === v) return
      v = n
      subs.forEach((f) => f())
    },
    sub: (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
  }
}
const useRead = (s: ReadStore) => useSyncExternalStore(s.sub, s.get, s.get)
function ReadFill({ store, axis }: { store: ReadStore; axis: 'x' | 'y' }) {
  const v = useRead(store)
  return <span style={{ transform: axis === 'x' ? `scaleX(${v / 100})` : `scaleY(${v / 100})` }} />
}
function ReadMeter({ store }: { store: ReadStore }) {
  const v = Math.round(useRead(store))
  return (
    <>
      <span className="nr-toc-meter" aria-label={`${v}% read`} role="img">
        <ReadFill store={store} axis="y" />
      </span>
      <span className="nr-toc-meter-no">{v}%</span>
    </>
  )
}
function ReadLine({ store, minutes }: { store: ReadStore; minutes: number }) {
  const pct = useRead(store)
  return (
    <span>
      {Math.round(pct)}% read
      {pct > 0 && pct < 98 && minutes > 0 && <> · {fmtMinutes(Math.max(1, Math.round(minutes * (1 - pct / 100))))} left</>}
    </span>
  )
}

export default function NotesLessonPage() {
  const { subject = '', lesson = '' } = useParams()
  const lang = useNotesLang()
  const r = useLesson(subject, lesson, lang)
  const tree = useSubjectTree(subject)
  const data = r.data && r.data.lesson.id === lesson ? r.data : null
  const ink = useInk()

  if (r.error && !data) {
    const missing = /404|unknown/i.test(r.error)
    return (
      // A lesson lives in Courses: no GATE frame around it, a way back to its subject.
      <div className="mx-auto w-full max-w-3xl px-4 py-16 md:px-6">
        <h1 className="sr-only">{missing ? 'Lesson not found' : "Couldn't load this lesson"}</h1>
        <EmptyState
          icon={<Icon name="book" className="size-6" />}
          title={missing ? 'Lesson not found' : "Couldn't load this lesson"}
          description={missing ? 'It may have moved or been renamed. Its subject lists every lesson.' : r.error}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to={`/courses/${encodeURIComponent(subject)}`} className="btn-primary">
                Open the subject
              </Link>
              <Link to="/courses" className="btn-secondary">
                All courses
              </Link>
            </div>
          }
        />
      </div>
    )
  }
  if (!data)
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 md:px-6" aria-busy="true" aria-label="Loading lesson">
        <LoadingBlock rows={8} />
      </div>
    )
  if (ink)
    return (
      <Suspense fallback={<LoadingBlock rows={8} />}>
        <InkNotesReader data={data} chapters={tree.data?.chapters ?? null} />
      </Suspense>
    )
  return <Reader data={data} chapters={tree.data?.chapters ?? null} />
}

function Reader({ data, chapters }: { data: LessonPayload; chapters: ChapterSummary[] | null }) {
  const { lesson, subject, chapter, prev, next } = data
  const wanted = useNotesLang()
  const progressMap = useNotesProgress(subject.id)
  const { user } = useAuth()
  const panels = useReaderPanels()
  const p = progressOf(progressMap, subject.id, lesson.id)
  // The subject's home on Learn, and the skill this lesson teaches (from the
  // Nexus map this browser already holds; the tree when it has none yet).
  const nexusId = NEXUS_OF[subject.id] ?? subject.id
  const structure = useNexusStructure()
  const cluster = structure?.clusters.find((c) => c.id === nexusId) ?? null
  const skill = useMemo(() => cluster?.nodes.find((n) => n.ls?.includes(lesson.id)) ?? null, [cluster, lesson.id])
  // Subjects with no Nexus home (or before the map loads) go to their notes page.
  const homeHref = cluster ? `/courses/${nexusId}` : NOTES_ROUTES.subject(subject.id)
  const [treeOpen, setTreeOpen] = useState(false)
  const article = useRef<HTMLElement>(null)
  // Reading position: a tiny store, so only the progress meters re-draw while scrolling (not the lesson).
  const [readPct] = useState(makeReadStore)
  const { hash } = useLocation()
  const [resumeFrom] = useState(() => (p.completed ? 0 : p.scrollPct))

  const ctx = useMemo<NotesContext>(
    () => ({
      subject,
      lessonId: lesson.id,
      practice: data.practice,
      viz: data.viz,
      pyqTopics: lesson.pyq_topics,
      concepts: conceptTitles(lesson),
    }),
    [subject, lesson, data.practice, data.viz],
  )

  // Reading position → progress bar + saved position.
  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      const el = article.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const span = rect.height - window.innerHeight
      const v = span <= 0 ? 100 : Math.max(0, Math.min(100, (-rect.top / span) * 100))
      readPct.set(Math.round(v * 10) / 10)
      reportScroll(subject.id, lesson.id, v)
      // Reaching the end is half of finishing a lesson (docs/courses/PLAN.md §4).
      if (v >= 96) markRead(subject.id, lesson.id)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
      flushScroll(`${subject.id}/${lesson.id}`)
    }
  }, [subject.id, lesson.id])

  // #anchor links (from other lessons or the outline).
  useEffect(() => {
    if (!hash) return
    const id = decodeURIComponent(hash.slice(1))
    const el = document.getElementById(id.startsWith('n-') ? id : domId(id))
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }))
  }, [hash, lesson.id])

  const resume = () => {
    const el = article.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + ((el.offsetHeight - window.innerHeight) * resumeFrom) / 100, behavior: 'smooth' })
  }

  const outline = lesson.outline.filter((h) => h.level <= 3)
  const active = useScrollSpy(outline.map((h) => domId(h.id)))
  const outlineItems: OutlineItem[] = outline.map((h) => ({ id: domId(h.id), text: h.text, level: h.level === 3 ? 3 : 2 }))
  const dots = (chapter && chapters ? chapters.find((c) => c.id === chapter.id)?.lessons ?? [] : []).map((l) => ({
    to: NOTES_ROUTES.lesson(subject.id, l.id),
    title: l.title,
    done: progressOf(progressMap, subject.id, l.id).completed,
    current: l.id === lesson.id,
  }))
  const pyqCount = lesson.pyqLinks.length

  // Done is earned: read to the end and answer the lesson's check questions
  // (CHECKS_TO_FINISH on the server). The button shows what is left; once
  // done it reads "Done" and can be set back to not done.
  const checkIds = Object.keys(data.practice)
  const need = Math.min(checkIds.length, 5)
  const answered = Math.min(need, (p.checked ?? []).filter((q) => checkIds.includes(q)).length)
  const earned = !!p.read && answered >= need
  const left = [!p.read && 'read to the end', answered < need && `${need - answered} more check question${need - answered === 1 ? '' : 's'}`].filter(Boolean).join(' and ')
  const completeBtn = (big?: boolean) =>
    p.completed || earned ? (
      <button
        type="button"
        className={cn('nr-btn', p.completed && 'is-done', !p.completed && 'nr-btn--main', big && 'nr-btn--big')}
        aria-pressed={p.completed}
        onClick={() => void setCompleted(subject.id, lesson.id, !p.completed)}
        title={p.completed ? 'Mark as not done' : 'Mark as done'}
      >
        <Icon name={p.completed ? 'check-circle' : 'check'} className="size-4" aria-hidden="true" />
        {p.completed ? 'Done' : 'Mark as done'}
      </button>
    ) : (
      <span className={cn('nr-btn nr-btn--status', big && 'nr-btn--big')} role="status" title={`To finish: ${left}`}>
        <span className="nr-finish" aria-hidden="true">
          <span className={cn('nr-finish-step', p.read && 'is-on')} />
          {Array.from({ length: need }, (_, i) => (
            <span key={i} className={cn('nr-finish-step', i < answered && 'is-on')} />
          ))}
        </span>
        {big ? `To finish: ${left}` : p.read ? `${answered} of ${need} checks` : 'Read to the end'}
      </span>
    )

  return (
    <div className="nr-page" data-width={panels.width}>
      <NotesRoot color={subject.color}>
        <div className="notes-progress" aria-hidden="true">
          <ReadFill store={readPct} axis="x" />
        </div>
        <div className={cn('nr-layout', panels.left && 'is-tree-hidden', panels.right && 'is-toc-hidden')} data-width={panels.width}>
          {/* Left: the subject's lessons */}
          <nav className="nr-tree" aria-label={`Lessons in ${subject.title}`}>
            {panels.left ? (
              <MiniRail subject={subject.id} chapters={chapters} current={lesson.id} progress={progressMap} onExpand={panels.toggleLeft} />
            ) : (
              <>
                <div className="nr-tree-head">
                  <Link to={NOTES_ROUTES.subject(subject.id)} className="nr-tree-subject">
                    {subject.title}
                  </Link>
                  <button type="button" className="nr-icon" onClick={panels.toggleLeft} aria-label="Fold the lesson list" title="Fold the lesson list  [">
                    <PanelLeftClose className="size-4" aria-hidden="true" />
                  </button>
                </div>
                {chapters ? <LessonTree subject={subject.id} chapters={chapters} current={lesson.id} progress={progressMap} /> : <LoadingBlock rows={3} />}
              </>
            )}
          </nav>

          {/* Centre: the lesson */}
          <div className="nr-main">
            <div className="nr-bar">
              <Crumbs
                items={[
                  { label: 'Courses', to: '/courses' },
                  { label: subject.title, to: homeHref },
                  { label: `Chapter ${chapter.n}` },
                ]}
              />
              <span className="nr-bar-links">
                {cluster && (
                  <Link to={skill ? `/courses/${nexusId}/skill/${skill.id}?card=1` : `/courses/${nexusId}?view=contents`} className="nr-bar-link" title={skill ? `The skill this lesson teaches: ${skill.n}` : undefined}>
                    <Icon name="nexus" className="size-3.5" aria-hidden="true" /> {skill ? 'Skill' : 'Skills'}
                  </Link>
                )}
                {/* Hold the Skill link's room until the map arrives, so the bar does not wrap later and push the lesson down (CLS). */}
                {!structure && (
                  <span className="nr-bar-link invisible" aria-hidden="true">
                    <Icon name="nexus" className="size-3.5" aria-hidden="true" /> Skill
                  </span>
                )}
                <Link to={`/gate/practice?subject=${encodeURIComponent(subject.id)}`} className="nr-bar-link">
                  <Icon name="practice" className="size-3.5" aria-hidden="true" /> Practice
                </Link>
              </span>
            </div>
            <details className="notes-tree-mobile" open={treeOpen} onToggle={(e) => setTreeOpen((e.target as HTMLDetailsElement).open)}>
              <summary>
                <Icon name="list" className="size-4" aria-hidden="true" /> Lessons in {subject.title}
              </summary>
              {chapters && <LessonTree subject={subject.id} chapters={chapters} current={lesson.id} progress={progressMap} onNavigate={() => setTreeOpen(false)} />}
            </details>

            <header className="nr-head">
              <p className="nr-kicker">
                Chapter {chapter.n} · {chapter.title}
              </p>
              {/* This lesson's place in its chapter: every lesson, finished ones lit. */}
              <ChapterTrail subject={subject.id} lesson={lesson.id} dotsOnly />
              <h1 className="nr-title">{lesson.title}</h1>
              <div className="nr-meta">
                <span>{fmtMinutes(lesson.est_minutes)}</span>
                <span>{DIFFICULTY_LABEL[lesson.difficulty]}</span>
                {lesson.viz.length > 0 && <span>{lesson.viz.length === 1 ? '1 animation' : `${lesson.viz.length} animations`}</span>}
                {lesson.practice.length > 0 && <span>{lesson.practice.length === 1 ? '1 question' : `${lesson.practice.length} questions`}</span>}
                {pyqCount > 0 && <span>{pyqCount} past questions</span>}
                <span className="nr-meta-actions">
                  <button
                    type="button"
                    className={cn('nr-icon', p.bookmarked && 'is-on')}
                    aria-pressed={p.bookmarked}
                    aria-label={p.bookmarked ? 'Remove bookmark' : 'Bookmark this lesson'}
                    title={p.bookmarked ? 'Bookmarked' : 'Bookmark'}
                    onClick={() => setBookmarked(subject.id, lesson.id, !p.bookmarked)}
                  >
                    <Icon name="bookmark" className="size-4" aria-hidden="true" />
                  </button>
                  <LessonHighlights target={article} subject={subject.id} lesson={lesson.id} enabled={!!user} />
                  <LectureButton
                    subject={subject.id}
                    lesson={lesson.id}
                    title={lesson.title}
                    // The reading language first, when the lesson has a lecture in it.
                    available={[...(data.lectures ?? [])].sort((a, b) => Number(b === data.lang) - Number(a === data.lang))}
                    article={article}
                  />
                  <ReadAloud target={article} />
                  <LanguageMenu available={data.languages ?? ['en']} />
                  <ReaderTools />
                  {completeBtn()}
                </span>
              </div>
              {lesson.prerequisites.length > 0 && (
                <p className="nr-prereq">
                  Before this:{' '}
                  {lesson.prerequisites.map((pr, i) => (
                    <span key={pr.id}>
                      {i > 0 && ', '}
                      <Link to={NOTES_ROUTES.lesson(pr.subject, pr.id)}>{pr.title}</Link>
                    </span>
                  ))}
                </p>
              )}
              {resumeFrom > 3 && resumeFrom < 97 && (
                <button type="button" className="notes-resume" onClick={resume}>
                  <Icon name="play" className="size-3.5" aria-hidden="true" /> Continue where you left off ({resumeFrom}%)
                </button>
              )}
            </header>

            {wanted !== 'en' && data.lang !== wanted && (
              <p className="nr-lang-note" role="status">
                This lesson isn't in {langInfo(wanted).label} yet, so it's shown in English. More lessons are being translated.
              </p>
            )}
            {data.lesson.stale && <p className="nr-lang-note">The English lesson was updated after this translation; a few lines may differ until it is refreshed.</p>}
            <article ref={article} className="notes-paper" aria-label={lesson.title} lang={langInfo(data.lang ?? 'en').htmlLang}>
              <div className="notes-prose">
                <NotesContextProvider value={ctx}>
                  <Nodes nodes={lesson.body} />
                </NotesContextProvider>
              </div>
            </article>
            {user && (
              <Suspense fallback={null}>
                <SectionExplain
                  root={article}
                  kind="lesson"
                  base={`${subject.id}/${lesson.id}`}
                  about={`${subject.title} · ${lesson.title}`}
                  sections={lesson.outline.filter((h) => h.level === 2).map((h) => ({ dom: domId(h.id), key: h.id, text: h.text }))}
                />
              </Suspense>
            )}

            {pyqCount > 0 && (
              <section className="nr-pyqs" aria-label="Past questions from this lesson">
                <LessonPyqs links={lesson.pyqLinks} concepts={ctx.concepts ?? {}} />
              </section>
            )}

            {user && (
              <Suspense fallback={null}>
                <ExplainVideos kind="lesson" target={`${subject.id}/${lesson.id}`} about={`${subject.title} · ${lesson.title}`} />
              </Suspense>
            )}

            <div className="nr-done">{completeBtn(true)}</div>

            <EndOfLesson
              label={`Chapter ${chapter.n}`}
              next={
                next
                  ? { to: NOTES_ROUTES.lesson(subject.id, next.id), title: next.title }
                  : { to: homeHref, title: `Back to ${subject.title}`, kicker: 'Finished' }
              }
              prev={prev ? { to: NOTES_ROUTES.lesson(subject.id, prev.id), title: prev.title } : null}
              dots={dots}
            />
          </div>

          {/* Right: on this page (folds to a strip with the reading meter) */}
          <aside className={cn('nr-toc', panels.right && 'is-folded')} aria-label="On this page">
            {panels.right ? (
              <div className="nr-toc-mini">
                <button type="button" className="nr-icon" onClick={panels.toggleRight} aria-label="Show On this page" title="Show On this page  ]">
                  <PanelRightOpen className="size-4" aria-hidden="true" />
                </button>
                <ReadMeter store={readPct} />
              </div>
            ) : (
            <>
            <Outline items={outlineItems} active={active} onFold={panels.toggleRight} />
            <div className="nr-toc-progress">
              <span className="nr-toc-bar" aria-hidden="true">
                <ReadFill store={readPct} axis="x" />
              </span>
              <ReadLine store={readPct} minutes={lesson.est_minutes} />
            </div>
            {pyqCount > 0 && (
              <a href="#lesson-pyqs" className="nr-toc-link" onClick={(e) => {
                e.preventDefault()
                document.querySelector('.nr-pyqs')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                const d = document.querySelector<HTMLDetailsElement>('.nr-pyqs details')
                if (d) d.open = true
              }}>
                <Icon name="gate" className="size-3.5" aria-hidden="true" /> {pyqCount} past questions
              </a>
            )}
            </>
            )}
          </aside>
        </div>
      </NotesRoot>
    </div>
  )
}

/**
 * The lesson list, collapsed: one ring per chapter (filled by how much of it
 * is done) and, under the current chapter, a dot per lesson. Every mark is a
 * link with its title on hover, so the subject stays one click away.
 */
function MiniRail({
  subject,
  chapters,
  current,
  progress,
  onExpand,
}: {
  subject: string
  chapters: ChapterSummary[] | null
  current: string
  progress: ReturnType<typeof useNotesProgress>
  onExpand: () => void
}) {
  return (
    <div className="nr-mini">
      <button type="button" className="nr-icon" onClick={onExpand} aria-label="Show the lesson list" title="Show lessons">
        <Icon name="list" className="size-4" aria-hidden="true" />
      </button>
      <ol>
        {(chapters ?? []).map((ch) => {
          const done = ch.lessons.filter((l) => progressOf(progress, subject, l.id).completed).length
          const here = ch.lessons.some((l) => l.id === current)
          const frac = ch.lessons.length ? done / ch.lessons.length : 0
          // A chapter still being written has no lesson to open.
          if (!ch.lessons.length) {
            return (
              <li key={ch.id}>
                <span className="nr-mini-ch is-soon" title={`Chapter ${ch.n}: ${ch.title} (being written)`} aria-label={`Chapter ${ch.n}: ${ch.title}, being written`}>
                  <span>{ch.n}</span>
                </span>
              </li>
            )
          }
          return (
            <li key={ch.id}>
              <Link
                to={NOTES_ROUTES.lesson(subject, (ch.lessons.find((l) => !progressOf(progress, subject, l.id).completed) ?? ch.lessons[0]).id)}
                className={cn('nr-mini-ch', here && 'is-here')}
                title={`Chapter ${ch.n}: ${ch.title} (${done}/${ch.lessons.length} done)`}
                aria-label={`Chapter ${ch.n}: ${ch.title}, ${done} of ${ch.lessons.length} done`}
                style={{ ['--p' as string]: `${Math.round(frac * 100)}%` }}
              >
                <span>{ch.n}</span>
              </Link>
              {here && (
                <span className="nr-mini-lessons">
                  {ch.lessons.map((l) => (
                    <Link
                      key={l.id}
                      to={NOTES_ROUTES.lesson(subject, l.id)}
                      className={cn('nr-mini-dot', l.id === current && 'is-current', progressOf(progress, subject, l.id).completed && 'is-done')}
                      title={l.title}
                      aria-label={l.title}
                      aria-current={l.id === current ? 'page' : undefined}
                    />
                  ))}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
