/*
  The Courses shelf (owner, 2026-12-18: "restructure and redesign the entire courses part; it looks cluttered;
  make it very premium"). Research: docs/redesign/polish/research/courses-redesign.md.

  One family of subjects at a time, chosen by pills (All · Core Computer Science · Mathematics · …, each with
  its count), as Brilliant's "All learning paths" does; each subject is one calm row of the same height: its
  picture, its name, one line saying what it is for, its size, and on the right a small progress ring and an
  arrow. Everything else a subject has (chapters, the next lesson, its neighbours) lives on its own page. The
  choice is in the address (?in=), so Back and a shared link keep it.
*/
import { useMemo, useRef, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Icon } from '@/components/icon/Icon'
import { ChevronRight } from '@/components/icon/lucide'
import { ProgressRing, useRowKeys } from '@/components/learn-kit'
import { SubjectArt, hueFor } from '@/components/ink/SubjectArt'
import { subjectPage, type CourseTree, type SubjectProgress, type TreeSubject } from './tree'
import { SUBJECT_ROLES } from './roles'
import { matchesStatus, percent, stateOf, subjectCounts, subjectFacts, subjectLine, type StatusFilter } from '@/pages/courses/coursesData'

/** Short names for the pills; the section heading keeps the full one. */
const SHORT: Record<string, string> = {
  'core-cs': 'Core CS',
  'ai-data': 'AI & Data',
  languages: 'Languages',
  'web-app': 'Web & App',
  'software-engineering': 'Software',
  'systems-cloud': 'Systems & Cloud',
  'theory-frontier': 'Theory',
}

export function CourseShelf({ tree, progress, signedOut, status, filter }: { tree: CourseTree; progress: Record<string, SubjectProgress>; signedOut: boolean; status: StatusFilter; /** The status filter, drawn at the end of the pills row. */ filter?: ReactNode }) {
  const [params, setParams] = useSearchParams()
  const list = useRef<HTMLDivElement>(null)
  useRowKeys(list)
  const keep = (s: TreeSubject) => signedOut || matchesStatus(stateOf(subjectCounts(s, progress[s.id])), status)
  const families = useMemo(
    () => tree.streams.map((st) => ({ stream: st, subjects: tree.subjects.filter((s) => s.stream === st.id) })).filter((f) => f.subjects.length > 0),
    [tree],
  )
  const gate = useMemo(() => new Set((tree.tracks ?? []).flatMap((t) => t.subjects)), [tree])
  const picked = params.get('in')
  // One family at a time by default (the first, Core Computer Science); All is one click away.
  const current = picked === 'all' ? 'all' : families.some((f) => f.stream.id === picked) ? picked! : (families[0]?.stream.id ?? 'all')
  const choose = (id: string) =>
    setParams(
      (p) => {
        if (id === (families[0]?.stream.id ?? 'all')) p.delete('in')
        else p.set('in', id)
        return p
      },
      { replace: true },
    )
  // What you can read first; subjects still being written after them, marked Coming soon.
  const shown = families
    .filter((f) => current === 'all' || f.stream.id === current)
    .map((f) => ({ ...f, subjects: f.subjects.filter(keep).sort((a, b) => Number(!!a.soon) - Number(!!b.soon)) }))
    .filter((f) => f.subjects.length > 0)

  return (
    <div className="cs">
      <div className="cs-bar">
      <div className="cs-pills" role="group" aria-label="Show one family of subjects">
        {[{ id: 'all', label: 'All', n: tree.subjects.length }, ...families.map((f) => ({ id: f.stream.id, label: SHORT[f.stream.id] ?? f.stream.name, n: f.subjects.length }))].map((p) => (
          <button key={p.id} type="button" className="cs-pill" aria-pressed={current === p.id} data-area={p.id === 'all' ? undefined : 'learn'} onClick={() => choose(p.id)}>
            {p.label}
            <span className="cs-pill-n t-num">{p.n}</span>
          </button>
        ))}
      </div>
      {filter}
      </div>
      <div ref={list} className="cs-families">
        {shown.map(({ stream, subjects }) => (
          <section key={stream.id} className="cs-family" aria-labelledby={`cs-${stream.id}`}>
            <div className="cs-family-head">
              <h2 id={`cs-${stream.id}`} className="cs-family-h">
                {stream.name}
              </h2>
              {stream.line && <p className="cs-family-line">{stream.line}</p>}
            </div>
            {subjects.some((s) => !s.soon) && (
              <ul className="cs-rows">
                {subjects
                  .filter((s) => !s.soon)
                  .map((s) => (
                    <Row key={s.id} s={s} p={progress[s.id]} signedOut={signedOut} hue={hueFor(stream.id)} gate={gate.has(s.id)} />
                  ))}
              </ul>
            )}
            {subjects.some((s) => s.soon) && <SoonGrid subjects={subjects.filter((s) => s.soon)} hue={hueFor(stream.id)} gate={gate} />}
          </section>
        ))}
        {!shown.length && <p className="cx-empty">No subjects match this filter.</p>}
      </div>
    </div>
  )
}

/** Subjects still being written: small tiles after the ones you can read, so the list stays about what is ready. */
function SoonGrid({ subjects, hue, gate }: { subjects: TreeSubject[]; hue: ReturnType<typeof hueFor>; gate: Set<string> }) {
  return (
    <div className="cs-soon-block">
      <p className="cs-soon-h">
        Coming soon <span className="t-num">{subjects.length}</span>
      </p>
      <ul className="cs-soon-grid">
        {subjects.map((s) => (
          <li key={s.id}>
            <Link to={subjectPage(s.id)} className="cs-tile" data-lk-row-link="">
              <SubjectArt id={s.id} hue={hue} size={32} className="cs-tile-art" />
              <span className="cs-tile-name">{s.name}</span>
              {gate.has(s.id) && <span className="cs-badge">GATE</span>}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Row({ s, p, signedOut, hue, gate }: { s: TreeSubject; p?: SubjectProgress; signedOut: boolean; hue: ReturnType<typeof hueFor>; gate: boolean }) {
  const counts = subjectCounts(s, p)
  const share = counts.total > 0 ? counts.done / counts.total : 0
  // The ring shows once a subject is started; a column of 0% rings says nothing.
  const showRing = !signedOut && !s.soon && counts.total > 0 && counts.done > 0
  return (
    <li className="cs-row" data-soon={s.soon || undefined}>
      <Link to={subjectPage(s.id)} className="cs-link" data-lk-row-link="">
        <SubjectArt id={s.id} hue={hue} size={48} className="cs-art" />
        <span className="cs-text">
          <span className="cs-name">
            {s.name}
            {gate && <span className="cs-badge">GATE</span>}
          </span>
          {s.soon ? (
            <span className="cs-soon">Coming soon</span>
          ) : (
            <>
              <span className="cs-line">{SUBJECT_ROLES[s.id]?.line ?? subjectLine(s)}</span>
              <span className="cs-facts t-num">{subjectFacts(s)}</span>
            </>
          )}
        </span>
        {showRing && (
          <ProgressRing value={share} size={36} stroke={3} label={`${counts.done} of ${counts.total} ${counts.unit} finished`} className="cs-ring">
            <span className="cs-ring-text">{percent(counts.done, counts.total)}</span>
          </ProgressRing>
        )}
        {!showRing && <span className="cs-ring-gap" aria-hidden="true" />}
        <Icon icon={ChevronRight} size={16} className="cs-go" />
      </Link>
    </li>
  )
}
