/*
  A DSA, languages or AI lesson under Nexora Ink (docs/redesign/03-learn.md §E):
  TopicPage's data drawn through the one ReaderFrame. Kept: pages read on
  reaching the end, scroll-synced figures, the language picker for the
  languages course, section Explain marks and members' videos.
*/
import { Suspense, lazy, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { MoreHorizontal } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Icon } from '@/components/icon/Icon'
import { useToast } from '@/components/ui'
import { EndBlock, PageStepper, TimeLeft, minutesLeft, readingPace, type LearnState } from '@/components/learn-kit'
import { ReaderFrame } from '@/components/reader/ink/ReaderFrame'
import { useMeasureRead, useReadShare, type ReadStore } from '@/components/reader/ink/readStore'
import { LessonRail, type RailRow } from '@/components/reader/ink/LessonRail'
import { LessonHead } from '@/components/reader/ink/LessonHead'
import { InkOutline } from '@/components/reader/ink/InkOutline'
import { useFocusMode } from '@/components/reader/ink/focus'
import { hasOutline, sectionPlace, wordCount, wordsAhead, type OutlineEntry } from '@/components/reader/ink/readerLogic'
import { useDomOutline, useScrollSpy } from '@/components/reader/outlineSpy'
import { ReadAloud } from '@/components/reader/ReadAloud'
import { LessonHighlights } from '@/components/reader/LessonHighlights'
import { useAuth } from '@/context/AuthContext'
import { isDone, mark, pageKey, useProgress } from '../progress'
import { LessonBlock, ScrollyFigure } from './Blocks'
import { courseOfTopic, isAiTopic, topicBase } from '../content/courses'
import { isPlTopic, nextPlTopic, plTopicLangs } from '../content/languages/registry'
import { usePlLang } from '../content/languages/langs'
import { hasPractice } from '../content/languages/practice/has'
import { PRACTICE_ANCHOR } from '../content/languages/practice/shape'
import { PackProvider } from './pl/packs'
import { PageSeen } from './pl/PageSeen'
import { CourseWords } from './pl/Words'
import { PlLangMenu } from './PlLangPicker'
import { courseRail } from './courseRail'
import { Stuck, WhatYouNeed, WhereNext } from './AiWeb'
import { pageMinutes } from '../minutes'
import type { Block, Topic } from '../types'

const ExplainVideos = lazy(() => import('@/explain/ExplainVideos').then((m) => ({ default: m.ExplainVideos })))
const PracticeSet = lazy(() => import('../content/languages/practice/PracticeSet').then((m) => ({ default: m.PracticeSet })))
const SectionExplain = lazy(() => import('@/explain/SectionExplain').then((m) => ({ default: m.SectionExplain })))

