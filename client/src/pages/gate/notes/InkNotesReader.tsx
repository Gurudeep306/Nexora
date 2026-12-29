/*
  A written lesson under Nexora Ink (docs/redesign/03-learn.md §E): the same
  data as the classic reader (NotesLessonPage.tsx) drawn through ReaderFrame.
  Kept: reading position (reportScroll / markRead / flushScroll), the scroll
  spy, highlights, Listen, the lecture, languages, section Explain marks,
  members' videos, past questions and "done only when earned".
*/
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MoreHorizontal } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Icon } from '@/components/icon/Icon'
import { useToast } from '@/components/ui'
import { EndBlock, TimeLeft, minutesLeft, readingPace, type LearnState } from '@/components/learn-kit'
import { ReaderFrame } from '@/components/reader/ink/ReaderFrame'
import { useMeasureRead, useReadShare, type ReadStore } from '@/components/reader/ink/readStore'
import { LessonRail, type RailGroup } from '@/components/reader/ink/LessonRail'
import { LessonHead } from '@/components/reader/ink/LessonHead'
import { InkOutline } from '@/components/reader/ink/InkOutline'
import { useFocusMode } from '@/components/reader/ink/focus'
import { hasOutline, sectionPlace, wordCount, wordsAhead, type OutlineEntry } from '@/components/reader/ink/readerLogic'
import { useScrollSpy } from '@/components/reader/outlineSpy'
import { ReadAloud } from '@/components/reader/ReadAloud'
import { LanguageMenu } from '@/components/reader/LanguageMenu'
import { LectureButton } from '@/components/reader/LecturePlayer'
import { LessonHighlights } from '@/components/reader/LessonHighlights'
import { useNexusStructure } from '@/lib/lessonSearch'
import { NOTES_ROUTES, lessonHref } from '@/gate/notes/api'
import { flushScroll, markRead, progressOf, reportScroll, setBookmarked, setCompleted, useNotesProgress } from '@/gate/notes/progress'
import { NotesContextProvider, Nodes, type NotesContext } from '@/gate/notes/render/NotesContent'
import { domId } from '@/gate/notes/render/ids'
import { langInfo, useNotesLang } from '@/gate/notes/lang'
import type { ChapterSummary, Lesson, LessonPayload, LessonSummary, NotesSubject, PyqLink } from '@/gate/notes/types'
// The notes blocks' own rules (tables, worked examples, definitions); the reader frame adds the Ink layer.
import '@/gate/notes/notes.css'
import { questionLink } from '@/gate/shell/links'
import { useAuth } from '@/context/AuthContext'

const ExplainVideos = lazy(() => import('@/explain/ExplainVideos').then((m) => ({ default: m.ExplainVideos })))
const SectionExplain = lazy(() => import('@/explain/SectionExplain').then((m) => ({ default: m.SectionExplain })))

const BLOCK_LABEL: Record<string, string> = {
  why: 'Why it exists', terms: 'Words you need', world: 'Where you meet it', intuition: 'Intuition', definition: 'Definition', theorem: 'Theorem', proof: 'Proof', derivation: 'Derivation',
  example: 'Example', check: 'Check', trick: 'Trick', trap: 'Trap', table: 'Table', machine: 'Animation', strings: 'Animation', pattern: 'Animation', summary: 'Summary', note: 'Note', aside: 'Aside',
}
function conceptTitles(lesson: Lesson): Record<string, string> {
  const out: Record<string, string> = {}
  for (const h of lesson.outline) out[h.id] = h.text
  for (const b of lesson.blocks) {
    const kind = BLOCK_LABEL[b.name] ?? b.name
    out[b.id] = b.title ? `${kind}: ${b.title}` : kind
  }
  return out
}
/** GATE notes subject id → its Nexus subject, where they differ. */
const NEXUS_OF: Record<string, string> = { db: 'dbms', pds: 'c' }
/** The notes' three difficulty names on the meter's five-step scale. */
const LEVEL = { basic: 1, core: 3, advanced: 5 } as const

