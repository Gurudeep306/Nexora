/*
  The report after any mock (docs/redesign/polish/research/gate-mock-screens.md):
  the score, what to do next, where the marks went (subject, then its topics),
  the time on each question, and every question with its worked solution. One
  component for a mock you built and a whole paper, so they read the same.

  Parts: Collapsible, Segmented, Dropdown and Button from components/sc
  (shadcn/ui on Base UI, MIT). The rules are in reportData.ts.
*/
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { Dropdown } from '@/components/sc/dropdown'
import { Segmented } from '@/components/sc/segmented'
import { ErrorRow } from '@/components/page/ErrorRow'
import { PageLoading } from '@/components/page/Loading'
import { SubjectArt } from '@/components/ink/SubjectArt'
import { Icon } from '@/components/icon/Icon'
import { Check, ChevronDown, ChevronRight, CircleMinus, Hourglass, ListChecks, Minus, Target, X, type LucideIcon } from '@/components/icon/lucide'
import { api } from '@/lib/api'
import { GATE_ROUTES } from '@/gate/api'
import { QuestionView } from '../QuestionView'
import { TYPE_LABEL, type GateDetail, type GateQuestion, type QType } from '../types'
import { fmtDuration } from '../useQuestionTimer'
import { answerText, marks, nextSteps, signed, subjectRows, totals, type NextStep, type ReportItem, type ReportOutcome, type ReportRow } from './reportData'
import './mock-report.css'

const WORD: Record<ReportOutcome, string> = { correct: 'Right', wrong: 'Wrong', partial: 'Partly right', skipped: 'Skipped' }
const MARK: Record<ReportOutcome, LucideIcon> = { correct: Check, wrong: X, partial: Minus, skipped: Minus }
type Show = 'all' | 'wrong' | 'skipped' | 'correct'

export interface MockReportProps {
  items: ReportItem[]
  score: number
  maxScore: number
  /** The time the test allowed, and the time it took when that is known (else the questions' sum). */
  durationMin: number
  takenMs?: number
  subjectName: (s: string) => string
  topicName: (subject: string, topic: string) => string
  /** More true facts for the score card ("Rank among members", "Percentile"). */
  facts?: { label: string; value: string; note?: string }[]
  /** A question already in hand with its key; without one it is fetched when its row opens. */
  questionOf?: (id: string) => GateQuestion | undefined
  /** A written debrief, when there is one. */
  children?: ReactNode
}

