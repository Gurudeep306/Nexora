/*
  The AI courses under Nexora Ink (docs/redesign/03-learn.md §J).
  /learn/ai-courses: the ten courses in teaching order (T1), each a row with
  how much is written and read. /learn/ai-courses/<course>: the course (T2)
  with its reading line, its chapters and topics; a course list beside it on
  wide screens and a course select on narrow ones. "Needs" shows only the
  prerequisites not yet finished, each with a preview.
*/
import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { SearchInput } from '@/components/ui'
import { IndexRow, ReadingLine } from '@/components/learn-kit'
import { useAuth } from '@/context/AuthContext'
import { AI_COURSES, AI_TOPIC_INFO } from '@/learn/content/ai/web.gen'
import { AI_SEARCH } from '@/learn/content/ai/search.gen'
import { findAiTopic } from '@/learn/content/ai/registry'
import { aiTopicHref } from '@/learn/content/courses'
import { isDone, useProgress } from '@/learn/progress'
import { courseLine, matchesAll, openNeeds, pagesRead, topicState } from './topicProgress'
import './courses-ink.css'

const COURSE_NO = new Map(AI_COURSES.map((c, i) => [c.id, i + 1]))
const ALL_IDS = Object.keys(AI_TOPIC_INFO)
const pagesOf = (id: string) => {
  const e = findAiTopic(id)
  return e?.load ? e.pages : undefined
}
const searchText = (id: string) => {
  const t = AI_TOPIC_INFO[id]
  return [t.title, t.visual, t.chapter, ...(AI_SEARCH[id]?.flatMap((p) => [p.title, ...p.sections]) ?? [])].join(' ')
}

function useRead() {
  const { items } = useProgress()
  const done = useMemo(() => Object.keys(items).filter((k) => isDone(items[k])), [items])
  return (id: string) => pagesRead(done, id)
}

export default function InkAiCourses() {
  const { course: courseId } = useParams()
  const course = courseId ? AI_COURSES.find((c) => c.id === courseId) : null
  if (courseId && !course) return <Navigate to="/learn/ai-courses" replace />
  return course ? <CoursePage courseId={course.id} /> : <AllCourses />
}

function AllCourses() {
  const read = useRead()
  const [q, setQ] = useState('')
  const written = ALL_IDS.filter((id) => pagesOf(id)).length
  const hits = q ? ALL_IDS.filter((id) => matchesAll(searchText(id), q)) : []

  return (
    <IndexTemplate variant="narrow" header={<PageHeader title="AI courses" fact={`Ten courses in teaching order. ${written} of ${ALL_IDS.length} topics written so far.`} />}>
      <div className="lc-search">
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Find a topic, page or section" aria-label="Find a topic" />
        {q && (
          <p className="lc-count" role="status">
            {hits.length} topic{hits.length === 1 ? '' : 's'} match
          </p>
        )}
      </div>
      {q ? (
        <ol className="lk-index lc-rows">
          {hits.map((id) => (
            <TopicRow key={id} id={id} read={read} />
          ))}
        </ol>
      ) : (
        <ol className="lk-index lc-rows">
          {AI_COURSES.map((c) => {
            const ids = c.chapters.flatMap((ch) => ch.topics)
            const line = courseLine(ids.map((id) => ({ id, title: AI_TOPIC_INFO[id].title, pages: pagesOf(id) })), read)
            const w = ids.filter((id) => pagesOf(id)).length
            return (
                <IndexRow
                  key={c.id}
                  n={String(COURSE_NO.get(c.id))}
                  title={c.title}
                  to={`/learn/ai-courses/${c.id}`}
                  line={c.blurb}
                  facts={w ? `${w} of ${ids.length} topics written` : 'Being written'}
                  state={line.total && line.done >= line.total ? 'done' : line.done > 0 ? 'part' : 'none'}
                  stateFact={line.total ? `${line.done} of ${line.total} written topics read` : undefined}
                />
            )
          })}
        </ol>
      )}
    </IndexTemplate>
  )
}