export default function InkTopicReader({ topic, pageIndex }: { topic: Topic; pageIndex: number }) {
  const { user } = useAuth()
  const toast = useToast()
  const { items } = useProgress()
  const prose = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const page = topic.pages[pageIndex]
  const key = pageKey(topic.id, page.id)
  const base = topicBase(topic.id)
  const course = courseOfTopic(topic.id)
  const ai = isAiTopic(topic.id)
  const bank = useMemo(() => new Map((topic.questions ?? []).map((q) => [q.id, q])), [topic])
  const focus = useFocusMode(prose, key)
  const read = useMeasureRead(prose, undefined, key)

  // Reaching the end of a page marks it read.
  useEffect(() => {
    const el = end.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !isDone(items[key])) mark(key, 'read')
    })
    io.observe(el)
    return () => io.disconnect()
  }, [key, items])

  const domOutline = useDomOutline(prose, key)
  const outline: OutlineEntry[] = domOutline.map((h) => ({ id: h.id, text: h.text, level: h.level === 3 ? 3 : 2 }))
  const active = useScrollSpy(outline.map((h) => h.id))

  const [words, setWords] = useState(0)
  useEffect(() => {
    setWords(wordCount(prose.current?.textContent ?? ''))
  }, [key])

  const lang = usePlLang()
  // A languages lesson opens on its animation, so its head takes little room.
  const pl = isPlTopic(topic.id)
  const prev = topic.pages[pageIndex - 1]
  const next = topic.pages[pageIndex + 1]
  // After a stop of the languages course comes the next stop, with no menu in between.
  const nextStop = !next && pl ? nextPlTopic(topic.id, lang) : undefined
  const vizCount = page.blocks.filter((b) => b.t === 'viz').length
  const checkCount = page.blocks.reduce((n, b) => n + (b.t === 'check' ? b.ids.length : 0), 0)
  const practiceCount = page.blocks.reduce((n, b) => n + (b.t === 'practice' ? b.ids.length : 0), 0)
  const done = isDone(items[key])
  /** Four programs to write, under the last page of a languages stop. */
  const practice = pl && hasPractice(topic.id)

  const copyLink = () => {
    const url = `${location.origin}${location.pathname}${active ? `#${active}` : ''}`
    void navigator.clipboard?.writeText(url).then(() => toast.done('Link copied'), () => toast.error("Couldn't copy the link"))
  }

  // The whole course on the left, with this topic open into its pages.
  const doneKeys = useMemo(() => Object.keys(items).filter((k) => isDone(items[k])), [items])
  const pages: RailRow[] = [
    ...topic.pages.map((p, i) => ({ to: `${base}/${p.id}`, title: p.title, state: (isDone(items[pageKey(topic.id, p.id)]) ? 'done' : 'none') as LearnState, current: i === pageIndex })),
    ...(practice ? [{ to: `${base}/${topic.pages[topic.pages.length - 1].id}#${PRACTICE_ANCHOR}`, title: 'Practice set (4 programs)' }] : []),
    { to: `${base}/practice`, title: `Question bank (${topic.questions.length})` },
  ]
  const rail = courseRail(topic.id, lang, doneKeys, pages)

  return (
    <ReaderFrame
      railLabel={`Lessons in ${course.label}`}
      rail={
        <LessonRail
          head={{ title: course.label, to: course.home }}
          progress={`${rail.done} of ${rail.total} lessons done${rail.lang ? ` in ${rail.lang}` : ''}`}
          foldKey={rail.id}
          groups={rail.groups}
        />
      }
      railPlace={rail.total ? (rail.at + pageIndex / topic.pages.length) / rail.total : 0}
      toc={hasOutline(outline) ? <InkOutline items={outline} active={active} after={<Link to={`${base}/practice`}>Questions on this lesson ({topic.questions.length}) →</Link>} /> : null}
      read={read}
      focus={focus.on}
      place={`${pageIndex + 1} / ${topic.pages.length}`}
      timeLeft={<PageTimeLeft late={pl} read={read} words={words} figures={vizCount} checks={checkCount} page={{ n: pageIndex + 1, of: topic.pages.length }} section={sectionPlace(outline, active)} />}
    >
      <LessonHead
        crumb={
          <>
            <Link to={course.home}>{course.label}</Link> · {topic.title}
          </>
        }
        stepper={<PageStepper page={pageIndex + 1} pages={topic.pages.map((p) => ({ title: p.title, to: `${base}/${p.id}` }))} onFinish={() => mark(key, 'read')} />}
        title={page.title}
        standfirst={page.summary}
        meta={{ minutes: pageMinutes(page), checks: checkCount, figures: pl ? 0 : vizCount, problems: practiceCount }}
        compact={pl}
        tools={
          <div className="lk-tools rf-tools" role="toolbar" aria-label="Lesson tools">
            <ReadAloud target={prose} />
            <LessonHighlights target={prose} subject={`learn:${topic.id}`} lesson={page.id} enabled={!!user} place={() => ({ courseTitle: topic.title, lessonTitle: page.title, href: `${base}/${page.id}` })} />
            {pl && <PlLangMenu langs={plTopicLangs(topic.id)} />}
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
                <Icon icon={MoreHorizontal} size={16} />
                <span className="sr-only">More tools</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={focus.toggle}>{focus.on ? 'Leave focus mode' : 'Focus mode'}</DropdownMenuItem>
                <DropdownMenuItem onClick={copyLink}>Copy link to this section</DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.print()}>Print</DropdownMenuItem>
                <DropdownMenuSeparator />
                {course.tree && <DropdownMenuItem render={<Link to={course.tree} />}>Open the skills</DropdownMenuItem>}
                <DropdownMenuItem render={<Link to={`${base}/practice`} />}>Practise this chapter</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        }
      />

      <div ref={prose} className="rf-prose nx-read nx-lesson nr-prose" data-agent-content>
        {ai && pageIndex === 0 && <WhatYouNeed topicId={topic.id} />}
        <PackProvider topic={topic.id} page={page.id}>
          <PageSeen key={page.id} end={end} />
          <CourseWords blocks={page.blocks} plain={page.plainWords} on={pl}>
          {groupFigures(page.blocks).map((g, i) =>
            g.kind === 'scrolly' ? <ScrollyFigure key={i} viz={g.viz} steps={g.steps} /> : <LessonBlock key={i} b={g.b} bank={bank} />,
          )}
          </CourseWords>
        </PackProvider>
        {ai && !next && <WhereNext topicId={topic.id} />}
        {ai && <Stuck topicId={topic.id} />}
      </div>

      {user && (
        <Suspense fallback={null}>
          <SectionExplain
            root={prose}
            kind="learn"
            base={`${topic.id}/${page.id}`}
            about={`${topic.title} · ${page.title}`}
            sections={outline.filter((h) => h.level === 2).map((h) => ({ dom: h.id, key: h.id, text: h.text }))}
          />
        </Suspense>
      )}
      <div ref={end} className="h-px" />

      <div className="rf-after">
        {practice && !next && (
          <Suspense fallback={<div style={{ blockSize: 280 }} role="status" aria-busy="true" aria-label="Loading the practice set" />}>
            <PracticeSet key={topic.id} topic={topic.id} />
          </Suspense>
        )}
        {user && (
          <Suspense fallback={null}>
            <ExplainVideos kind="learn" target={`${topic.id}/${page.id}`} about={`${topic.title} · ${page.title}`} />
          </Suspense>
        )}
        <EndBlock
          read
          answered={0}
          checks={0}
          done={done}
          signedIn={!!user}
          onFinish={() => mark(key, 'read')}
          next={next ? { to: `${base}/${next.id}`, title: next.title, minutes: pageMinutes(next) } : nextStop ? { to: topicBase(nextStop.id), title: nextStop.title } : { to: `${base}/practice`, title: `Question bank for ${topic.title}` }}
          prev={prev ? { to: `${base}/${prev.id}`, title: prev.title, minutes: pageMinutes(prev) } : undefined}
          practise={{ to: `${base}/practice`, count: topic.questions.filter((q) => q.kind === 'code').length }}
        />
      </div>
    </ReaderFrame>
  )
}

