/*
  GATE → Planner under Nexora Ink (docs/redesign/04 §3.10): a week-by-week
  plan to exam day that fits the hours you have. Settings on the left (the
  sitting or a date, hours a day, days, priorities), the week on the right
  (phones: today, the next seven days, then later; settings in a drawer).
  The engine is gate/insights/planner.ts; blocks done or moved are saved on
  the plan (`blocks`, GET/PUT /api/gate/me/plan) and placed by
  gate/ink/planner.ts. Everything saves by itself (800 ms after the last
  change) and says "Saved"; there is no Save button. One primary: "Start
  today's first task". Not yet: dragging blocks (the "Move to…" menu is the
  way to move one) and the progress chart.
*/
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from '@/components/sc/drawer'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { Segmented } from '@/components/sc/segmented'
import { Slider } from '@/components/sc/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/sc/toggle-group'
import { ErrorRow } from '@/components/page/ErrorRow'
import { Icon } from '@/components/icon/Icon'
import { CalendarArrowUp, ChevronLeft, ChevronRight, Circle, CircleCheck } from '@/components/icon/lucide'
import { toast } from '@/components/shell/feedback/toast'
import { useViewport } from '@/components/shell/useViewport'
import { useAuth } from '@/context/AuthContext'
import { gateApi, type StudyPlan } from '@/gate/api'
import { GateFrame } from '@/gate/ink/GateFrame'
import { blockTitle, carriedOver, dayLabel, parseWeek, placeBlocks, shiftDay, toIcs, weekDates, weekStart, withBlock, type Block } from '@/gate/ink/planner'
import { generatePlan } from '@/gate/insights/planner'
import { DEFAULT_PLAN, usePlanInputs, useStudyPlan, writeLocalPlan } from '@/gate/insights/planInputs'
import { shortSubject } from '@/gate/insights/subjects'
import { indiaToday, sessionById, sessionsFor, type ExamSession } from '@/gate/examSchedule'
import { useGateExam } from '@/gate/shell/examStore'
import { practiceLink, testLink } from '@/gate/shell/links'
import { useGateSummary } from '@/gate/shell/useGateData'
import './planner-ink.css'

const DAY_ITEMS = [
  { d: 1, short: 'M', long: 'Monday' },
  { d: 2, short: 'T', long: 'Tuesday' },
  { d: 3, short: 'W', long: 'Wednesday' },
  { d: 4, short: 'T', long: 'Thursday' },
  { d: 5, short: 'F', long: 'Friday' },
  { d: 6, short: 'S', long: 'Saturday' },
  { d: 0, short: 'S', long: 'Sunday' },
]
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
type Prio = 'skip' | 'normal' | 'high'
const prioOf = (v: number | undefined): Prio => (v === 0 ? 'skip' : v === 3 ? 'high' : 'normal')
const PRIO_VALUE: Record<Prio, number> = { skip: 0, normal: 2, high: 3 }

function taskHref(b: Block): string {
  const t = b.task
  if (t.kind === 'mock') return testLink({ preset: 'full' })
  return practiceLink({ subject: t.subject, topic: t.topic })
}

