/*
  The subject page under Nexora Ink (docs/redesign/03-learn.md §D; template
  T2 Book): a subject as a book. The header (title, one line, the "⋯" menu),
  the reading line with the one primary (Start or Continue), and the tabs
  Lessons · Map · Questions · Skills · Plan · Leaderboard, each at its own
  address (?view=…; old names contents, board and ranks still open theirs).
  The chapter web (what each chapter needs first) is the Map tab, never above
  the tabs; no rank seal or bloom. A skill (/skill/<node>) is its own
  page (InkSkill, §F). The Lessons tab opens on the hero (SubjectHero: your
  progress ring, the next lesson, the subject's weight in GATE) and the
  chapters as cards (docs/redesign/polish/research/subject-pages.md).
*/
import { subjectLanguageHref } from '@/pages/learn-ink/languages/slugs'
import { useCrumbs } from '@/components/shell/crumbsStore'
import { lazy, Suspense, useEffect, useMemo, useRef } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { SubjectSkeleton } from './SubjectSkeleton'
import { BookTemplate } from '@/components/page/templates'
import { ErrorRow } from '@/components/page/ErrorRow'
import { DropdownMenuItem } from '@/components/sc/dropdown-menu'
import { ChapterFold, ChapterFoldSkeleton, IndexRow, ReadingLine, useRowKeys } from '@/components/learn-kit'
import { useAgentPageContext } from '@/context/AgentContext'
import { useVoiceAction } from '@/voice/actions/useVoiceAction'
import { subjectHref } from '@/components/nexus/course'
import { useCourseTree } from '@/components/courses/tree'
import { SubjectArt, hueFor } from '@/components/ink/SubjectArt'
import { QuestionBank } from '@/gate/notes/QuestionBank'
import { useBook } from './useBook'
import { useSubject, useSubjectRoute, type SubjectData } from './useSubject'
import { bookLine, chapterFacts, lessonFacts, lessonState, nextLesson, tabFrom, tabSearch, tabsFor, TAB_LABEL, type BookChapter, type SubjectTab } from './subjectData'
import { SubjectHero, SubjectRail } from './SubjectHero'
import { PlanTab } from './PlanTab'
import { BoardTab } from './BoardTab'
import { BeyondGallery } from './BeyondGallery'
import { CourseFigure } from './CourseFigure'
import './subject.css'

const InkSkill = lazy(() => import('./InkSkill'))
// The chapter web (Map tab) loads only when it is opened.
const SubjectWeb = lazy(() => import('@/components/courses/SubjectWeb').then((m) => ({ default: m.SubjectWeb })))

const TAB_KEY = (id: string) => `nx.subject.tab.${id}`
function remembered(id: string): string | null {
  try {
    return localStorage.getItem(TAB_KEY(id))
  } catch {
    return null
  }
}

export default function InkSubject() {
  const { subject, node } = useSubjectRoute()
  const data = useSubject(subject)
  if (!subject) return <Navigate to="/courses" replace />
  if (data.unknown) return <Navigate to="/courses" replace />
  if (node)
    return (
      <Suspense fallback={<SubjectSkeleton />}>
        <InkSkill subject={subject} node={node} data={data} />
      </Suspense>
    )
  return <SubjectBook subject={subject} data={data} />
}


const firstLineOf = (d: string) => d.split(/(?<=\.)\s/)[0] ?? ''