const scrolled = () => window.scrollY > 24
const onScroll = (f: () => void) => {
  window.addEventListener('scroll', f, { passive: true })
  return () => window.removeEventListener('scroll', f)
}

/** `late`: says nothing until the page has moved, so the animation it opens on has the whole screen. */
function PageTimeLeft({ late, read, words, figures, checks, page, section }: { late: boolean; read: ReadStore; words: number; figures: number; checks: number; page: { n: number; of: number }; section: { n: number; of: number } | null }) {
  const share = useReadShare(read)
  const moved = useSyncExternalStore(onScroll, scrolled, () => false)
  if (late && !moved) return null
  const minutes = minutesLeft({ wordsLeft: wordsAhead(words, share), wpm: readingPace(), figuresLeft: Math.round(figures * (1 - share)), checksLeft: Math.round(checks * (1 - share)) })
  const place = page.of > 1 ? { kind: 'page' as const, ...page } : section ? { kind: 'section' as const, ...section } : undefined
  return <TimeLeft facts={{ minutes: share >= 0.99 ? 0 : minutes, share, place }} />
}

type Group = { kind: 'block'; b: Block } | { kind: 'scrolly'; viz: Extract<Block, { t: 'viz' }>; steps: Extract<Block, { t: 'steps' }> }
/** A figure followed by its step-by-step walkthrough becomes one scroll-synced passage. */
function groupFigures(blocks: Block[]): Group[] {
  const out: Group[] = []
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]
    const n = blocks[i + 1]
    if (b.t === 'viz' && n?.t === 'steps' && n.items.length > 1) {
      out.push({ kind: 'scrolly', viz: b, steps: n })
      i++
    } else out.push({ kind: 'block', b })
  }
  return out
}