/** The exam date row: the sittings of the paper, another date (day, month, year in Indian order), or none. */
function ExamField({ plan, paper, disabled, onChange }: { plan: StudyPlan; paper: 'CSE' | 'DA' | 'BOTH'; disabled: boolean; onChange: (p: Partial<StudyPlan>) => void }) {
  const sittings = sessionsFor(paper)
  const choice = plan.examSession && plan.examSession !== 'other' ? plan.examSession : plan.examDate ? 'other' : 'none'
  const today = indiaToday()
  const [y, m, d] = (plan.examDate ?? '').split('-')
  const setDate = (yy: string, mm: string, dd: string) => {
    const last = new Date(Number(yy), Number(mm), 0).getDate()
    const day = String(Math.min(Number(dd), last)).padStart(2, '0')
    onChange({ examDate: `${yy}-${mm}-${day}`, examSession: 'other' })
  }
  const year = Number(today.slice(0, 4))
  return (
    <div className="pli-field">
      <label htmlFor="pli-exam" className="pli-label">
        Exam
      </label>
      <NativeSelect
        id="pli-exam"
        value={choice}
        disabled={disabled}
        onChange={(e) => {
          const v = e.target.value
          if (v === 'none') onChange({ examDate: null, examSession: null })
          else if (v === 'other') setDate(y || String(year + 1), m || '02', d || '01')
          else {
            const s = sessionById(v)
            // A sitting belongs to one paper; the plan follows it (the server refuses a CS sitting on a DA plan).
            if (s) onChange({ examDate: s.date, examSession: s.id as ExamSession, ...(plan.exam === 'BOTH' ? {} : { exam: s.paper }) })
          }
        }}
      >
        {sittings.map((s) => (
          <NativeSelectOption key={s.id} value={s.id}>
            {s.id} · {dayLabel(s.date)}, {s.shift}
          </NativeSelectOption>
        ))}
        <NativeSelectOption value="other">Another date</NativeSelectOption>
        <NativeSelectOption value="none">No date yet (a 12-week plan)</NativeSelectOption>
      </NativeSelect>
      {choice === 'other' && plan.examDate && (
        <fieldset className="pli-date" disabled={disabled}>
          <legend className="sr-only">Exam date</legend>
          <NativeSelect aria-label="Day" value={d} onChange={(e) => setDate(y, m, e.target.value)}>
            {Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')).map((v) => (
              <NativeSelectOption key={v} value={v}>
                {Number(v)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <NativeSelect aria-label="Month" value={m} onChange={(e) => setDate(y, e.target.value, d)}>
            {MONTHS.map((name, i) => (
              <NativeSelectOption key={name} value={String(i + 1).padStart(2, '0')}>
                {name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <NativeSelect aria-label="Year" value={y} onChange={(e) => setDate(e.target.value, m, d)}>
            {[year, year + 1, year + 2].map((v) => (
              <NativeSelectOption key={v} value={String(v)}>
                {v}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </fieldset>
      )}
    </div>
  )
}

function Rail({ plan, paper, readOnly, subjects, onChange }: { plan: StudyPlan; paper: 'CSE' | 'DA' | 'BOTH'; readOnly: boolean; subjects: { id: string; name: string }[]; onChange: (p: Partial<StudyPlan>) => void }) {
  const raised = subjects.filter((s) => prioOf(plan.priorities[s.id]) !== 'normal').length
  return (
    <div className="pli-rail-body">
      <ExamField plan={plan} paper={paper} disabled={readOnly} onChange={onChange} />
      <div className="pli-field">
        <span className="pli-label" id="pli-hours">
          Hours a day
        </span>
        <Slider aria-labelledby="pli-hours" min={0.5} max={12} step={0.5} value={plan.hoursPerDay} disabled={readOnly} valueText={(v) => `${v} h`} showValue onValueChange={(v) => onChange({ hoursPerDay: Array.isArray(v) ? v[0] : v })} />
      </div>
      <div className="pli-field">
        <span className="pli-label" id="pli-days">
          Study days
        </span>
        <ToggleGroup
          aria-labelledby="pli-days"
          multiple
          value={plan.days.map(String)}
          disabled={readOnly}
          onValueChange={(v: string[]) => v.length && onChange({ days: v.map(Number).sort() })}
          className="pli-days"
        >
          {DAY_ITEMS.map((x) => (
            <ToggleGroupItem key={x.d} value={String(x.d)} aria-label={x.long} title={x.long}>
              {x.short}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <Collapsible className="pli-prio">
        <CollapsibleTrigger className="pli-prio-trigger">
          Priorities: {raised ? `${raised} changed` : 'all normal'}
          <Icon icon={ChevronRight} size={16} className="pli-prio-chev" />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ul className="pli-prio-list">
            {subjects.map((s) => (
              <li key={s.id}>
                <span>{shortSubject(s.name)}</span>
                <Segmented<Prio>
                  size="sm"
                  label={`${s.name} priority`}
                  value={prioOf(plan.priorities[s.id])}
                  options={[
                    { value: 'skip', label: 'Skip' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'high', label: 'High' },
                  ]}
                  onValueChange={(v) => !readOnly && onChange({ priorities: { ...plan.priorities, [s.id]: PRIO_VALUE[v] } })}
                />
              </li>
            ))}
          </ul>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}

function BlockCard({ b, today, readOnly, onDone, onMove }: { b: Block; today: string; readOnly: boolean; onDone: (b: Block) => void; onMove: (b: Block, to: string) => void }) {
  const t = b.task
  const targets = [today, shiftDay(today, 1), shiftDay(today, 2), shiftDay(today, 3), shiftDay(today, 7)].filter((d) => d !== b.date)
  const name = blockTitle(t)
  const head = t.kind === 'mock' ? 'Full mock test' : `${t.kind === 'revise' ? 'Revise ' : ''}${shortSubject(t.subjectName ?? t.subject ?? 'Mixed')}`
  return (
    <div className="pli-block" data-kind={t.kind} data-done={b.done || undefined} role="group" aria-label={name}>
      <Link className="pli-block-title" to={taskHref(b)} title={name}>
        {head}
      </Link>
      {t.topicName && <span className="pli-block-topic">{t.topicName}</span>}
      <span className="pli-block-facts tnum">
        {t.hours} h{t.questions ? ` · ${t.questions} PYQs` : ''}
        {b.date !== b.planned && ` · from ${dayLabel(b.planned)}`}
      </span>
      {!readOnly && (
        <span className="pli-block-acts">
          <Button variant="ghost" size="icon-sm" aria-pressed={b.done} aria-label={b.done ? `Done: ${name}. Mark not done` : `Mark done: ${name}`} title={b.done ? 'Done' : 'Mark done'} onClick={() => onDone(b)}>
            <Icon icon={b.done ? CircleCheck : Circle} size={16} />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Move ${name} to another day`} title="Move to…" />}>
              <Icon icon={CalendarArrowUp} size={16} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Move to</DropdownMenuLabel>
                {targets.map((d) => (
                  <DropdownMenuItem key={d} onClick={() => onMove(b, d)}>
                    {d === today ? 'Today' : d === shiftDay(today, 1) ? 'Tomorrow' : dayLabel(d)}
                  </DropdownMenuItem>
                ))}
                {b.date !== b.planned && <DropdownMenuItem onClick={() => onMove(b, b.planned)}>Back to {dayLabel(b.planned)}</DropdownMenuItem>}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </span>
      )}
    </div>
  )
}

function DayColumn({ date, today, blocks: all, carried, readOnly, studyDay, onDone, onMove, head, level = 3 }: { date: string; today: string; blocks: Block[]; carried?: Block[]; readOnly: boolean; studyDay: boolean; onDone: (b: Block) => void; onMove: (b: Block, to: string) => void; head?: ReactNode; level?: 2 | 3 }) {
  // A missed block lives in today's "Carried over", not twice: past days show what was done.
  const past = date < today
  const blocks = past ? all.filter((b) => b.done) : all
  const missed = past && all.length > blocks.length
  const H = level === 2 ? 'h2' : 'h3'
  return (
    <section className="pli-day" data-today={date === today || undefined} data-past={past || undefined} aria-label={dayLabel(date, true)}>
      <H className="pli-day-h">{head ?? (date === today ? `Today · ${dayLabel(date)}` : dayLabel(date))}</H>
      {carried && carried.length > 0 && (
        <div className="pli-carried">
          <p className="pli-carried-h">Carried over ({carried.length})</p>
          {carried.map((b) => (
            <BlockCard key={b.id} b={b} today={today} readOnly={readOnly} onDone={onDone} onMove={onMove} />
          ))}
        </div>
      )}
      {blocks.map((b) => (
        <BlockCard key={b.id} b={b} today={today} readOnly={readOnly} onDone={onDone} onMove={onMove} />
      ))}
      {missed && <p className="pli-rest">Carried over to today</p>}
      {!blocks.length && !missed && !(carried && carried.length) && <p className="pli-rest">{studyDay ? 'Nothing planned' : 'Rest day'}</p>}
    </section>
  )
}

export default function GatePlannerInk() {
  const { user } = useAuth()
  const phone = useViewport() === 'phone'
  const [exam] = useGateExam()
  const stored = useStudyPlan()
  const summary = useGateSummary()
  const inputs = usePlanInputs(exam)
  const [params, setParams] = useSearchParams()
  const [draft, setDraft] = useState<StudyPlan | null>(null)
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [settingsOpen, setSettingsOpen] = useState(false)
  const plan = draft ?? stored.plan ?? DEFAULT_PLAN
  // The sittings follow the frame's paper menu (examStore), like every GATE page.
  const paper: 'CSE' | 'DA' | 'BOTH' = plan.exam === 'BOTH' ? 'BOTH' : exam
  const today = indiaToday()
  const readOnly = !!plan.examDate && plan.examDate < today

  const gen = useMemo(
    () =>
      inputs.subjects.length
        ? generatePlan({ plan, subjects: inputs.subjects, weight: inputs.weight, topicCount: inputs.topicCount, bySubject: summary.data?.bySubject ?? [], byTopic: summary.data?.byTopic ?? [] })
        : null,
    [plan, inputs, summary.data],
  )
  const byDay = useMemo(() => placeBlocks(gen?.days ?? [], plan.blocks ?? undefined), [gen, plan.blocks])
  const carried = useMemo(() => carriedOver(byDay, today), [byDay, today])

  // Autosave: 800 ms after the last change; the browser keeps a copy too.
  const latest = useRef(plan)
  latest.current = plan
  useEffect(() => {
    if (!draft) return
    const t = window.setTimeout(async () => {
      const p = latest.current
      writeLocalPlan(p)
      if (!user) return setSaveState('saved')
      setSaveState('saving')
      try {
        const r = await gateApi.savePlan(p)
        stored.query.setData(r.plan)
        setSaveState('saved')
      } catch {
        setSaveState('error')
      }
    }, 800)
    return () => window.clearTimeout(t)
    // stored.query.setData is stable; save once per change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft, user])
  const change = (patch: Partial<StudyPlan>) => {
    setDraft({ ...plan, ...patch })
    setSaveState('saving')
  }

  const onDone = (b: Block) => change({ blocks: withBlock(plan.blocks ?? undefined, b, { done: !b.done }) })
  const onMove = (b: Block, to: string) => {
    const before = plan.blocks ?? undefined
    change({ blocks: withBlock(before, b, { movedTo: to }) })
    toast.undo(`Moved to ${to === today ? 'today' : dayLabel(to)}`, { undo: () => setDraft((d) => ({ ...(d ?? plan), blocks: before ?? null })) })
  }

  // The week shown: ?week=YYYY-MM-DD (its Monday), else this week. J/K and ←/→ change it.
  const monday = parseWeek(params.get('week')) ?? weekStart(today)
  const goWeek = (n: number) => setParams((p) => {
    const next = new URLSearchParams(p)
    const w = shiftDay(monday, 7 * n)
    if (w === weekStart(today)) next.delete('week')
    else next.set('week', w)
    return next
  }, { replace: true })
  const goRef = useRef(goWeek)
  goRef.current = goWeek
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (e.metaKey || e.ctrlKey || e.altKey || (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(el.tagName) || el.closest('[role=slider],[role=radiogroup],[role=group],[role=menu]')))) return
      if (e.key === 'j' || e.key === 'ArrowRight') goRef.current(1)
      else if (e.key === 'k' || e.key === 'ArrowLeft') goRef.current(-1)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const sitting = plan.examSession && plan.examSession !== 'other' ? sessionById(plan.examSession) : undefined
  const daysLeft = plan.examDate ? Math.round((Date.parse(`${plan.examDate}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000) : null
  const nextSitting = sessionsFor(paper)[0]
  const firstToday = [...carried, ...(byDay.get(today) ?? [])].find((b) => !b.done)
  const revisionFrom = gen?.weeks.find((w) => w.phase === 'revise')?.start
  const mockFrom = gen?.weeks.find((w) => w.phase === 'mock')?.start

  const fact = readOnly
    ? `Your exam was on ${dayLabel(plan.examDate!, true)}.`
    : `Week of ${dayLabel(monday)}${daysLeft !== null && daysLeft >= 0 ? ` · ${daysLeft} days to ${sitting?.id ?? 'the exam'}` : ''}${gen ? ` · ${gen.weeks.filter((w) => w.end >= today).length} weeks left` : ''}`

  const downloadIcs = () => {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z')
    const url = URL.createObjectURL(new Blob([toIcs(byDay, today, stamp)], { type: 'text/calendar' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'gate-plan.ics'
    a.click()
    URL.revokeObjectURL(url)
  }

  const rail = <Rail plan={plan} paper={paper} readOnly={readOnly} subjects={inputs.subjects} onChange={change} />
  const fit = gen && (
    <div className="pli-fit">
      <p>
        <strong className="tnum">{gen.totalHours} h</strong> of study on <span className="tnum">{gen.studyDays}</span> days{plan.examDate ? ' before the exam' : ' over 12 weeks'}.
      </p>
      {revisionFrom && <p>Revision from {dayLabel(revisionFrom)}{mockFrom ? `, full mocks from ${dayLabel(mockFrom)}` : ''}.</p>}
      {gen.studyDays < 14 && !readOnly && <p className="pli-warn">Few study days left. Add a day a week, or raise the subjects that carry the most marks.</p>}
    </div>
  )
  const saved = (
    <span className="pli-saved" aria-live="polite" data-state={saveState}>
      {saveState === 'saving' ? 'Saving…' : saveState === 'saved' ? 'Saved' : saveState === 'error' ? 'Couldn’t save. Kept on this device.' : ''}
    </span>
  )

  const loading = (stored.loading || inputs.loading) && !gen
  const week = weekDates(monday)
  return (
    <GateFrame
      title="Planner"
      fact={fact}
      primary={
        firstToday && !readOnly ? (
          <Button render={<Link to={taskHref(firstToday)} />} nativeButton={false}>
            Start today’s first task
          </Button>
        ) : undefined
      }
      secondary={
        gen ? (
          <Button variant="secondary" onClick={downloadIcs}>
            Add to calendar (.ics)
          </Button>
        ) : undefined
      }
    >
      <div className="pli">
        {!plan.examDate && nextSitting && !readOnly && (
          <p className="pli-note">
            Using a 12-week plan. {nextSitting.id} is on {dayLabel(nextSitting.date, true)}.{' '}
            <button type="button" className="pli-link" onClick={() => change({ examDate: nextSitting.date, examSession: nextSitting.id, ...(plan.exam === 'BOTH' ? {} : { exam: nextSitting.paper }) })}>
              Use this date
            </button>
          </p>
        )}
        {saveState === 'error' && <ErrorRow message="Couldn’t save your plan. It is kept on this device." onRetry={() => change({})} />}
        {phone ? (
          <>
            <div className="pli-phone-bar">
              <Button variant="secondary" size="sm" onClick={() => setSettingsOpen(true)}>
                Plan settings
              </Button>
              {saved}
            </div>
            <Drawer open={settingsOpen} onOpenChange={setSettingsOpen}>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Plan settings</DrawerTitle>
                </DrawerHeader>
                <div className="pli-drawer">
                  {rail}
                  {fit}
                </div>
              </DrawerContent>
            </Drawer>
            {loading ? (
              <p className="pli-note">Laying out your plan…</p>
            ) : (
              <div className="pli-list">
                {Array.from({ length: 8 }, (_, i) => shiftDay(today, i)).map((d) => (
                  <DayColumn key={d} level={2} date={d} today={today} blocks={byDay.get(d) ?? []} carried={d === today ? carried : undefined} readOnly={readOnly} studyDay={plan.days.includes(new Date(`${d}T00:00:00Z`).getUTCDay())} onDone={onDone} onMove={onMove} />
                ))}
                <p className="pli-note">
                  Later: {[...byDay.keys()].filter((d) => d > shiftDay(today, 7)).length} more study days, to {plan.examDate ? dayLabel(plan.examDate, true) : 'the end of the 12 weeks'}.
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="pli-grid">
            <aside className="pli-rail" aria-label="Plan settings">
              {rail}
              {fit}
            </aside>
            <div className="pli-main">
              <div className="pli-weekbar">
                <Button variant="ghost" size="icon-sm" aria-label="Previous week" aria-keyshortcuts="K ArrowLeft" onClick={() => goWeek(-1)}>
                  <Icon icon={ChevronLeft} size={16} />
                </Button>
                <h2 className="pli-week-h">Week of {dayLabel(monday, true)}</h2>
                <Button variant="ghost" size="icon-sm" aria-label="Next week" aria-keyshortcuts="J ArrowRight" onClick={() => goWeek(1)}>
                  <Icon icon={ChevronRight} size={16} />
                </Button>
                {monday !== weekStart(today) && (
                  <Button variant="ghost" size="sm" onClick={() => goWeek(Math.round((Date.parse(weekStart(today)) - Date.parse(monday)) / (7 * 86_400_000)))}>
                    This week
                  </Button>
                )}
                {saved}
              </div>
              {loading ? (
                <p className="pli-note">Laying out your plan…</p>
              ) : (
                <div className="pli-week">
                  {week.map((d) => (
                    <DayColumn key={d} date={d} today={today} blocks={byDay.get(d) ?? []} carried={d === today ? carried : undefined} readOnly={readOnly} studyDay={plan.days.includes(new Date(`${d}T00:00:00Z`).getUTCDay())} onDone={onDone} onMove={onMove} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </GateFrame>
  )
}