function SubjectBook({ subject, data }: { subject: string; data: SubjectData }) {
  const { nexus, cluster, isDsa, notesId } = data
  const location = useLocation()
  const navigate = useNavigate()
  const hasBook = isDsa || !!notesId
  const tree = useCourseTree()
  // The subject's own picture beside its title, in its family's hue (as on the Courses cards).
  const art = <SubjectArt id={subject} hue={hueFor(cluster?.stream ?? tree.data?.subjects.find((x) => x.id === subject)?.stream ?? 'core-cs')} size={56} />
  const webChapters = tree.data?.subjects.find((x) => x.id === subject)?.chapters.length ?? 0
  const offered = { lessons: hasBook, questions: !!notesId, map: webChapters >= 2 }
  const view = new URLSearchParams(location.search).get('view')
  const tab = tabFrom(view, offered, remembered(subject))
  const book = useBook(isDsa, notesId)
  const line = useMemo(() => bookLine(book.chapters), [book.chapters])
  const panel = useRef<HTMLDivElement>(null)

  // Remember the tab the member chose (an address with ?view=); used only when the address has none.
  useEffect(() => {
    if (!view || !data.notesKnown) return
    try {
      localStorage.setItem(TAB_KEY(subject), tab)
    } catch {
      /* private mode */
    }
  }, [subject, tab, view, data.notesKnown])

  // A deep link to a tab shows it: the tab panel in view and focused (D0).
  const deep = useRef(!!view)
  useEffect(() => {
    const el = panel.current
    if (!deep.current || !nexus || !el) return
    deep.current = false
    el.focus({ preventScroll: true })
    // Bring the tab bar up under the top bar, the header's last row still on screen.
    const head = document.querySelector<HTMLElement>('.sj [data-ui="page-header"]')
    const bottom = head ? head.getBoundingClientRect().bottom + window.scrollY : el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: Math.max(0, bottom - 112) })
  }, [nexus, data.notesKnown])

  const name = nexus?.subject?.name ?? cluster?.name ?? ''
  // The trail names the subject in full ("Courses › Discrete Mathematics", not "DM").
  useCrumbs(name ? [{ label: name }] : null)
  const nodes = useMemo(() => nexus?.nodes ?? [], [nexus])
  const skills = useMemo(() => {
    const mastered = nodes.filter((n) => n.completed).length
    const next = nodes.find((n) => n.unlocked && !n.completed && n.progress > 0) ?? nodes.find((n) => !n.completed) ?? null
    return { mastered, total: nodes.length, next }
  }, [nodes])

  const go = (t: SubjectTab) => navigate({ search: tabSearch(t, location.search) }, { replace: true })
  // One Lessons tab (the old "skills" words still open it).
  useVoiceAction({ id: 'subject.lessons', title: 'Open the lessons', group: 'Subject', say: { en: ['open the lessons', 'show the lessons', 'open the skills', 'show the skills'], hi: ['लेसन खोलो', 'स्किल्स खोलो'] }, risk: 'safe', run: () => go(offered.lessons ? 'lessons' : 'skills') })

  useAgentPageContext({
    label: name || 'Subject',
    visibleText: nexus ? `Subject page: ${name}. ${line.total ? `${line.done} of ${line.total} lessons done.` : ''} ${skills.mastered} of ${skills.total} skills mastered.` : undefined,
  })

  // Wait for the notes list before drawing the tabs, so a subject never opens on the wrong one.
  // ?view=map waits for the Courses tree too, so it never lands on another tab first.
  if (!nexus || !data.notesKnown || (view === 'map' && tree.loading)) {
    if (data.error) {
      return (
        <div className="tpl tpl-book sj">
          <ErrorRow message={`Couldn't load this subject. ${data.error}`} onRetry={data.refetch} />
        </div>
      )
    }
    return <SubjectSkeleton />
  }

  // Nothing written yet: the page says so and shows nothing made up (owner, 2026-12-18). Its past GATE
  // questions are real, so they stay one click away.
  if (!hasBook) {
    const pyq = cluster?.gate?.pyq ?? null
    // A language is taught in the programming languages course, not here.
    const taught = subjectLanguageHref(nexus.subject?.id ?? '')
    return (
      <BookTemplate className="sj" header={<PageHeader title={name} art={art} fact={firstLineOf(nexus.subject?.description ?? '') || undefined} />}>
        <div className="pm-card sj-soon" data-area="learn">
          {!taught && <span className="sj-soon-badge">Coming soon</span>}
          <p className="sj-soon-title">{taught ? `${name} is part of the programming languages course.` : `The lessons for ${name} are being written.`}</p>
          <p className="sj-soon-line">{taught ? `Every idea step by step, with each example in ${name}.` : 'They will appear here, chapter by chapter, as each one is finished.'}</p>
          <div className="sj-soon-acts">
            {taught && (
              <Link to={taught} className="sj-soon-link">
                Open {name}
              </Link>
            )}
            {pyq && (
              <Link to={`/gate/practice?subject=${encodeURIComponent(pyq)}`} className="sj-soon-link">
                Practise its past GATE questions
              </Link>
            )}
            <Link to="/courses" className="sj-soon-link">
              See the courses that are ready
            </Link>
          </div>
        </div>
      </BookTemplate>
    )
  }

  const tabs = tabsFor(offered).map((t) => ({ label: TAB_LABEL[t], to: tabSearch(t, location.search), current: t === tab }))
  const description = nexus.subject?.description ?? ''
  const firstLine = description.split(/(?<=\.)\s/)[0] ?? ''
  const hasPyq = !!cluster?.gate?.pyq
  const subjRef = { id: subject, engine: isDsa ? ('dsa' as const) : null }

  // The reading line: lessons when the subject has them, else skills (D0 states).
  const reading = hasBook ? (
    book.loading ? (
      <ReadingLine done={0} total={0} loading />
    ) : (
      <ReadingLine
        done={line.done}
        total={line.total}
        next={line.next}
        nextMinutes={line.nextMinutes}
        hours={line.hours}
        to={line.to}
        signedOut={!data.signedIn}
        finishedExtra={notesId ? 'Review your answers in the Questions tab' : undefined}
      />
    )
  ) : (
    <ReadingLine
      done={skills.mastered}
      total={skills.total}
      unit="lessons"
      next={skills.next?.name}
      to={skills.next ? subjectHref(subjRef, skills.next.id) : undefined}
      signedOut={!data.signedIn}
    />
  )

  // The rail beside the chapters (GATE weight); drawn under the progress card below 1024px.
  const rail =
    tab === 'lessons' && hasBook ? (
      <SubjectRail
        signedIn={data.signedIn}
        pyq={cluster?.gate?.pyq ?? null}
        exam={cluster?.gate?.syllabus === 'gate-da' ? 'DA' : 'CSE'}
      />
    ) : undefined

  const menu = (
    <>
      {notesId && <DropdownMenuItem onClick={() => go('questions')}>Search questions</DropdownMenuItem>}
      {hasPyq && <DropdownMenuItem onClick={() => navigate(`/gate/practice?subject=${encodeURIComponent(cluster!.gate!.pyq!)}`)}>Past GATE questions</DropdownMenuItem>}
      {(subject === 'sql' || subject === 'dbms') && <DropdownMenuItem onClick={() => navigate('/learn/sql-editor')}>SQL editor</DropdownMenuItem>}
      {isDsa && <DropdownMenuItem onClick={() => navigate('/problems')}>Practice problems</DropdownMenuItem>}
      <DropdownMenuItem onClick={() => (offered.map ? go('map') : navigate('/courses?view=map'))}>Show map</DropdownMenuItem>
      <DropdownMenuItem onClick={() => go('plan')}>Today's plan</DropdownMenuItem>
    </>
  )

  return (
    <BookTemplate
      className="sj"
      rail={rail}
      header={
        <>
          <PageHeader title={name} art={art} fact={firstLine || undefined} menu={menu} tabs={tabs} />
          {tab !== 'lessons' && reading}
        </>
      }
    >
      <div ref={panel} tabIndex={-1} className="sj-panel" role="region" aria-label={TAB_LABEL[tab]}>
        <h2 className="sr-only">{TAB_LABEL[tab]}</h2>
        {tab === 'lessons' ? (
          <>
            {!book.loading && !book.error && book.chapters.length > 0 && <SubjectHero chapters={book.chapters} signedIn={data.signedIn} />}
            {rail && <div className="sj-rail-inline">{rail}</div>}
            {book.chapters.length > 0 && <CourseFigure subject={subject} chapters={book.chapters} />}
            <LessonsTab subject={subject} chapters={book.chapters} loading={book.loading} error={book.error} retry={book.retry} />
            <BeyondGallery subject={subject} chapters={book.chapters} />
          </>
        ) : tab === 'map' ? (
          <div className="sj-map">
            <p className="sj-map-lead">Each chapter after the ones it needs first. Open a chapter to start where you left off.</p>
            <Suspense fallback={<p className="sj-map-lead">Drawing the chapters…</p>}>
              <SubjectWeb subjectId={subject} />
            </Suspense>
          </div>
        ) : tab === 'questions' && notesId ? (
          <div className="sj-bank">
            <QuestionBank subject={notesId} />
          </div>

        ) : tab === 'plan' ? (
          <PlanTab subject={subject} name={name} subjRef={subjRef} nodes={nodes} insights={data.insights} examDate={data.examDate} signedIn={data.signedIn} />
        ) : (
          <BoardTab subject={subject} />
        )}
      </div>
    </BookTemplate>
  )
}