export function MockReport({ items, score, maxScore, durationMin, takenMs, subjectName, topicName, facts = [], questionOf, children }: MockReportProps) {
  const [show, setShow] = useState<Show>('all')
  const [subject, setSubject] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const t = useMemo(() => totals(items), [items])
  const rows = useMemo(() => subjectRows(items), [items])
  const pace = (durationMin * 60_000) / Math.max(1, items.reduce((a, it) => a + it.max, 0))
  const steps = useMemo(() => nextSteps(items, pace), [items, pace])
  const share = maxScore ? Math.min(1, Math.max(0, score / maxScore)) : 0
  const used = takenMs ?? t.timeMs

  const jump = (id: string) => {
    setShow('all')
    setSubject('')
    setOpen(id)
    requestAnimationFrame(() => document.getElementById(`res-${id}`)?.scrollIntoView({ block: 'start' }))
  }
  const listed = items.filter((it) => (!subject || it.subject === subject) && (show === 'all' || (show === 'wrong' ? it.outcome === 'wrong' || it.outcome === 'partial' : it.outcome === show)))
  const redo = items.filter((it) => it.outcome !== 'correct').map((it) => it.id)

  return (
    <div className="mkr">
      {/* ── Score ── */}
      <section className="pm-card mkr-score" aria-label="Score">
        <div className="mkr-ring" role="img" aria-label={`Score ${marks(score)} of ${marks(maxScore)}`}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle className="mkr-ring-track" cx="60" cy="60" r="53" />
            {share > 0 && <circle className="mkr-ring-fill" cx="60" cy="60" r="53" pathLength={100} strokeDasharray={`${share * 100} 100`} />}
          </svg>
          <span className="mkr-ring-text" aria-hidden="true">
            <span className="mkr-ring-num tnum">{marks(score)}</span>
            <span className="mkr-ring-of tnum">of {marks(maxScore)}</span>
          </span>
        </div>
        <div className="mkr-score-body">
          <div className="mkr-split" aria-hidden="true">
            {(['correct', 'wrong', 'skipped'] as const).map((k) => (t[k] > 0 ? <span key={k} data-o={k} style={{ flexGrow: t[k] }} /> : null))}
          </div>
          <ul className="mkr-legend">
            {(
              [
                ['correct', t.correct, 'right', `${signed(t.gained)} marks`],
                ['wrong', t.wrong, 'wrong', t.lost ? `${marks(-t.lost)} marks` : 'no marks lost'],
                ['skipped', t.skipped, 'skipped', ''],
              ] as const
            ).map(([k, n, word, note]) => (
              <li key={k}>
                <span className="mkr-key" data-o={k} aria-hidden="true" />
                <span className="tnum">
                  <strong>{n}</strong> {word}
                </span>
                {note && <span className="mkr-quiet tnum">{note}</span>}
              </li>
            ))}
          </ul>
          <dl className="mkr-facts">
            {[
              { label: 'Accuracy', value: t.accuracy == null ? '–' : `${Math.round(t.accuracy * 100)}%`, note: `${t.correct} of ${t.attempted} answered` },
              { label: 'Time used', value: fmtDuration(used), note: `of ${fmtDuration(durationMin * 60_000)}` },
              ...facts,
            ].map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd className="mkr-fact tnum">{f.value}</dd>
                {f.note && <dd className="mkr-quiet tnum">{f.note}</dd>}
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Next ── */}
      {(steps.length > 0 || children) && (
        <section className="mkr-section" aria-labelledby="mkr-next">
          <div className="mkr-head">
            <h2 id="mkr-next" className="mkr-h">
              What to do next
            </h2>
            {redo.length > 0 && (
              <Button variant="secondary" size="sm" render={<Link to={`${GATE_ROUTES.practice}?ids=${redo.join(',')}`} />}>
                Retry all {redo.length} missed
              </Button>
            )}
          </div>
          {steps.length > 0 && (
            <ul className="mkr-steps">
              {steps.map((s) => (
                <Step key={s.kind} s={s} subjectName={subjectName} />
              ))}
            </ul>
          )}
          {children}
        </section>
      )}

      {/* ── Subjects and topics ── */}
      <section className="mkr-section" aria-labelledby="mkr-where">
        <div className="mkr-head">
          <h2 id="mkr-where" className="mkr-h">
            Where the marks went
          </h2>
          <p className="mkr-quiet">Most marks missed first. Open a subject for its topics.</p>
        </div>
        <ul className="pm-card mkr-rows">
          {rows.map((r) => (
            <li key={r.key}>
              <Collapsible defaultOpen={rows.length <= 2}>
                <CollapsibleTrigger className="mkr-row">
                  <SubjectArt id={r.subject} hue="amber" size={36} className="mkr-art" />
                  <Bar r={r} name={subjectName(r.subject)} />
                  <Icon icon={ChevronRight} size={16} className="mkr-fold" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <ul className="mkr-topics">
                    {r.topics.map((x) => (
                      <li key={x.key}>
                        <Bar r={x} name={topicName(x.subject, x.topic)} />
                      </li>
                    ))}
                  </ul>
                </CollapsibleContent>
              </Collapsible>
            </li>
          ))}
        </ul>
      </section>

      {/* ── Time ── */}
      {t.timeMs > 0 && <Time items={items} pace={pace} onPick={jump} />}

      {/* ── Every question ── */}
      <section className="mkr-section" aria-labelledby="mkr-all">
        <div className="mkr-head">
          <h2 id="mkr-all" className="mkr-h">
            Every question
          </h2>
          <div className="mkr-filters">
            {rows.length > 1 && (
              <Dropdown
                aria-label="Subject"
                size="sm"
                variant="quiet"
                value={subject}
                onValueChange={setSubject}
                options={[{ value: '', text: 'All subjects' }, ...rows.map((r) => ({ value: r.subject, text: subjectName(r.subject) }))]}
              />
            )}
            <div className="mkr-seg">
              <Segmented<Show>
                label="Show"
                size="sm"
                value={show}
                onValueChange={setShow}
                options={[
                  { value: 'all', label: `All ${items.length}` },
                  { value: 'wrong', label: `Wrong ${t.wrong}` },
                  { value: 'skipped', label: `Skipped ${t.skipped}` },
                  { value: 'correct', label: `Right ${t.correct}` },
                ]}
              />
            </div>
          </div>
        </div>
        {listed.length === 0 ? (
          <p className="pm-card mkr-none">No questions like that in this mock.</p>
        ) : (
          <ol className="pm-card mkr-list">
            {listed.map((it) => (
              <li key={it.id} id={`res-${it.id}`}>
                <button type="button" className="mkr-q" data-review-row aria-expanded={open === it.id} onClick={() => setOpen(open === it.id ? null : it.id)}>
                  <span className="mkr-mark" data-o={it.outcome}>
                    <Icon icon={MARK[it.outcome]} size={16} />
                    <span className="sr-only">{WORD[it.outcome]}</span>
                  </span>
                  <span className="mkr-qn tnum">Q{it.n}</span>
                  <span className="mkr-qname">
                    <span className="mkr-qtopic">{topicName(it.subject, it.topic)}</span>
                    <span className="mkr-quiet">
                      {subjectName(it.subject)} · {TYPE_LABEL[it.type as QType] ?? it.type}
                    </span>
                  </span>
                  {it.answer != null && (
                    <span className="mkr-ans tnum">
                      {it.outcome === 'skipped' ? 'No answer' : <>You: {answerText(it.picked)}</>}
                      {it.outcome !== 'correct' && <span className="mkr-quiet">Answer: {answerText(it.answer)}</span>}
                    </span>
                  )}
                  <span className="mkr-qtime mkr-quiet tnum">{fmtDuration(it.timeMs)}</span>
                  <span className="mkr-qmarks tnum" data-sign={Math.sign(it.marks)}>
                    {signed(it.marks)}
                    <span className="sr-only"> marks</span>
                  </span>
                  <Icon icon={ChevronDown} size={16} className="mkr-fold" />
                </button>
                {open === it.id && (
                  <div className="mkr-open">
                    <Review it={it} have={questionOf?.(it.id)} subjectName={subjectName(it.subject)} topicName={topicName(it.subject, it.topic)} />
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}

/** A name, its net marks and a bar of the share it got. */
function Bar({ r, name }: { r: ReportRow; name: string }) {
  const share = r.max ? Math.max(0, r.score / r.max) : 0
  return (
    <span className="mkr-bar">
      <span className="mkr-bar-name">{name}</span>
      <span className="mkr-bar-num tnum">
        <strong>{marks(r.score)}</strong> of {marks(r.max)}
      </span>
      <span className="mkr-track" aria-hidden="true">
        <span data-level={share >= 0.6 ? 'good' : share >= 0.3 ? 'fair' : 'low'} style={{ inlineSize: `${share * 100}%` }} />
      </span>
      <span className="mkr-quiet mkr-bar-note tnum">
        {r.attempted === 0 ? 'Not answered' : `${r.correct} of ${r.attempted} right`}
        {r.attempted > 0 && r.questions > r.attempted ? ` · ${r.questions - r.attempted} skipped` : ''}
      </span>
    </span>
  )
}

function Step({ s, subjectName }: { s: NextStep; subjectName: (x: string) => string }) {
  const retry = (ids: string[]) => `${GATE_ROUTES.practice}?ids=${ids.join(',')}`
  const at: { icon: LucideIcon; tone: string; title: string; line: string; go: string; to: string } =
    s.kind === 'subject'
      ? {
          icon: Target,
          tone: 'amber',
          title: subjectName(s.subject),
          line: `${marks(s.score)} of ${marks(s.max)} marks. More marks are open here than in any other subject.`,
          go: 'Build a mock on it',
          to: `${GATE_ROUTES.tests}?build=1&subjects=${encodeURIComponent(s.subject)}`,
        }
      : s.kind === 'negative'
        ? {
            icon: CircleMinus,
            tone: 'ruby',
            title: `${marks(s.lost)} marks lost to wrong answers`,
            line: `${s.ids.length} multiple-choice ${s.ids.length === 1 ? 'answer' : 'answers'} cost marks. Leave one blank unless you can rule options out.`,
            go: 'Retry them',
            to: retry(s.ids),
          }
        : s.kind === 'free'
          ? {
              icon: ListChecks,
              tone: 'jade',
              title: `${marks(s.marks)} marks left without risk`,
              line: `${s.ids.length} skipped ${s.ids.length === 1 ? 'question has' : 'questions have'} no negative marking. Always write an answer.`,
              go: 'Try them',
              to: retry(s.ids),
            }
          : {
              icon: Hourglass,
              tone: 'violet',
              title: `${s.count} slow ${s.count === 1 ? 'question' : 'questions'} without the marks`,
              line: 'Each took over 1.5 times its share of the clock. Move on sooner and come back.',
              go: 'Practise them',
              to: retry(s.ids),
            }
  return (
    <li className="pm-card mkr-step" data-tone={at.tone}>
      <span className="mkr-step-icon" aria-hidden="true">
        <Icon icon={at.icon} size={20} />
      </span>
      <h3 className="mkr-step-title">{at.title}</h3>
      <p className="mkr-quiet">{at.line}</p>
      <Link to={at.to} className="mkr-link">
        {at.go}
      </Link>
    </li>
  )
}

/** One column per question, coloured by how it went; the line is the time a mark is worth. */
function Time({ items, pace, onPick }: { items: ReportItem[]; pace: number; onPick: (id: string) => void }) {
  const top = Math.max(pace * 2.2, ...items.map((it) => it.timeMs))
  const slow = items.filter((it) => it.timeMs > pace * 1.5 * it.max).length
  const rushed = items.filter((it) => it.outcome === 'wrong' && it.timeMs < (pace * it.max) / 3).length
  const every = items.length > 40 ? 10 : 5
  const said = [slow ? `${slow} took over 1.5 times their share of the clock` : '', rushed ? `${rushed} wrong ${rushed === 1 ? 'answer was' : 'answers were'} rushed` : ''].filter(Boolean).join('; ')
  return (
    <section className="mkr-section" aria-labelledby="mkr-time">
      <div className="mkr-head">
        <h2 id="mkr-time" className="mkr-h">
          Time on each question
        </h2>
        <p className="mkr-quiet">{said ? `${said}.` : 'Tap a column to open its question.'}</p>
      </div>
      <div className="pm-card mkr-time">
        <div className="mkr-chart" tabIndex={0} role="group" aria-label="Time on each question">
          <div className="mkr-cols" style={{ minInlineSize: `${items.length * 9}px` }}>
            <span className="mkr-pace" style={{ insetBlockEnd: `calc(20px + (100% - 20px) * ${pace / top})` }}>
              <span className="tnum">{fmtDuration(pace)} a mark</span>
            </span>
            {items.map((it) => (
              <button key={it.id} type="button" tabIndex={-1} className="mkr-col" onClick={() => onPick(it.id)} title={`Q${it.n}: ${WORD[it.outcome]}, ${fmtDuration(it.timeMs)}`} aria-label={`Question ${it.n}, ${WORD[it.outcome]}, ${fmtDuration(it.timeMs)}`}>
                <span data-o={it.outcome} style={{ blockSize: `max(3px, ${(it.timeMs / top) * 100}%)` }} />
                <span className="mkr-tick tnum" aria-hidden="true">
                  {it.n === 1 || it.n % every === 0 ? it.n : ''}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/** A question after the exam, with its solution open; a paper was served without keys, so the full record is fetched now. */
function Review({ it, have, subjectName, topicName }: { it: ReportItem; have?: GateQuestion; subjectName: string; topicName: string }) {
  const [q, setQ] = useState<GateQuestion | null>(have ?? null)
  const [failed, setFailed] = useState(false)
  const [round, setRound] = useState(0)
  const loaded = useRef(!!have)
  useEffect(() => {
    if (loaded.current) return
    let live = true
    setFailed(false)
    api
      .get<GateDetail>(`/api/gate/questions/${encodeURIComponent(it.id)}`)
      .then((r) => live && setQ(r.question))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [it.id, round])
  if (failed) return <ErrorRow compact message="The question couldn't load." onRetry={() => setRound((n) => n + 1)} />
  if (!q) return <PageLoading label="Loading the question" />
  const pick = Array.isArray(it.picked) ? it.picked.map(String) : it.picked == null ? '' : String(it.picked)
  return <QuestionView q={q} subjectName={subjectName} topicName={topicName} mode="test" initialPick={pick} initialShowSolution insights />
}
