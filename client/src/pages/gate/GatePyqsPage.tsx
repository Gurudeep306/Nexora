/*
  GATE past questions: the one place to find any past-year question.

    a search field, and the saved views (not tried, got wrong, saved, due)
    three ways in, one at a time:
      By subject  every subject, its topics on demand, with how you are doing
      By paper    every paper by year, how much of it you have done, practise
                  it or sit it as a mock in the exam console
      By kind     MCQ, MSQ, NAT, 1-mark and 2-mark questions

  Every row says how many questions there are and, once you have tried some,
  how you are doing (the same rules as the Report: strong, steady, needs
  work, too early to tell). Numbers come from the question bank (counts) and
  the student's own summary and progress; nothing is guessed.
*/
import { PageLoading } from '@/components/page/Loading'
import { indiaToday } from '@/gate/examSchedule'
import { SubjectArt } from '@/components/ink/SubjectArt'
import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { SearchInput } from '@/components/ui'
import { GATE_ROUTES } from '@/gate/api'
import { GateShell } from '@/gate/shell/GateShell'
import { GATE_EXAMS, bankExams, useGateExam } from '@/gate/shell/examStore'
import { useGateMeta, useGateSummary, useTopicCounts } from '@/gate/shell/useGateData'
import { practiceLink, testLink } from '@/gate/shell/links'
import { useSubjects } from '@/gate/insights/subjects'
import { fmtTime } from '@/gate/insights/format'
import { paperOf, progressByPaper, rightShare } from '@/gate/insights/report'
import { useGateProgress } from '@/gate/progress'
import type { GatePaper } from '@/gate/types'
import '@/gate/insights/pyqs.css'
import { Segmented as InkSegmented } from '@/components/sc/segmented'
import './ink/pyqs-ink.css'

type Way = 'subject' | 'paper' | 'kind'
const WAYS: { id: Way; label: string }[] = [
  { id: 'subject', label: 'By subject' },
  { id: 'paper', label: 'By paper' },
  { id: 'kind', label: 'By kind' },
]

const n = (x: number) => x.toLocaleString('en-IN')

/** A small word for how you are doing, coloured only by state. */
/* ── by paper ──────────────────────────────────────────────────────────── */

function decadeOf(y: number) {
  return y >= 2020 ? '2020s' : y >= 2010 ? '2010s' : y >= 2000 ? '2000s' : '1990s'
}