/** D1: the numbered contents, one fold per chapter; DSA and notes look the same. */
function LessonsTab({ subject, chapters, loading, error, retry }: { subject: string; chapters: BookChapter[]; loading: boolean; error: string | null; retry: () => void }) {
  const list = useRef<HTMLDivElement>(null)
  useRowKeys(list)
  const next = nextLesson(chapters)
  if (error) return <ErrorRow message="Couldn't load the lessons." onRetry={retry} />
  if (loading) return <ChapterFoldSkeleton />
  return (
    <div ref={list} className="sj-book">
      {chapters.map((c) => {
        const open = c.lessons.filter((l) => l.href)
        const done = open.filter((l) => l.done).length
        const current = !!next && c.lessons.some((l) => l.id === next.id)
        return (
          <ChapterFold key={c.id} subject={`subject:${subject}`} id={c.id} n={String(c.n)} title={c.title} done={done} total={open.length} current={current} writing={!open.length} facts={chapterFacts(c)} meter>
            <ol className="lk-index">
              {c.lessons.map((l, i) => {
                const state = lessonState(l, next)
                return (
                  <IndexRow
                    key={l.id}
                    n={`${c.n}.${i + 1}`}
                    title={l.title}
                    to={l.href ?? undefined}
                    muted={!l.href}
                    facts={lessonFacts(l)}
                    state={state}
                    stateFact={l.pages && l.read ? `${l.read} of ${l.pages} pages read` : undefined}
                  />
                )
              })}
            </ol>
          </ChapterFold>
        )
      })}
    </div>
  )
}

