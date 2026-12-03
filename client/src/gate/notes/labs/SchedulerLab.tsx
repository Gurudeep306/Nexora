/*
  Scheduler Lab (Operating Systems, Chapter 2 Live Lab). Two tabs share one
  process table (name, arrival, CPU / I/O bursts, priority; presets, add and
  remove rows):

    gantt    pick an algorithm (FCFS, SJF, SRTF, RR with a quantum, priority
             either way, LJF, LRTF, HRRN) and a switch cost, then step through
             the schedule: the Gantt chart, the CPU, the ready queue, I/O and
             the AT / BT / CT / TAT / WT / RT table build one decision at a
             time, each explained in words (Step / Back / Play / Reset, speed)
    compare  every algorithm on the same table: average waiting, turnaround
             and response time and CPU utilisation as bars, the best marked

  All scheduling is in ./schedLogic.ts, a port of the reference scheduler
  (content/gate-notes/_checks/os/schedlib.py) tested on its vectors. Every
  control is a real button, select or input; tabs follow the WAI-ARIA pattern;
  the step explanation is an aria-live="polite" region. Colours come from the
  theme tokens only, so every theme and dark mode work. Play is off under
  prefers-reduced-motion.
*/
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'
import { Select } from '@/components/ui'
import {
  ALGOS,
  MAX_PROCS,
  MAX_TIME,
  PRESETS,
  TICK,
  algoInfo,
  checkInput,
  compareAll,
  fmtT,
  parseBursts,
  rat,
  ratNum,
  ratText,
  schedule,
  type Algo,
  type Options,
  type ProcIn,
  type Rat,
  type SchedResult,
  type Segment,
} from './schedLogic'

export type SchedTab = 'gantt' | 'compare'

const TABS: { id: SchedTab; label: string }[] = [
  { id: 'gantt', label: 'Gantt chart' },
  { id: 'compare', label: 'Compare algorithms' },
]

interface Row {
  key: number
  name: string
  arrival: string
  bursts: string
  priority: string
}

let nextKey = 1
const toRows = (procs: ProcIn[]): Row[] =>
  procs.map((p) => ({ key: nextKey++, name: p.name, arrival: String(p.arrival), bursts: p.bursts.join(', '), priority: String(p.priority) }))

const reduceMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Parse the rows; per-row problems are reported by checkInput (plus the bursts parser's own words). */
function parseRows(rows: Row[]): { procs: ProcIn[]; rowErrors: Record<number, string[]> } {
  const rowErrors: Record<number, string[]> = {}
  const procs = rows.map((r) => {
    const errs: string[] = []
    const b = parseBursts(r.bursts)
    if ('error' in b) errs.push(`bursts ${b.error}`)
    const arrival = r.arrival.trim() === '' ? NaN : Number(r.arrival)
    if (!/^\d+(\.\d)?$/.test(r.arrival.trim())) errs.push('arrival must be 0 or more, at most one decimal place')
    const priority = r.priority.trim() === '' ? 0 : Number(r.priority.replace('−', '-'))
    if (!/^-?\d{1,2}$/.test(r.priority.trim().replace('−', '-') || '0')) errs.push('priority must be a whole number')
    if (errs.length) rowErrors[r.key] = errs
    return { name: r.name.trim(), arrival, bursts: 'bursts' in b ? b.bursts : [], priority }
  })
  return { procs, rowErrors }
}

export default function SchedulerLab({ tab: initial = 'gantt', title }: { tab?: string; title?: string }) {
  const [tab, setTab] = useState<SchedTab>(initial === 'compare' ? 'compare' : 'gantt')
  const uid = useId()
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const [rows, setRows] = useState<Row[]>(() => toRows(PRESETS[0].procs))
  const [algo, setAlgo] = useState<Algo>('fcfs')
  const [quantum, setQuantum] = useState('2')
  const [cs, setCs] = useState('0')
  const [csFirst, setCsFirst] = useState(false)
  const [highIsBig, setHighIsBig] = useState(false)

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, k: number) => {
    const last = TABS.length - 1
    const to = e.key === 'ArrowRight' ? (k === last ? 0 : k + 1) : e.key === 'ArrowLeft' ? (k === 0 ? last : k - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1
    if (to < 0) return
    e.preventDefault()
    setTab(TABS[to].id)
    refs.current[to]?.focus()
  }

  const { procs, rowErrors } = useMemo(() => parseRows(rows), [rows])
  const opt: Options = useMemo(
    () => ({ quantum: quantum.trim() === '' ? NaN : Number(quantum), cs: cs.trim() === '' ? 0 : Number(cs), csFirst, highIsBig }),
    [quantum, cs, csFirst, highIsBig],
  )
  // The compare tab runs round robin too, so it needs a valid quantum whatever is picked.
  const errors = useMemo(() => {
    const bad = rows.filter((r) => rowErrors[r.key]).map((r) => `${r.name || 'A row'}: ${rowErrors[r.key].join('; ')}.`)
    return bad.length ? bad : checkInput(procs, tab === 'compare' ? 'rr' : algo, opt)
  }, [rowErrors, rows, procs, algo, opt, tab])

  const usesPriority = tab === 'compare' || algo === 'prio' || algo === 'prio-p'
  const usesQuantum = tab === 'compare' || algo === 'rr'

  const setRow = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)))
  const addRow = () =>
    setRows((rs) => {
      const used = new Set(rs.map((r) => r.name))
      let k = rs.length + 1
      while (used.has(`P${k}`)) k++
      const lastArrival = Math.max(0, ...rs.map((r) => Number(r.arrival) || 0))
      return [...rs, { key: nextKey++, name: `P${k}`, arrival: String(lastArrival + 1), bursts: '3', priority: '0' }]
    })
  const applyPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id)!
    setRows(toRows(p.procs))
    if (p.algo) setAlgo(p.algo)
    if (p.quantum) setQuantum(String(p.quantum))
    setCs(String(p.cs ?? 0))
  }

  return (
    <div className="lab sl" data-ui="lab">
      <div className="lab-head">
        <span className="lab-kicker">Live Lab</span>
        <span className="lab-title">{title || 'Scheduler Lab'}</span>
      </div>
      <div className="lab-tabs" role="tablist" aria-label="Scheduler Lab tools">
        {TABS.map((t, k) => (
          <button
            key={t.id}
            ref={(el) => {
              refs.current[k] = el
            }}
            type="button"
            role="tab"
            id={`${uid}-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`${uid}-panel`}
            tabIndex={tab === t.id ? 0 : -1}
            className={cn('lab-tab', tab === t.id && 'is-on')}
            onClick={() => setTab(t.id)}
            onKeyDown={(e) => onKey(e, k)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="lab-panel" role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${tab}`}>
        <div className="lab-inputs" role="group" aria-label="Example tables">
          {PRESETS.map((p) => (
            <button key={p.id} type="button" className="lab-btn" onClick={() => applyPreset(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
        <ProcessTable rows={rows} rowErrors={rowErrors} showPriority={usesPriority} onChange={setRow} onRemove={(key) => setRows((rs) => rs.filter((r) => r.key !== key))} onAdd={addRow} />
        <div className="lab-row sl-settings">
          {tab === 'gantt' && (
            <span className="sl-field">
              <label htmlFor={`${uid}-algo`}>Algorithm</label>
              <Select id={`${uid}-algo`} className="lab-select" value={algo} onChange={(e) => setAlgo(e.target.value as Algo)}>
                {ALGOS.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.short === a.name ? a.name : `${a.short}: ${a.name}`}
                  </option>
                ))}
              </Select>
            </span>
          )}
          {usesQuantum && (
            <span className="sl-field">
              <label htmlFor={`${uid}-q`}>Quantum{tab === 'compare' ? ' (RR)' : ''}</label>
              <input id={`${uid}-q`} className="lab-input sl-num" inputMode="decimal" value={quantum} onChange={(e) => setQuantum(e.target.value)} />
            </span>
          )}
          <span className="sl-field">
            <label htmlFor={`${uid}-cs`}>Switch cost</label>
            <input id={`${uid}-cs`} className="lab-input sl-num" inputMode="decimal" value={cs} onChange={(e) => setCs(e.target.value)} />
          </span>
          {Number(cs) > 0 && (
            <label className="sl-check">
              <input type="checkbox" checked={csFirst} onChange={(e) => setCsFirst(e.target.checked)} /> Charge the first dispatch too
            </label>
          )}
          {usesPriority && (
            <span className="sl-field">
              <label htmlFor={`${uid}-dir`}>Priority</label>
              <Select id={`${uid}-dir`} className="lab-select" value={highIsBig ? 'big' : 'small'} onChange={(e) => setHighIsBig(e.target.value === 'big')}>
                <option value="small">smaller number = higher</option>
                <option value="big">bigger number = higher</option>
              </Select>
            </span>
          )}
        </div>
        <p className="lab-hint">
          Times in units, at most one decimal place. Bursts alternate CPU, I/O, CPU (e.g. 3, 4, 2); each process has its own I/O device. Ties go to the
          earlier arrival, then the row listed first. Up to {MAX_PROCS} processes and {MAX_TIME} time units.
        </p>
        {errors.length > 0 ? (
          <div role="alert">
            <ul className="lab-warn sl-errors">
              {errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        ) : tab === 'gantt' ? (
          <GanttTool procs={procs} algo={algo} opt={opt} />
        ) : (
          <CompareTool procs={procs} opt={opt} />
        )}
      </div>
    </div>
  )
}

/* ── The process table ───────────────────────────────────────────────── */

function ProcessTable({
  rows,
  rowErrors,
  showPriority,
  onChange,
  onRemove,
  onAdd,
}: {
  rows: Row[]
  rowErrors: Record<number, string[]>
  showPriority: boolean
  onChange: (key: number, patch: Partial<Row>) => void
  onRemove: (key: number) => void
  onAdd: () => void
}) {
  const u = useId()
  return (
    <div className="sl-procs">
      <div className="lab-tt-wrap" tabIndex={0} role="group" aria-label="Process table, scrolls sideways">
        <table className="lab-tt sl-edit" data-ui="table">
          <caption className="sr-only">Processes to schedule</caption>
          <thead>
            <tr>
              <th scope="col" id={`${u}-h-name`}>
                Process
              </th>
              <th scope="col" id={`${u}-h-at`}>
                Arrival
              </th>
              <th scope="col" id={`${u}-h-b`}>
                Bursts <span className="sl-sub">CPU, I/O, CPU…</span>
              </th>
              {showPriority && (
                <th scope="col" id={`${u}-h-p`}>
                  Priority
                </th>
              )}
              <th scope="col">
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const bad = rowErrors[r.key]?.join(' ') ?? ''
              return (
                <tr key={r.key}>
                  <td>
                    <input
                      className="lab-input sl-name"
                      value={r.name}
                      maxLength={6}
                      aria-label={`Name of process ${i + 1}`}
                      spellCheck={false}
                      autoCapitalize="off"
                      onChange={(e) => onChange(r.key, { name: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      className="lab-input sl-num"
                      inputMode="decimal"
                      value={r.arrival}
                      aria-label={`Arrival time of ${r.name || `process ${i + 1}`}`}
                      aria-invalid={/arrival/.test(bad)}
                      onChange={(e) => onChange(r.key, { arrival: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      className="lab-input sl-bursts"
                      value={r.bursts}
                      aria-label={`Bursts of ${r.name || `process ${i + 1}`}: CPU, I/O, CPU`}
                      aria-invalid={/bursts/.test(bad)}
                      spellCheck={false}
                      onChange={(e) => onChange(r.key, { bursts: e.target.value })}
                    />
                  </td>
                  {showPriority && (
                    <td>
                      <input
                        className="lab-input sl-num"
                        inputMode="numeric"
                        value={r.priority}
                        aria-label={`Priority of ${r.name || `process ${i + 1}`}`}
                        aria-invalid={/priority/.test(bad)}
                        onChange={(e) => onChange(r.key, { priority: e.target.value })}
                      />
                    </td>
                  )}
                  <td>
                    <button type="button" className="lab-x" aria-label={`Remove ${r.name || `process ${i + 1}`}`} disabled={rows.length <= 1} onClick={() => onRemove(r.key)}>
                      ×
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <button type="button" className="lab-btn sl-add" onClick={onAdd} disabled={rows.length >= MAX_PROCS}>
        Add a process
      </button>
      {rows.length >= MAX_PROCS && <span className="lab-hint sl-inline"> {MAX_PROCS} processes is the most this lab takes.</span>}
    </div>
  )
}

/** Run one algorithm; a schedule that grows past the limit comes back as a message. */
function safeSchedule(procs: ProcIn[], algo: Algo, opt: Options): SchedResult | string {
  try {
    const r = schedule(procs, algo, opt)
    if (r.makespan > MAX_TIME * TICK) return `This schedule runs until t = ${fmtT(r.makespan)}; keep it within ${MAX_TIME} time units (shorter bursts, a smaller switch cost or a larger quantum).`
    return r
  } catch {
    return `This schedule runs past ${MAX_TIME} time units; use shorter bursts, a smaller switch cost or a larger quantum.`
  }
}

/* ── Gantt tab ───────────────────────────────────────────────────────── */

const SPEEDS = [
  { label: 'Slow', ms: 1800 },
  { label: 'Normal', ms: 1100 },
  { label: 'Fast', ms: 550 },
]

function GanttTool({ procs, algo, opt }: { procs: ProcIn[]; algo: Algo; opt: Options }) {
  const u = useId()
  const res = useMemo(() => safeSchedule(procs, algo, opt), [procs, algo, opt])
  const [pos, setPos] = useState<{ of: unknown; k: number }>({ of: null, k: 0 })
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [reduce] = useState(reduceMotion)
  const k = pos.of === res ? pos.k : 0
  const lastK = typeof res === 'string' ? 0 : res.steps.length - 1
  const go = (to: number) => setPos({ of: res, k: Math.max(0, Math.min(lastK, to)) })
  const isPlaying = playing && pos.of === res && k < lastK

  useEffect(() => {
    if (!isPlaying) return
    const id = window.setTimeout(() => {
      setPos({ of: res, k: k + 1 })
      if (k + 1 >= lastK) setPlaying(false)
    }, SPEEDS[speed].ms)
    return () => window.clearTimeout(id)
  }, [isPlaying, k, lastK, res, speed])

  if (typeof res === 'string') return <p className="lab-warn" role="alert">{res}</p>
  const step = res.steps[k]
  const showPrio = algo === 'prio' || algo === 'prio-p'
  const hasIo = res.procs.some((p) => p.io > 0)
  const atEnd = k === lastK
  const done = new Set(step.done)
  const started = new Set(step.started)
  const cell = (p: boolean, v: number) => (p ? fmtT(v) : '·')
  const span = res.makespan - Math.min(...res.procs.map((p) => p.arrival))
  const useful = res.segments.reduce((a, s) => a + (s.label === 'idle' || s.label === 'cs' ? 0 : s.end - s.start), 0)

  return (
    <div className="sl-gantt-tool">
      <div className="lab-row sl-controls" role="group" aria-label="Step through the schedule">
        <button type="button" className="lab-btn" onClick={() => (setPlaying(false), go(k - 1))} disabled={k === 0}>
          Back
        </button>
        <button type="button" className="lab-btn lab-btn--main" onClick={() => (setPlaying(false), go(k + 1))} disabled={atEnd}>
          Step
        </button>
        <button
          type="button"
          className="lab-btn"
          disabled={reduce}
          aria-describedby={reduce ? `${u}-rm` : undefined}
          onClick={() => {
            if (isPlaying) setPlaying(false)
            else {
              if (atEnd) setPos({ of: res, k: 0 })
              else setPos({ of: res, k })
              setPlaying(true)
            }
          }}
        >
          {isPlaying ? 'Pause' : atEnd && !reduce ? 'Replay' : 'Play'}
        </button>
        <button type="button" className="lab-btn" onClick={() => (setPlaying(false), go(0))} disabled={k === 0}>
          Reset
        </button>
        <button type="button" className="lab-btn" onClick={() => (setPlaying(false), go(lastK))} disabled={atEnd}>
          End
        </button>
        <span className="sl-field">
          <label htmlFor={`${u}-speed`}>Speed</label>
          <Select id={`${u}-speed`} className="lab-select" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} disabled={reduce}>
            {SPEEDS.map((s, i) => (
              <option key={s.label} value={i}>
                {s.label}
              </option>
            ))}
          </Select>
        </span>
      </div>
      {reduce && (
        <p className="lab-hint" id={`${u}-rm`}>
          Play is off because your device asks for reduced motion; use Step.
        </p>
      )}
      <p className="sl-clock">
        <span className="sl-clock-t">t = {fmtT(step.t)}</span>
        <span className="sl-meta">
          Step {k} of {lastK}
        </span>
      </p>
      <Gantt res={res} visible={step.seg} current={step.kind === 'start' || step.kind === 'end' ? -1 : step.seg - 1} />
      <div className="sl-state">
        <div className="sl-box">
          <span className="sl-box-label">CPU</span>
          <span className="sl-chip-row">
            {step.kind === 'switch' && step.running ? (
              <span className="sl-chip is-switch">switching to {step.running}</span>
            ) : step.kind === 'idle' ? (
              <span className="sl-chip is-idle">idle</span>
            ) : step.running ? (
              <span className="sl-chip is-run">{step.running}</span>
            ) : (
              <span className="sl-none">{atEnd ? 'all done' : 'not started'}</span>
            )}
          </span>
        </div>
        <div className="sl-box sl-box--wide">
          <span className="sl-box-label">Ready queue (head first)</span>
          <ol className="sl-chip-row sl-queue" aria-label={step.ready.length ? `Ready queue: ${step.ready.join(', ')}` : 'Ready queue empty'}>
            {step.ready.length ? (
              step.ready.map((n) => (
                <li key={n} className="sl-chip">
                  {n}
                  <small>
                    {fmtT(step.left[n])} left{showPrio ? ` · pr ${res.procs.find((p) => p.name === n)!.priority}` : ''}
                  </small>
                </li>
              ))
            ) : (
              <li className="sl-none">empty</li>
            )}
          </ol>
        </div>
        {hasIo && (
          <div className="sl-box">
            <span className="sl-box-label">In I/O</span>
            <span className="sl-chip-row">
              {step.io.length ? (
                step.io.map((x) => (
                  <span key={x.name} className="sl-chip is-io">
                    {x.name}
                    <small>back at {fmtT(x.until)}</small>
                  </span>
                ))
              ) : (
                <span className="sl-none">none</span>
              )}
            </span>
          </div>
        )}
      </div>
      <p className="sl-say" aria-live="polite">
        {step.text}
      </p>
      <div className="lab-tt-wrap" tabIndex={0} role="group" aria-label="Times table, scrolls sideways">
        <table className="lab-tt sl-times" data-ui="table">
          <caption className="sr-only">Times per process so far (· = not known yet)</caption>
          <thead>
            <tr>
              <th scope="col">Process</th>
              <th scope="col">
                <abbr title="arrival time">AT</abbr>
              </th>
              <th scope="col">
                <abbr title="CPU burst time">BT</abbr>
              </th>
              {hasIo && <th scope="col">I/O</th>}
              {showPrio && <th scope="col">Pri</th>}
              <th scope="col">
                <abbr title="completion time">CT</abbr>
              </th>
              <th scope="col">
                <abbr title="turnaround time = CT − AT">TAT</abbr>
              </th>
              <th scope="col">
                <abbr title={hasIo ? 'waiting time = TAT − BT − I/O' : 'waiting time = TAT − BT'}>WT</abbr>
              </th>
              <th scope="col">
                <abbr title="response time = first run − AT">RT</abbr>
              </th>
            </tr>
          </thead>
          <tbody>
            {res.procs.map((p) => {
              const fin = done.has(p.name)
              return (
                <tr key={p.name} className={cn(step.running === p.name && step.kind !== 'switch' && 'is-current')}>
                  <th scope="row">{p.name}</th>
                  <td>{fmtT(p.arrival)}</td>
                  <td>{fmtT(p.cpu)}</td>
                  {hasIo && <td>{fmtT(p.io)}</td>}
                  {showPrio && <td>{p.priority}</td>}
                  <td>{cell(fin, p.completion)}</td>
                  <td>{cell(fin, p.turnaround)}</td>
                  <td>{cell(fin, p.waiting)}</td>
                  <td>{cell(started.has(p.name), p.response)}</td>
                </tr>
              )
            })}
          </tbody>
          {atEnd && (
            <tfoot>
              <tr>
                <th scope="row">Average</th>
                <td colSpan={2 + (hasIo ? 1 : 0) + (showPrio ? 1 : 0) + 1} />
                <td>{ratText(res.avgTurnaround)}</td>
                <td>{ratText(res.avgWaiting)}</td>
                <td>{ratText(res.avgResponse)}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {atEnd && (
        <p className="lab-result">
          Average waiting {ratText(res.avgWaiting)}, turnaround {ratText(res.avgTurnaround)}, response {ratText(res.avgResponse)}. CPU utilisation{' '}
          {pct(res.utilisation)} % (useful time {fmtT(useful)} of {fmtT(span)}); throughput {ratText(res.throughput, 3)} processes per unit time
          {res.switches ? `; ${res.switches} context switch${res.switches > 1 ? 'es' : ''}` : ''}.
        </p>
      )}
    </div>
  )
}

const pct = (r: Rat) => ratText(rat(100 * r.n, r.d), 1)

/** The Gantt chart: segments up to `visible` drawn, the rest a faint track; the current one marked. */
function Gantt({ res, visible, current }: { res: SchedResult; visible: number; current: number }) {
  const wrap = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(600)
  useEffect(() => {
    const el = wrap.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setWidth(el.clientWidth))
    ro.observe(el)
    setWidth(el.clientWidth)
    return () => ro.disconnect()
  }, [])
  const units = res.makespan / TICK
  const unit = Math.max(20, (width - 24) / units)
  const px = (ticks: number) => (ticks / TICK) * unit
  // Merge consecutive visible pieces of the same label (a preemptive run split by an arrival that did not preempt).
  const shown: (Segment & { cur: boolean })[] = []
  res.segments.slice(0, visible).forEach((s, i) => {
    const prev = shown[shown.length - 1]
    if (prev && prev.label === s.label && prev.end === s.start && s.label !== 'idle' && s.label !== 'cs') {
      prev.end = s.end
      prev.cur = prev.cur || i === current
    } else shown.push({ ...s, cur: i === current })
  })
  const ticks: number[] = []
  let lastX = -99
  for (const t of [...new Set([0, ...shown.flatMap((s) => [s.start, s.end])])].sort((a, b) => a - b)) {
    if (px(t) - lastX >= 22 || t === shown[shown.length - 1]?.end) {
      ticks.push(t)
      lastX = px(t)
    }
  }
  const words = shown.map((s) => `${s.label === 'cs' ? 'switch' : s.label} ${fmtT(s.start)} to ${fmtT(s.end)}`).join(', ')
  return (
    <figure className="sl-gantt-fig">
      <div ref={wrap} className="sl-gantt-wrap" tabIndex={0} role="group" aria-label="Gantt chart, scrolls sideways">
        <div className="sl-gantt" style={{ width: px(res.makespan) + 16 }} aria-hidden="true">
          <div className="sl-track" style={{ width: px(res.makespan) }} />
          {shown.map((s) => (
            <span
              key={`${s.start}-${s.label}`}
              className={cn('sl-seg', s.label === 'idle' ? 'is-idle' : s.label === 'cs' ? 'is-cs' : 'is-proc', s.cur && 'is-cur')}
              style={{ left: px(s.start), width: px(s.end - s.start) }}
              title={`${s.label} ${fmtT(s.start)}–${fmtT(s.end)}`}
            >
              {px(s.end - s.start) >= 18 ? (s.label === 'idle' ? (px(s.end - s.start) >= 34 ? 'idle' : '') : s.label === 'cs' ? (px(s.end - s.start) >= 26 ? 'cs' : '') : s.label) : ''}
            </span>
          ))}
          {ticks.map((t) => (
            <span key={t} className="sl-tick" style={{ left: px(t) }}>
              {fmtT(t)}
            </span>
          ))}
        </div>
      </div>
      <figcaption className="sr-only">{words ? `Gantt chart so far: ${words}.` : 'Gantt chart: nothing has run yet.'}</figcaption>
    </figure>
  )
}

/* ── Compare tab ─────────────────────────────────────────────────────── */

type Metric = 'avgWaiting' | 'avgTurnaround' | 'avgResponse' | 'utilisation'

const METRICS: { key: Metric; label: string; better: 'low' | 'high' }[] = [
  { key: 'avgWaiting', label: 'Avg waiting', better: 'low' },
  { key: 'avgTurnaround', label: 'Avg turnaround', better: 'low' },
  { key: 'avgResponse', label: 'Avg response', better: 'low' },
  { key: 'utilisation', label: 'CPU utilisation', better: 'high' },
]

const cmpRat = (a: Rat, b: Rat) => a.n * b.d - b.n * a.d

function CompareTool({ procs, opt }: { procs: ProcIn[]; opt: Options }) {
  const all = useMemo(() => {
    try {
      return compareAll(procs, opt).map((x) => ({ algo: x.algo, res: x.result.makespan > MAX_TIME * TICK ? null : x.result }))
    } catch {
      return null
    }
  }, [procs, opt])
  if (!all || all.some((x) => !x.res))
    return (
      <p className="lab-warn" role="alert">
        One of the schedules runs past {MAX_TIME} time units; use shorter bursts, a smaller switch cost or a larger quantum.
      </p>
    )
  const rows = all as { algo: Algo; res: SchedResult }[]
  const best = Object.fromEntries(
    METRICS.map((m) => {
      const vals = rows.map((r) => r.res[m.key])
      const top = vals.reduce((a, b) => ((m.better === 'low' ? cmpRat(b, a) < 0 : cmpRat(b, a) > 0) ? b : a))
      const winners = rows.filter((r) => cmpRat(r.res[m.key], top) === 0).map((r) => r.algo)
      // When every algorithm ties (utilisation without idling, say), nothing is "best".
      return [m.key, new Set(winners.length === rows.length ? [] : winners)]
    }),
  ) as Record<Metric, Set<Algo>>
  const max = Object.fromEntries(METRICS.map((m) => [m.key, Math.max(...rows.map((r) => ratNum(r.res[m.key])), 1e-9)])) as Record<Metric, number>
  const show = (m: Metric, r: Rat) => (m === 'utilisation' ? `${pct(r)} %` : ratText(r))
  const names = (s: Set<Algo>) => [...s].map((a) => algoInfo(a).short).join(', ')
  return (
    <div>
      <p className="lab-hint">
        Every algorithm on the same table{Number(opt.cs) > 0 ? `, switch cost ${opt.cs}` : ''}; round robin uses quantum {opt.quantum}. For the times, shorter
        bars are better; for utilisation, longer. The best in each column is marked “best”.
      </p>
      <div className="lab-tt-wrap" tabIndex={0} role="group" aria-label="Comparison table, scrolls sideways">
        <table className="lab-tt sl-compare" data-ui="table">
          <caption className="sr-only">Average waiting, turnaround and response time and CPU utilisation of every algorithm</caption>
          <thead>
            <tr>
              <th scope="col">Algorithm</th>
              {METRICS.map((m) => (
                <th key={m.key} scope="col">
                  {m.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ algo, res }) => (
              <tr key={algo}>
                <th scope="row">
                  <abbr title={algoInfo(algo).name}>{algoInfo(algo).short}</abbr>
                </th>
                {METRICS.map((m) => {
                  const isBest = best[m.key].has(algo)
                  return (
                    <td key={m.key} className={cn('sl-bar-cell', isBest && 'is-best')}>
                      <span className="sl-bar" style={{ width: `${(100 * ratNum(res[m.key])) / max[m.key]}%` }} aria-hidden="true" />
                      <span className="sl-bar-num">
                        {show(m.key, res[m.key])}
                        {isBest && <span className="sl-best"> best</span>}
                      </span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="lab-result">
        {(['avgWaiting', 'avgResponse', 'utilisation'] as const)
          .map((m) => {
            const label = m === 'avgWaiting' ? 'Lowest average waiting' : m === 'avgResponse' ? 'Lowest average response' : 'Highest utilisation'
            const win = rows.find((r) => best[m].has(r.algo))
            return win ? `${label}: ${names(best[m])} (${show(m, win.res[m])}).` : `${METRICS.find((x) => x.key === m)!.label}: the same for every algorithm (${show(m, rows[0].res[m])}).`
          })
          .join(' ')}
      </p>
      <p className="lab-hint">
        When every job is there at t = 0, SJF gives the least average waiting of any order, and SRTF the least of any schedule while switches are free.
        Round robin pays in waiting for a short response. Utilisation drops only when the CPU idles or switches.
      </p>
    </div>
  )
}