/** `home`: the subject whose chapter shows this lesson, when it isn't the lesson's own (SQL inside Databases). */
export default function InkNotesReader({ data, chapters, home }: { data: LessonPayload; chapters: ChapterSummary[] | null; home?: NotesSubject }) {
  const { lesson, subject } = data
  const course = home ?? subject
  const isHere = (l: LessonSummary) => l.id === lesson.id && (l.subject ?? course.id) === subject.id
  const all = (chapters ?? []).flatMap((c) => c.lessons)
  const found = all.findIndex(isHere)
  const chapter = (home && chapters?.find((c) => c.lessons.some(isHere))) || data.chapter
  // From the list on the left, so a chapter of another subject's lessons is walked through like any other.
  const step = (by: 1 | -1) => (found >= 0 && all[found + by] ? { to: lessonHref(course.id, all[found + by]), title: all[found + by].title } : undefined)
  const own = (l: LessonPayload['next']) => (l && found < 0 ? { to: NOTES_ROUTES.lesson(subject.id, l.id), title: l.title } : undefined)
  const next = step(1) ?? own(data.next)
  const prev = step(-1) ?? own(data.prev)
  const wanted = useNotesLang()
  const progressMap = useNotesProgress(all.some((l) => l.subject) ? '*' : subject.id)
  const { user } = useAuth()
  const toast = useToast()
  const p = progressOf(progressMap, subject.id, lesson.id)
  const nexusId = NEXUS_OF[course.id] ?? course.id
  const structure = useNexusStructure()
  const cluster = structure?.clusters.find((c) => c.id === nexusId) ?? null
  const homeHref = cluster ? `/courses/${nexusId}` : NOTES_ROUTES.subject(course.id)
  const prose = useRef<HTMLDivElement>(null)
  const { hash } = useLocation()
  const [resumeFrom] = useState(() => (p.completed ? 0 : p.scrollPct))
  const focus = useFocusMode(prose, lesson.id)

  const ctx = useMemo<NotesContext>(
    () => ({ subject, lessonId: lesson.id, practice: data.practice, solves: data.solves, viz: data.viz, machines: data.machines, strings: data.strings, patterns: data.patterns, regex: data.regex, pyqTopics: lesson.pyq_topics, pyqLinks: lesson.pyqLinks, concepts: conceptTitles(lesson) }),
    [subject, lesson, data.practice, data.solves, data.viz, data.machines, data.strings, data.patterns, data.regex],
  )

  // Reading position → the top line, time left and the saved place.
  const read = useMeasureRead(
    prose,
    (v) => {
      reportScroll(subject.id, lesson.id, v * 100)
      if (v >= 0.96) markRead(subject.id, lesson.id)
    },
    lesson.id,
  )
  useEffect(() => () => flushScroll(`${subject.id}/${lesson.id}`), [subject.id, lesson.id])

  // #anchor links from other lessons and the outline.
  useEffect(() => {
    if (!hash) return
    const id = decodeURIComponent(hash.slice(1))
    const el = document.getElementById(id.startsWith('n-') ? id : domId(id))
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }))
  }, [hash, lesson.id])

  const outline: OutlineEntry[] = lesson.outline.filter((h) => h.level === 2 || h.level === 3).map((h) => ({ id: domId(h.id), text: h.text, level: h.level === 3 ? 3 : 2 }))
  const active = useScrollSpy(outline.map((h) => h.id))
  const pyqCount = lesson.pyqLinks.length
  const figures = lesson.viz.length + (lesson.machines?.length ?? 0) + (lesson.strings?.length ?? 0) + (lesson.patterns?.length ?? 0) + (lesson.regex?.length ?? 0)

  // Done is earned: read to the end and answer the lesson's checks (the server decides).
  const checkIds = [...Object.keys(data.practice), ...Object.keys(data.solves ?? {})]
  const answered = (p.checked ?? []).filter((q) => checkIds.includes(q)).length

  // Words in the lesson, counted once it is drawn (for time left).
  const [words, setWords] = useState(0)
  useEffect(() => {
    setWords(wordCount(prose.current?.textContent ?? ''))
  }, [lesson.id, data.lang])

  const copyLink = () => {
    const url = `${location.origin}${location.pathname}${location.search}${active ? `#${active}` : ''}`
    void navigator.clipboard?.writeText(url).then(() => toast.done('Link copied'), () => toast.error("Couldn't copy the link"))
  }

  const groups: RailGroup[] = (chapters ?? []).map((ch) => {
    const done = ch.lessons.filter((l) => progressOf(progressMap, l.subject ?? course.id, l.id).completed).length
    return {
      id: ch.id,
      n: String(ch.n),
      title: ch.title,
      done,
      total: ch.lessons.length,
      current: ch.id === chapter.id,
      writing: ch.lessons.length === 0,
      rows: ch.lessons.map((l, i) => {
        const lp = progressOf(progressMap, l.subject ?? course.id, l.id)
        const state: LearnState = lp.completed ? 'done' : lp.scrollPct > 3 ? 'part' : 'none'
        return { to: lessonHref(course.id, l), n: `${ch.n}.${i + 1}`, title: l.title, state, current: isHere(l) }
      }),
    }
  })
  const doneAll = all.filter((l) => progressOf(progressMap, l.subject ?? course.id, l.id).completed).length
  const at = Math.max(0, found)

  const signedIn = !!user
  const tools = (
    <div className="lk-tools rf-tools" role="toolbar" aria-label="Lesson tools">
      <ReadAloud target={prose} />
      <LessonHighlights target={prose} subject={subject.id} lesson={lesson.id} enabled={signedIn} />
      {signedIn && (
        <Button variant="ghost" size="sm" aria-pressed={p.bookmarked} onClick={() => setBookmarked(subject.id, lesson.id, !p.bookmarked)}>
          {p.bookmarked ? 'Saved' : 'Save'}
        </Button>
      )}
      <LectureButton
        subject={subject.id}
        lesson={lesson.id}
        title={lesson.title}
        available={[...(data.lectures ?? [])].sort((a, b) => Number(b === data.lang) - Number(a === data.lang))}
        article={prose}
      />
      <LanguageMenu available={data.languages ?? ['en']} />
      <MoreMenu
        focus={focus.on}
        onFocus={focus.toggle}
        onCopy={copyLink}
        practiseHref={`/gate/practice?subject=${encodeURIComponent(subject.id)}`}
      />
    </div>
  )

  return (
    <ReaderFrame
      railLabel={`Lessons in ${course.title}`}
      rail={
        <LessonRail
          head={{ title: course.title, to: homeHref }}
          progress={all.length ? `${doneAll} of ${all.length} lessons done` : undefined}
          foldKey={course.id}
          groups={groups}
        />
      }
      railPlace={all.length > 1 ? at / (all.length - 1) : 0}
      toc={
        hasOutline(outline) ? (
          <InkOutline items={outline} active={active} after={pyqCount > 0 ? <a href="#lesson-pyqs">Past GATE questions ({pyqCount}) →</a> : undefined} />
        ) : null
      }
      read={read}
      focus={focus.on}
      place={all.length ? `${at + 1} / ${all.length}` : undefined}
      timeLeft={<LessonTimeLeft read={read} words={words} figures={figures} checks={Math.max(0, Math.min(checkIds.length, 5) - answered)} place={sectionPlace(outline, active)} />}
    >
      <LessonHead
        crumb={
          <>
            <Link to={homeHref}>{course.title}</Link> · Chapter {chapter.n} · {chapter.title}
          </>
        }
        title={lesson.title}
        meta={{ minutes: lesson.est_minutes, checks: lesson.practice.length + (lesson.solves?.length ?? 0), figures, past: pyqCount }}
        difficulty={LEVEL[lesson.difficulty as keyof typeof LEVEL]}
        before={lesson.prerequisites.map((pr) => {
          const listed = all.find((l) => l.id === pr.id && (l.subject ?? course.id) === pr.subject)
          return { to: listed ? lessonHref(course.id, listed) : NOTES_ROUTES.lesson(pr.subject, pr.id), title: pr.title }
        })}
        tools={tools}
        notes={
          <>
            {wanted !== 'en' && data.lang !== wanted && (
              <p className="rf-note" role="status">
                This lesson isn't in {langInfo(wanted).label} yet, so it's shown in English.
              </p>
            )}
            {data.lesson.stale && <p className="rf-note">The English lesson was updated after this translation; a few lines may differ.</p>}
          </>
        }
      />

      {resumeFrom > 3 && resumeFrom < 97 && (
        <button
          type="button"
          className="rf-resume"
          onClick={() => {
            const el = prose.current
            if (!el) return
            const top = el.getBoundingClientRect().top + window.scrollY
            window.scrollTo({ top: top + ((el.offsetHeight - window.innerHeight) * resumeFrom) / 100 })
          }}
        >
          <Icon name="play" className="size-4" aria-hidden="true" />
          <span>
            <b>Continue where you left off</b> · {Math.round(resumeFrom)}% through
          </span>
        </button>
      )}

      <div ref={prose} className="rf-prose notes-prose" lang={langInfo(data.lang ?? 'en').htmlLang}>
        <NotesContextProvider value={ctx}>
          <Nodes nodes={lesson.body} />
        </NotesContextProvider>
      </div>

      {user && (
        <Suspense fallback={null}>
          <SectionExplain
            root={prose}
            kind="lesson"
            base={`${subject.id}/${lesson.id}`}
            about={`${subject.title} · ${lesson.title}`}
            sections={lesson.outline.filter((h) => h.level === 2).map((h) => ({ dom: domId(h.id), key: h.id, text: h.text }))}
          />
        </Suspense>
      )}

      <div className="rf-after">
        {pyqCount > 0 && <LessonPyqs links={lesson.pyqLinks} concepts={ctx.concepts ?? {}} />}
        {user && (
          <Suspense fallback={null}>
            <ExplainVideos kind="lesson" target={`${subject.id}/${lesson.id}`} about={`${subject.title} · ${lesson.title}`} />
          </Suspense>
        )}
        <EndBlock
          read={!!p.read}
          answered={answered}
          checks={checkIds.length}
          done={p.completed}
          signedIn={signedIn}
          onFinish={() => void setCompleted(subject.id, lesson.id, true)}
          onUnmark={() => void setCompleted(subject.id, lesson.id, false)}
          next={next ?? { to: homeHref, title: `Back to ${course.title}` }}
          prev={prev}
          practise={lesson.practice.length ? { to: `/gate/practice?subject=${encodeURIComponent(subject.id)}`, count: lesson.practice.length } : undefined}
        />
      </div>
    </ReaderFrame>
  )
}