function ByPaper() {
  const [exam, setExam] = useGateExam()
  const meta = useGateMeta()
  const progress = useGateProgress()
  const papers = useMemo(() => {
    const exams = bankExams(exam)
    return (meta.data?.papers ?? []).filter((p) => exams.includes(p.exam)).sort((a, b) => b.year - a.year || (a.set ?? 0) - (b.set ?? 0) || a.exam.localeCompare(b.exam))
  }, [meta.data, exam])
  const done = useMemo(() => progressByPaper(progress, papers.map((p) => p.id)), [progress, papers])
  const groups = useMemo(() => {
    const m = new Map<string, GatePaper[]>()
    for (const p of papers) {
      const d = decadeOf(p.year)
      m.set(d, [...(m.get(d) ?? []), p])
    }
    return [...m.entries()]
  }, [papers])

  if (!papers.length) return <PageLoading label="Loading papers" />
  const years = papers.map((p) => p.year)
  const other = GATE_EXAMS.find((x) => x.id !== exam)!
  const otherYears = (meta.data?.papers ?? []).filter((p) => bankExams(other.id).includes(p.exam)).map((p) => p.year)
  const otherSpan = otherYears.length ? ` (${Math.min(...otherYears)}–${Math.max(...otherYears)})` : ''
  return (
    <div className="grid gap-8">
      {/* Which exam's papers these are, and the way to the other exam's. */}
      <p className="pq-exam-line">
        <span>
          {papers.length} GATE {exam === 'DA' ? 'DA' : 'CSE and IT'} papers, {Math.min(...years)}–{Math.max(...years)}
          {exam === 'DA' ? ' (the DA paper began in 2024).' : '.'}
        </span>
        <button type="button" className="gp-link font-medium" onClick={() => setExam(other.id)}>
          Show {other.id === 'CSE' ? 'CSE and IT' : 'DA'} papers{otherSpan} →
        </button>
      </p>
      {groups.map(([decade, list]) => (
        <section key={decade} aria-labelledby={`pq-${decade}`}>
          <h2 id={`pq-${decade}`} className="pq-decade">
            {decade} <span>{list.length} papers</span>
          </h2>
          <ul className="pq-papers">
            {list.map((p) => {
              const d = done.get(p.id)
              const share = d ? Math.min(1, d.attempted / Math.max(1, p.count)) : 0
              const acc = d && d.attempted ? d.correct / d.attempted : null
              return (
                <li key={p.id} className="pq-paper ui-solid">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[22px] font-semibold tracking-[-0.02em] text-text-primary tabular-nums">{p.year}</span>
                    <span className="text-[12.5px] text-text-muted">
                      {p.exam !== 'CSE' ? `${p.exam} · ` : ''}
                      {p.set ? `Set ${p.set}` : 'One paper'}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-text-secondary tabular-nums">
                    {d ? `${d.attempted} of ${p.count} done${acc !== null ? ` · ${Math.round(acc * 100)}% right` : ''}` : `${p.count} questions`}
                  </p>
                  <span className="pq-bar mt-2" role="img" aria-label={`${Math.round(share * 100)}% of the paper done`}>
                    <span style={{ width: `${Math.round(share * 100)}%` }} />
                  </span>
                  <div className="mt-3 flex gap-1.5">
                    <Link to={practiceLink({ paper: p.id })} className="gbtn flex-1 justify-center" data-variant="secondary">
                      Practise
                    </Link>
                    <Link to={`${GATE_ROUTES.cbt}/${p.id}`} className="gbtn flex-1 justify-center" data-variant="ghost" aria-label={`Sit GATE ${p.exam} ${p.year}${p.set ? ` set ${p.set}` : ''} as a mock`}>
                      Mock
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

/* ── by kind ───────────────────────────────────────────────────────────── */

const KIND_TEXT: Record<string, { name: string; text: string }> = {
  MCQ: { name: 'Multiple choice (MCQ)', text: 'One right option. A wrong answer costs a third of its marks.' },
  MSQ: { name: 'Multiple select (MSQ)', text: 'One or more right options, no partial marks and no negative marks.' },
  NAT: { name: 'Numerical answer (NAT)', text: 'Type the number. No options and no negative marks.' },
  MATCH: { name: 'Match the following', text: 'Older papers: pair the items of two lists.' },
}

function ByKind() {
  const [exam] = useGateExam()
  const facets = useTopicCounts(exam)
  const summary = useGateSummary()
  const byType = useMemo(() => new Map((summary.data?.byType ?? []).map((t) => [t.type, t])), [summary.data])
  const types = Object.entries(facets.data?.type ?? {}).sort((a, b) => b[1] - a[1])
  const cards: ReactNode[] = types.map(([type, count]) => {
    const st = byType.get(type)
    const info = KIND_TEXT[type] ?? { name: type, text: '' }
    return (
      <li key={type} className="pq-kind ui-solid">
        <p className="text-[15px] font-medium text-text-primary">{info.name}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-text-secondary">{info.text}</p>
        <p className="mt-3 text-[12.5px] text-text-muted tabular-nums">
          {n(count)} questions
          {st?.attempted ? ` · ${Math.round(rightShare(st) * 100)}% right in ${st.attempted} · ${fmtTime(st.avgTimeMs)} each` : ''}
        </p>
        <Link to={practiceLink({ exam, type })} className="gbtn mt-3 w-fit" data-variant="secondary">
          Practise {type}
        </Link>
      </li>
    )
  })
  return (
    <div className="grid gap-8">
      <ul className="pq-kinds">{cards}</ul>
      <ul className="pq-kinds">
        {[1, 2].map((m) => (
          <li key={m} className="pq-kind ui-solid">
            <p className="text-[15px] font-medium text-text-primary">{m}-mark questions</p>
            <p className="mt-1 text-[13px] leading-relaxed text-text-secondary">
              {m === 1 ? 'Shorter, one idea each. A wrong MCQ costs ⅓ mark.' : 'Longer, often two steps. A wrong MCQ costs ⅔ mark.'}
            </p>
            <Link to={practiceLink({ exam, marks: m })} className="gbtn mt-3 w-fit" data-variant="secondary">
              Practise {m}-mark
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ── page ──────────────────────────────────────────────────────────────── */

/** Past questions (Nexora Ink, 04 §3.2; the old look was deleted in phase 13b). */
export default function GatePyqsPage() {
  return <GatePyqsInk />
}

/* ── Nexora Ink: the library ─────────────────────────────────────────── */

/** The saved views as one line of links, non-zero only (plus All): the four cards of today's look. */
function InkViews({ total }: { total: number | undefined }) {
  const progress = useGateProgress()
  const [exam] = useGateExam()
  const meta = useGateMeta()
  const [today] = useState(() => indiaToday())
  const c = useMemo(() => {
    const exams = bankExams(exam)
    const paperIds = (meta.data?.papers ?? []).filter((p) => exams.includes(p.exam)).map((p) => p.id)
    let wrong = 0
    let saved = 0
    let due = 0
    for (const [id, p] of Object.entries(progress)) {
      if (!paperOf(id, paperIds)) continue
      if (p.outcome === 'wrong' || p.outcome === 'revealed' || p.outcome === 'partial') wrong++
      if (p.bookmarked) saved++
      if (p.review?.due && p.review.due <= today) due++
    }
    return { wrong, saved, due }
  }, [progress, meta.data, exam, today])
  const views = [
    { label: 'All', n: total, to: practiceLink({ exam }) },
    { label: 'Not tried', to: practiceLink({ exam, status: 'unseen' }) },
    { label: 'Got wrong', n: c.wrong, to: practiceLink({ exam, status: 'wrong' }), hide: !c.wrong },
    { label: 'Saved', n: c.saved, to: practiceLink({ exam, status: 'bookmarked' }), hide: !c.saved },
    { label: 'Due', n: c.due, to: GATE_ROUTES.review, hide: !c.due },
  ].filter((v) => !v.hide)
  return (
    <nav className="pqi-views" aria-label="Views">
      {views.map((v) => (
        <Link key={v.label} to={v.to} className="pqi-view">
          {v.label}
          {v.n !== undefined && <span className="pqi-view-n tnum">{n(v.n)}</span>}
        </Link>
      ))}
    </nav>
  )
}

/** Subjects as one table: questions, tried, right, and Practise · Test (04 §3.2 subject view). */
function InkSubjects() {
  const [exam] = useGateExam()
  const { list } = useSubjects(exam)
  const facets = useTopicCounts(exam)
  const summary = useGateSummary()
  const stat = useMemo(() => new Map((summary.data?.bySubject ?? []).map((s) => [s.subject, s])), [summary.data])
  const subjects = list.filter((s) => (facets.data?.subject[s.id] ?? 0) > 0 || !facets.data)
  if (!subjects.length) return <PageLoading label="Loading subjects" />
  return (
    // One row per subject, as on Courses and GATE Lessons (the sweep, 2026-12-19).
    <ul className="pqr-list" aria-label="Past questions by subject">
      {subjects.map((s) => {
        const st = stat.get(s.id)
        const tried = st?.attempted ?? 0
        return (
          <li key={s.id} className="pqr">
            <SubjectArt id={s.id} hue="amber" size={40} className="pqr-art" />
            <div className="pqr-text">
              <Link to={practiceLink({ exam, subject: s.id })} className="pqr-name">
                {s.name}
              </Link>
              <span className="pqr-facts tnum">
                {n(facets.data?.subject[s.id] ?? 0)} questions
                {tried ? ` · ${n(tried)} tried · ${Math.round(rightShare(st) * 100)}% right` : ' · not tried yet'}
              </span>
            </div>
            <div className="pqr-acts">
              <Link to={practiceLink({ exam, subject: s.id })} className="pqr-act" data-main="">
                Practise
              </Link>
              <Link to={testLink({ exam, subject: s.id, preset: 'sectional' })} className="pqr-act">
                Test
              </Link>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function GatePyqsInk() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const [exam] = useGateExam()
  const facets = useTopicCounts(exam)
  const meta = useGateMeta()
  const way: Way = params.get('by') === 'paper' ? 'paper' : params.get('by') === 'kind' ? 'kind' : 'subject'
  const [q, setQ] = useState('')
  const exams = bankExams(exam)
  const papers = (meta.data?.papers ?? []).filter((p) => exams.includes(p.exam))
  const years = papers.map((p) => p.year)
  const total = facets.data?.total
  // The count names its scope (04 §5.1).
  const fact = total && years.length ? `${n(total)} in GATE ${exam === 'DA' ? 'DA' : 'CSE and IT'}, from ${papers.length} papers, ${Math.min(...years)}–${Math.max(...years)}.` : 'Every past GATE question, with checked answers.'
  const search = (e: FormEvent) => {
    e.preventDefault()
    const v = q.trim()
    if (v) navigate(practiceLink({ exam, q: v }))
  }
  return (
    <GateShell
      title="Past questions"
      subtitle={fact}
      actions={
        <Link to={practiceLink({ exam })} className="pqi-primary">
          Practise
        </Link>
      }
    >
      <div className="pqi">
        <form onSubmit={search} role="search" className="pqi-search">
          <label htmlFor="pqi-search" className="sr-only">
            Search past questions
          </label>
          <SearchInput id="pqi-search" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search words, a topic or a question number" />
        </form>
        <InkViews total={total} />
        <section aria-label="Browse past questions" className="pqi-browse">
          <InkSegmented label="Browse by" value={way} options={WAYS.map((w) => ({ value: w.id, label: w.label }))} onValueChange={(v) => setParams((p) => (v === 'subject' ? p.delete('by') : p.set('by', v), p), { replace: true })} />
          {way === 'subject' && <InkSubjects />}
          {way === 'paper' && <ByPaper />}
          {way === 'kind' && <ByKind />}
        </section>
      </div>
    </GateShell>
  )
}