function CoursePage({ courseId }: { courseId: string }) {
  const course = AI_COURSES.find((c) => c.id === courseId)!
  const read = useRead()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [q, setQ] = useState('')
  const ids = course.chapters.flatMap((ch) => ch.topics)
  const line = courseLine(ids.map((id) => ({ id, title: AI_TOPIC_INFO[id].title, pages: pagesOf(id) })), read)
  const written = ids.filter((id) => pagesOf(id)).length

  return (
    <div className="lc-course">
      <nav className="lc-courses" aria-label="AI courses">
        <ol>
          {AI_COURSES.map((c) => (
            <li key={c.id}>
              <Link to={`/learn/ai-courses/${c.id}`} aria-current={c.id === courseId ? 'page' : undefined}>
                <span className="t-num">{COURSE_NO.get(c.id)}</span> {c.title}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <IndexTemplate
        variant="narrow"
        header={<PageHeader title={course.title} fact={`Course ${COURSE_NO.get(course.id)} of ${AI_COURSES.length} · ${written} of ${ids.length} topics written`} />}
      >
        <div className="lc-switch">
          <NativeSelect aria-label="Course" value={courseId} onChange={(e) => navigate(`/learn/ai-courses/${e.target.value}`)}>
            {AI_COURSES.map((c) => (
              <NativeSelectOption key={c.id} value={c.id}>
                {COURSE_NO.get(c.id)}. {c.title}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <p className="lc-blurb">{course.blurb}</p>
        {written > 0 ? (
          <ReadingLine className="lc-rl" done={line.done} total={line.total} next={line.next?.title} unit="topics" to={line.next ? aiTopicHref(line.next.id) : undefined} signedOut={!user} />
        ) : (
          <p className="lc-count">This course is being written.</p>
        )}
        {course.nexus && (
          <p className="lc-blurb">
            The same subject as a map of skills: <Link to={`/courses/${course.nexus.id}`}>{course.nexus.name}</Link>.
          </p>
        )}
        <div className="lc-search">
          <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder={`Find a topic in ${course.title}`} aria-label="Find a topic" />
        </div>
        {course.chapters.map((ch, k) => {
          const list = ch.topics.filter((id) => !q || matchesAll(searchText(id), q))
          if (!list.length) return null
          return (
            <section key={ch.title} className="lc-unit" aria-labelledby={`ch-${k}`}>
              <h2 id={`ch-${k}`} className="lc-unit-h">
                <span className="lc-unit-n t-num">{k + 1}</span> {ch.title}
              </h2>
              <ol className="lk-index lc-rows">
                {list.map((id) => (
                  <TopicRow key={id} id={id} n={`${k + 1}.${ch.topics.indexOf(id) + 1}`} read={read} />
                ))}
              </ol>
            </section>
          )
        })}
      </IndexTemplate>
    </div>
  )
}

function TopicRow({ id, n, read }: { id: string; n?: string; read: (id: string) => number }) {
  const t = AI_TOPIC_INFO[id]
  const pages = pagesOf(id)
  const r = read(id)
  const finished = (x: string) => topicState(read(x), pagesOf(x)) === 'done'
  const needs = openNeeds(t.needs, finished).map((x) => AI_TOPIC_INFO[x]?.title).filter(Boolean)
  return (
    <IndexRow
      n={n}
      title={t.title}
      to={pages ? aiTopicHref(id) : undefined}
      line={needs.length ? `Needs ${needs.join(', ')}` : t.visual || undefined}
      facts={pages ? `${pages} pages` : 'Being written'}
      state={pages ? topicState(r, pages) : 'none'}
      stateFact={pages ? `${Math.min(r, pages)} of ${pages} pages read` : undefined}
      muted={!pages}
      className={needs.length ? 'lc-needs' : undefined}
      id={`t-${id}`}
    />
  )
}