/** Time left, re-drawn as the reader scrolls (only this strip re-renders). */
function LessonTimeLeft({ read, words, figures, checks, place }: { read: ReadStore; words: number; figures: number; checks: number; place: { n: number; of: number } | null }) {
  const share = useReadShare(read)
  const minutes = minutesLeft({ wordsLeft: wordsAhead(words, share), wpm: readingPace(), figuresLeft: Math.round(figures * (1 - share)), checksLeft: checks })
  return <TimeLeft facts={{ minutes: share >= 0.99 ? 0 : minutes, share, place: place ? { kind: 'section', ...place } : undefined }} />
}

function MoreMenu({ focus, onFocus, onCopy, practiseHref }: { focus: boolean; onFocus: () => void; onCopy: () => void; practiseHref: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
        <Icon icon={MoreHorizontal} size={16} />
        <span className="sr-only">More tools</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onFocus}>{focus ? 'Leave focus mode' : 'Focus mode'}</DropdownMenuItem>
        <DropdownMenuItem onClick={onCopy}>Copy link to this section</DropdownMenuItem>
        <DropdownMenuItem onClick={() => window.print()}>Print</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link to={practiseHref} />}>Practise this subject</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** "Past GATE questions from this lesson (9)": a fold before the end block (§E19). */
function LessonPyqs({ links, concepts }: { links: PyqLink[]; concepts: Record<string, string> }) {
  return (
    <details className="rf-pyqs" id="lesson-pyqs">
      <summary>Past GATE questions from this lesson ({links.length})</summary>
      <ul className="rf-pyq-list">
        {links.map((l) => {
          const body = (
            <>
              <b>GATE {l.year}</b>
              <span>{l.marks ? `${l.marks} mark${l.marks === 1 ? '' : 's'}` : '—'}</span>
              <span>{l.type}</span>
              <span>{l.embedded ? 'in this lesson' : 'open in practice'}</span>
            </>
          )
          return (
            <li key={l.id}>
              {l.embedded ? <a href={`#${domId(`pyq-${l.id}`)}`}>{body}</a> : <Link to={questionLink(l.id)}>{body}</Link>}
              {l.tests.length > 0 && <span className="rf-pyq-tests">Tests: {l.tests.map((t) => concepts[t] ?? t).join(' · ')}</span>}
            </li>
          )
        })}
      </ul>
    </details>
  )
}
