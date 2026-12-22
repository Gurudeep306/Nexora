/*
  Review under Nexora Ink (docs/redesign/04-practice-gate.md §3.7): the
  questions you are about to forget, a few minutes a day. Home: a sentence,
  the next 14 days, how well you recall, today's count and the settings.
  Session (?session=1): one question at a time, then Forgot or Remembered
  (four grades when Advanced grading is on). The last grade waits until the
  next one, so `z` can still change it. No timer and no points.
*/
import { PageLoading } from '@/components/page/Loading'
import { indiaToday } from '@/gate/examSchedule'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { tinykeys } from 'tinykeys'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { CalendarClock, CalendarDays, CircleCheck, Brain, Sunrise, type LucideIcon } from '@/components/icon/lucide'
import { ChartFrame } from '@/components/sc/chart-frame'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/sc/popover'
import { Slider } from '@/components/sc/slider'
import { SwitchField } from '@/components/sc/switch'
import { ErrorRow } from '@/components/page/ErrorRow'
import { isTyping } from '@/components/shell/keys/keymap'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { GATE_ROUTES, gateApi, type ReviewQueue, type ReviewSettings } from '@/gate/api'
import { GateFrame } from '@/gate/ink/GateFrame'
import { QuestionView, type AttemptEvent } from '@/gate/QuestionView'
import { ensureGateSync, fmtInterval, gateReady, getProgress, localDueIds, localForecast, scheduleLocal, setGrade, type Outcome } from '@/gate/progress'
import { fetchQuestions } from '@/gate/tests/testsData'
import { paperLabel, qLabel, type GateQuestion } from '@/gate/types'
import './review-ink.css'

const SESSION = 20
const TICK = { fill: 'var(--text-2)', fontSize: 12, fontFamily: 'var(--font-ui)' }
type Grade = 1 | 2 | 3 | 4
const GRADES: Record<Grade, string> = { 1: 'Forgot', 2: 'Partly recalled', 3: 'Recalled with effort', 4: 'Easily recalled' }

const iso = (t: number) => new Date(t).toISOString().slice(0, 10)
const dayLabel = (d: string) => {
  const x = new Date(`${d}T00:00:00Z`)
  return `${x.toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }).slice(0, 2)} ${x.getUTCDate()}`
}
const days = (n: number) => (n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${fmtInterval(n).replace(/d$/, ' days').replace(/w$/, ' weeks').replace(/mo$/, ' months')}`)

async function loadQueue(limit: number): Promise<Partial<ReviewQueue> & { due: string[]; dueCount: number; upcoming: Record<string, number> }> {
  await gateReady()
  try {
    return await gateApi.reviewQueue(limit)
  } catch {
    const ids = localDueIds()
    return { due: ids.slice(0, limit), dueCount: ids.length, upcoming: localForecast() }
  }
}

/** The 14 days from today, with every day present. */
function next14(upcoming: Record<string, number>, today: string) {
  const start = Date.parse(`${today}T00:00:00Z`)
  return Array.from({ length: 14 }, (_, i) => {
    const d = iso(start + i * 86_400_000)
    return { day: d, label: i === 0 ? 'Today' : dayLabel(d), due: upcoming[d] ?? 0 }
  })
}

function SettingsPopover({ settings, onSaved }: { settings: ReviewSettings; onSaved: () => void }) {
  const [s, setS] = useState(settings)
  const [error, setError] = useState<string | null>(null)
  const save = async (patch: Partial<ReviewSettings>) => {
    const next = { ...s, ...patch }
    setS(next)
    setError(null)
    try {
      await gateApi.saveReviewSettings(patch)
      onSaved()
    } catch {
      setS(s)
      setError("Couldn't save. Try again.")
    }
  }
  const pct = Math.round(s.retention * 100)
  return (
    <Popover>
      <PopoverTrigger render={<button type="button" className="rvi-link" />}>Edit</PopoverTrigger>
      <PopoverContent className="rvi-settings">
        <div className="rvi-field">
          <span className="rvi-label">
            Most reviews a day <span className="rvi-value tnum">{s.maxPerDay}</span>
          </span>
          <Slider aria-label="Most reviews a day" min={10} max={200} step={10} value={s.maxPerDay} onValueCommitted={(v) => void save({ maxPerDay: Array.isArray(v) ? v[0]! : (v as number) })} onValueChange={(v) => setS({ ...s, maxPerDay: Array.isArray(v) ? v[0]! : (v as number) })} />
        </div>
        <div className="rvi-field">
          <span className="rvi-label">
            Recall target <span className="rvi-value tnum">{pct}%</span>
          </span>
          <Slider
            aria-label="Recall target"
            min={80}
            max={97}
            step={1}
            value={pct}
            valueText={(v) => `${v}%`}
            onValueChange={(v) => setS({ ...s, retention: (Array.isArray(v) ? v[0]! : (v as number)) / 100 })}
            onValueCommitted={(v) => void save({ retention: (Array.isArray(v) ? v[0]! : (v as number)) / 100 })}
          />
          {pct > 95 && <p className="rvi-warn">Above 95% the daily workload grows very fast.</p>}
        </div>
        <SwitchField label="Advanced grading" description="Four grades instead of Forgot and Remembered." checked={s.advancedGrading} onCheckedChange={(c) => void save({ advancedGrading: c })} />
        {error && (
          <p className="rvi-warn" role="alert">
            {error}
          </p>
        )}
      </PopoverContent>
    </Popover>
  )
}

function Session({ ids, advanced, onDone }: { ids: string[]; advanced: boolean; onDone: (n: { reviewed: number; forgotten: number }) => void }) {
  const [questions, setQuestions] = useState<GateQuestion[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [i, setI] = useState(0)
  const [outcome, setOutcome] = useState<Record<string, Outcome>>({})
  // The last grade waits here until the next one, so it can be undone.
  const [last, setLast] = useState<{ id: string; grade: Grade } | null>(null)
  const [regrade, setRegrade] = useState(false)
  const graded = useRef<Record<string, Grade>>({})

  useEffect(() => {
    let live = true
    fetchQuestions(ids)
      .then((qs) => live && setQuestions(qs))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
  }, [ids])

  const commit = (l: { id: string; grade: Grade } | null) => {
    if (!l) return
    graded.current[l.id] = l.grade
    if (outcome[l.id] === 'correct') setGrade(l.id, l.grade)
  }
  // Leaving the page sends the waiting grade.
  const lastRef = useRef(last)
  const outcomeRef = useRef(outcome)
  useEffect(() => {
    lastRef.current = last
    outcomeRef.current = outcome
  })
  useEffect(
    () => () => {
      const l = lastRef.current
      if (l && outcomeRef.current[l.id] === 'correct') setGrade(l.id, l.grade)
    },
    [],
  )

  const q = questions?.[i]
  const qOutcome = q ? outcome[q.id] : undefined
  const total = questions?.length ?? ids.length

  const grade = (g: Grade) => {
    if (!q || !qOutcome) return
    commit(last)
    const chosen: Grade = qOutcome === 'correct' ? g : 1
    setLast({ id: q.id, grade: chosen })
    setRegrade(false)
    if (i + 1 >= total) {
      graded.current[q.id] = chosen
      if (qOutcome === 'correct') setGrade(q.id, chosen)
      setLast(null)
      const all = Object.values(graded.current)
      onDone({ reviewed: all.length, forgotten: all.filter((x) => x === 1).length })
    }
    setI((n) => n + 1)
  }
  const changeLast = (g: Grade) => {
    if (!last) return
    setLast({ ...last, grade: outcome[last.id] === 'correct' ? g : 1 })
    setRegrade(false)
  }

  useEffect(
    () =>
      tinykeys(window, {
        f: (e) => {
          if (isTyping(e.target) || !qOutcome) return
          e.preventDefault()
          grade(1)
        },
        Space: (e) => {
          if (isTyping(e.target) || !qOutcome || (e.target as HTMLElement).closest('button, a')) return
          e.preventDefault()
          grade(qOutcome === 'correct' ? 3 : 1)
        },
        z: (e) => {
          if (isTyping(e.target) || !last) return
          e.preventDefault()
          setRegrade(true)
        },
        ...(advanced
          ? Object.fromEntries(
              ([1, 2, 3, 4] as Grade[]).map((g) => [
                String(g),
                (e: KeyboardEvent) => {
                  if (isTyping(e.target) || qOutcome !== 'correct') return
                  e.preventDefault()
                  grade(g)
                },
              ]),
            )
          : {}),
      }),
  )

  if (failed) return <ErrorRow message="The questions couldn't load." onRetry={() => window.location.reload()} />
  if (!questions) return <PageLoading label="Loading the questions" />
  if (!q) return null

  const lastQ = last ? questions.find((x) => x.id === last.id) : null
  const before = getProgress()[q.id]?.review
  const interval = (g: Grade) => (g === 1 ? 'tomorrow' : days(scheduleLocal(before, 'correct', g === 2 ? 1 : g === 3 ? 2 : 3).intervalDays))
  const choices: Grade[] = qOutcome !== 'correct' ? [1] : advanced ? [1, 2, 3, 4] : [1, 3]

  return (
    <div className="rvi-session">
      <h1 className="sr-only">Review session</h1>
      <div className="rvi-top">
        <Link to={GATE_ROUTES.review} className="rvi-back">
          ‹ Review
        </Link>
        <span className="rvi-pos tnum" aria-hidden="true">
          {i + 1} of {total}
        </span>
      </div>
      <div className="rvi-line" role="progressbar" aria-label="Review progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={i} aria-valuetext={`${i + 1} of ${total}`}>
        <span style={{ transform: `scaleX(${i / total})` }} />
      </div>
      {last && lastQ && (
        <p className="rvi-last">
          {regrade ? (
            <>
              Change the grade for {paperLabel(lastQ)}, {qLabel(lastQ)}:{' '}
              {(outcome[last.id] === 'correct' ? (advanced ? [1, 2, 3, 4] : [1, 3]) : [1]).map((g) => (
                <button key={g} type="button" className="rvi-link" aria-pressed={last.grade === g} onClick={() => changeLast(g as Grade)}>
                  {g === 3 && !advanced ? 'Remembered' : GRADES[g as Grade]}
                </button>
              ))}
            </>
          ) : (
            <>
              Last: {paperLabel(lastQ)}, {qLabel(lastQ)} · {last.grade === 3 && !advanced ? 'Remembered' : GRADES[last.grade]} ·{' '}
              <button type="button" className="rvi-link" onClick={() => setRegrade(true)} aria-keyshortcuts="z">
                Undo
              </button>
            </>
          )}
        </p>
      )}
      <QuestionView key={q.id} q={q} mode="review" keyboard reportToAssistant gradeLater onAttempt={(e: AttemptEvent) => setOutcome((o) => ({ ...o, [e.questionId]: e.outcome }))} />
      {qOutcome && (
        <div className="rvi-grades" data-n={choices.length} role="group" aria-label="How well did you remember?">
          {choices.map((g) => {
            const word = qOutcome !== 'correct' ? 'Next' : g === 3 && !advanced ? 'Remembered' : GRADES[g]
            const when = interval(g)
            return (
              <Button key={g} variant={g === 1 && qOutcome === 'correct' ? 'outline' : 'default'} className="rvi-grade" onClick={() => grade(g)} aria-label={`${word}, next ${when}`}>
                <span>{word}</span>
                <span className="rvi-when">{qOutcome !== 'correct' ? `Comes back ${when}` : when}</span>
              </Button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/** A key number on a toned tile. */
function Tile({ label, value, note, tone, icon }: { label: string; value: string; note?: string; tone: string; icon: LucideIcon }) {
  return (
    <div className="rvi-tile" data-tone={tone}>
      <span className="rvi-icon" aria-hidden="true">
        <Icon icon={icon} size={16} />
      </span>
      <p className="rvi-tile-label">{label}</p>
      <p className="rvi-tile-value tnum">{value}</p>
      {note && <p className="rvi-tile-note">{note}</p>}
    </div>
  )
}

export default function GateReviewInk() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const inSession = params.get('session') === '1'
  useEffect(() => ensureGateSync(user?.username), [user?.username])
  const [round, setRound] = useState(0)
  const res = useApi(() => loadQueue(SESSION), [round, user?.username], { cacheKey: undefined, skip: !user })
  const [today] = useState(() => indiaToday())
  const [finished, setFinished] = useState<{ reviewed: number; forgotten: number } | null>(null)
  const d = res.data
  const ids = useMemo(() => d?.due ?? [], [d])

  // The server's list starts tomorrow; today's bar is what is due now.
  const forecast = useMemo(() => next14({ ...(d?.upcoming ?? {}), [today]: d?.dueCount ?? 0 }, today), [d, today])
  const tomorrow = forecast[1]?.due ?? 0
  const total14 = forecast.reduce((a, x) => a + x.due, 0)
  const due = d?.dueCount ?? 0
  const minutes = Math.max(1, Math.round((Math.min(due, d?.available ?? due) * 30) / 60))
  const start = () => setParams({ session: '1' })

  const fact = !user
    ? 'Sign in and the questions you get wrong come back here on the right day.'
    : !d
      ? undefined
      : due
        ? `${due} due · about ${minutes} min`
        : `Nothing is due. Next: ${tomorrow ? `${tomorrow} ${tomorrow === 1 ? 'question' : 'questions'} tomorrow` : 'nothing scheduled tomorrow'}.`

  if (inSession && d && ids.length && !finished)
    return (
      <GateFrame title="Review" bare>
        <Session
          ids={ids}
          advanced={!!d.settings?.advancedGrading}
          onDone={(n) => {
            setFinished(n)
            setParams({}, { replace: true })
          }}
        />
      </GateFrame>
    )

  const r = d?.retention
  return (
    <GateFrame
      title="Review"
      fact={fact}
      primary={
        due > 0 ? (
          <Button onClick={start} aria-keyshortcuts="Enter">
            Start review ({Math.min(due, d?.available ?? due)})
          </Button>
        ) : undefined
      }
      secondary={
        due > 0 ? (
          <Button variant="ghost" render={<Link to={`${GATE_ROUTES.practice}?status=due`} />}>
            Browse due
          </Button>
        ) : undefined
      }
    >
      <div className="rvi">
        {res.error && !d && <ErrorRow message="Your review queue couldn't load." onRetry={res.refetch} />}
        {res.loading && !d && <PageLoading label="Loading your review" />}
        {finished && (
          <div className="rvi-done rvi-card" data-tone="jade" role="status">
            <span className="rvi-icon" aria-hidden="true">
              <Icon icon={CircleCheck} size={16} />
            </span>
            <p>
              {finished.reviewed} reviewed
              {finished.forgotten ? ` · ${finished.forgotten} forgotten ${finished.forgotten === 1 ? 'comes' : 'come'} back tomorrow` : ''}.
            </p>
            <button
              type="button"
              className="rvi-link"
              onClick={() => {
                setFinished(null)
                setRound((n) => n + 1)
              }}
            >
              Back to review
            </button>
          </div>
        )}
        {d && (
          <div className="rvi-tiles">
            <Tile label="Due today" value={String(due)} note={due ? `about ${minutes} min` : 'all caught up'} tone={due ? 'amber' : 'jade'} icon={due ? CalendarClock : CircleCheck} />
            <Tile label="Tomorrow" value={String(tomorrow)} note={tomorrow === 1 ? 'question' : 'questions'} tone="blue" icon={Sunrise} />
            <Tile label="Next 14 days" value={String(total14)} note="in all" tone="violet" icon={CalendarDays} />
            {r && r.share != null && (
              <Tile label="Recall" value={`${Math.round(r.share * 100)}%`} note={`target ${Math.round((d.settings?.retention ?? 0.9) * 100)}%`} tone="indigo" icon={Brain} />
            )}
          </div>
        )}
        {user && d && !due && !finished && (
          <section className="rvi-card rvi-how" aria-labelledby="rvi-how">
            <h2 id="rvi-how" className="rvi-h">
              {d.retention?.answered ? 'Nothing to review right now' : 'How review works'}
            </h2>
            <ol className="rvi-steps">
              <li>
                <span className="rvi-step-n" aria-hidden="true">1</span>
                <span>Get a question wrong and it comes back here tomorrow.</span>
              </li>
              <li>
                <span className="rvi-step-n" aria-hidden="true">2</span>
                <span>Get it right and it comes back later: 1, 3 or 6 days the first time, by how sure you were.</span>
              </li>
              <li>
                <span className="rvi-step-n" aria-hidden="true">3</span>
                <span>Each time you remember it, the gap before it comes back grows.</span>
              </li>
            </ol>
            <Button variant="outline" render={<Link to={`${GATE_ROUTES.practice}?status=unseen`} />}>
              Practise new questions
            </Button>
          </section>
        )}
        {d && (
          <section className="rvi-card">
            {total14 > 0 ? (
              <ChartFrame
                as="h2"
                title="Next 14 days"
                summary={`Questions due each day for the next 14 days: ${total14} in all.`}
                table={{
                  columns: [
                    { key: 'label', label: 'Day' },
                    { key: 'due', label: 'Due', numeric: true },
                  ],
                  rows: forecast.map((x) => ({ label: x.label, due: x.due })),
                }}
              >
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={forecast} margin={{ top: 4, right: 0, bottom: 0, left: -24 }}>
                    <CartesianGrid vertical={false} stroke="var(--hair)" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} tick={TICK} interval="preserveStartEnd" minTickGap={12} />
                    <YAxis tickLine={false} axisLine={false} width={48} tick={TICK} allowDecimals={false} tickCount={4} />
                    <Bar dataKey="due" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                      {forecast.map((x, k) => (
                        <Cell key={x.day} className={k === 0 ? 'rvi-bar-now' : 'rvi-bar'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartFrame>
            ) : (
              <>
                <h2 className="rvi-h">Next 14 days</h2>
                <p className="rvi-quiet">Nothing is scheduled yet. Questions join the calendar as you answer them.</p>
              </>
            )}
          </section>
        )}
        {d && (
          <dl className="rvi-facts rvi-card tnum">
            {d.today && (d.today.reviewed > 0 || d.today.forgotten > 0) && (
              <div>
                <dt>Today</dt>
                <dd>
                  {d.today.reviewed} reviewed · {d.today.forgotten} forgotten
                </dd>
              </div>
            )}
            {d.settings && (
              <div>
                <dt>Settings</dt>
                <dd>
                  At most {d.settings.maxPerDay} a day · target {Math.round(d.settings.retention * 100)}% · <SettingsPopover settings={d.settings} onSaved={res.refetch} />
                </dd>
              </div>
            )}
            {!!d.suspendedCount && (
              <div>
                <dt>Suspended</dt>
                <dd>{d.suspendedCount} out of the queue</dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </GateFrame>
  )
}
