/*
  Build a mock (/gate/tests/build; docs/redesign/04-practice-gate.md §3.4,
  research docs/redesign/polish/research/gate-mock-builder.md). One page, no
  steps: what it covers, which questions, how long. Beside it "Your mock"
  stays in view and says what you will get. Every choice shows how many
  questions it leaves, and everything is kept in the address (builderOptions.ts).
*/
import { useEffect, useId, useMemo, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Icon } from '@/components/icon/Icon'
import { Bookmark, Check, ChevronDown, CircleDashed, CircleX, Layers, Link2, Minus, Plus, TrendingDown, X, type LucideIcon } from '@/components/icon/lucide'
import { SubjectArt } from '@/components/ink/SubjectArt'
import { ErrorRow } from '@/components/page/ErrorRow'
import { PageLoading } from '@/components/page/Loading'
import { Button } from '@/components/sc/button'
import { Dropdown } from '@/components/sc/dropdown'
import { Segmented } from '@/components/sc/segmented'
import { Slider } from '@/components/sc/slider'
import { SwitchField } from '@/components/sc/switch'
import { useViewport } from '@/components/shell/useViewport'
import { SearchInput, useToast } from '@/components/ui'
import { GATE_ROUTES, gateApi, type TestConfig, type TestPreview } from '@/gate/api'
import { GateFrame } from '@/gate/ink/GateFrame'
import { BANKS, EACH, FIGURES, FILTER_KEYS, FROM, LEVELS, RIGHT, TYPES, filtersOn, list, readFilters, type Option } from '@/gate/ink/builderOptions'
import { marksPace, matchesSearch, mixParts, splitName, subjectGroups, subjectTick, testTitle, toggleSubject, toggleTopic, topicKey, topicOn, type NamedSubject, type Scope } from '@/gate/ink/builderRules'
import { gatePace } from '@/gate/ink/pace'
import { useGateExam } from '@/gate/shell/examStore'
import { createTest } from '@/gate/tests/testsData'
import type { GateMeta } from '@/gate/types'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import './build-ink.css'

const MARK_SIZES = [10, 25, 50, 100]
const COUNT_SIZES = [10, 20, 30, 65]
const FROM_ICONS: Record<string, LucideIcon> = { all: Layers, unseen: CircleDashed, mistakes: CircleX, weak: TrendingDown, saved: Bookmark }

const num = (n: number) => n.toLocaleString('en-IN')
const plural = (n: number, one: string) => `${num(n)} ${one}${n === 1 ? '' : 's'}`
const within = (v: string | null, min: number, max: number, other: number) => Math.min(max, Math.max(min, Math.round(Number(v)) || other))

/** A number with − and +, typed freely; it counts once it is in range, and settles when you leave the field. */
function Stepper({ id, label, value, min, max, step, onChange }: { id: string; label: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  const to = (n: number) => onChange(Math.min(max, Math.max(min, n)))
  return (
    <div className="mb-stepper">
      <button type="button" aria-label={`Less ${label}`} disabled={value <= min} onClick={() => to(value - step)}>
        <Icon icon={Minus} size={16} />
      </button>
      <input
        id={id}
        className="tnum"
        inputMode="numeric"
        autoComplete="off"
        value={draft ?? value}
        onChange={(e) => {
          const text = e.target.value.replace(/\D/g, '').slice(0, 3)
          setDraft(text)
          const n = Number(text)
          if (text && n >= min && n <= max) onChange(n)
        }}
        onBlur={() => {
          if (draft) to(Number(draft))
          setDraft(null)
        }}
      />
      <button type="button" aria-label={`More ${label}`} disabled={value >= max} onClick={() => to(value + step)}>
        <Icon icon={Plus} size={16} />
      </button>
    </div>
  )
}

/** One filter: its name, and its choices as pills that say how many questions each leaves. */
function Choice<T extends string>({ label, hint, value, options, counts, icons, onChange }: { label: string; hint?: string; value: T; options: readonly Option<T>[]; counts?: Record<string, number>; icons?: Record<string, LucideIcon>; onChange: (v: T) => void }) {
  const id = useId()
  return (
    <div className="mb-filter">
      <h3 className="mb-label" id={id}>
        {label}
      </h3>
      <RadioGroup className="mb-pills" aria-labelledby={id} value={value} onValueChange={(v) => onChange(v as T)}>
        {options.map((o, i) => {
          const n = counts?.[o.value]
          return (
            <Radio.Root key={o.value} value={o.value} disabled={n === 0 && o.value !== value && i > 0} className="mb-pill" nativeButton render={<button type="button" />}>
              {icons?.[o.value] && <Icon icon={icons[o.value]!} size={16} />}
              {o.label}
              {n != null && <span className="mb-n tnum">{num(n)}</span>}
            </Radio.Root>
          )
        })}
      </RadioGroup>
      {hint && <p className="mb-quiet">{hint}</p>}
    </div>
  )
}

function Part({ id, title, line, side, children }: { id: string; title: string; line: string; side?: ReactNode; children: ReactNode }) {
  return (
    <section className="mb-part" aria-labelledby={id}>
      <div className="mb-part-head">
        <div>
          <h2 id={id} className="mb-h">
            {title}
          </h2>
          <p className="mb-quiet">{line}</p>
        </div>
        {side}
      </div>
      {children}
    </section>
  )
}

export default function GateBuildInk() {
  const [exam] = useGateExam()
  const meta = useApi<GateMeta>(() => api.get<GateMeta>('/api/gate/meta'), [], { cacheKey: 'gate:meta' })
  if (meta.data) return <Builder key={exam} meta={meta.data} exam={exam} />
  return (
    <GateFrame title="Build a mock">{meta.error ? <ErrorRow message="The subjects couldn't load." onRetry={meta.refetch} /> : <PageLoading label="Loading the subjects" />}</GateFrame>
  )
}

function Builder({ meta, exam }: { meta: GateMeta; exam: 'CSE' | 'DA' }) {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const phone = useViewport() === 'phone'

  const allYears = useMemo<[number, number]>(() => {
    const ys = meta.papers.filter((p) => (exam === 'DA' ? p.exam === 'DA' : p.exam !== 'DA')).map((p) => p.year)
    return ys.length ? [Math.min(...ys), Math.max(...ys)] : [1991, 2026]
  }, [meta, exam])
  const have = meta.counts.forTests?.[exam]
  const subjects = useMemo<NamedSubject[]>(
    () =>
      Object.entries(meta.subjects?.[exam] ?? {})
        .filter(([id]) => id !== 'legacy')
        .map(([id, s]) => ({
          id,
          name: s.name,
          topics: Object.entries(s.topics)
            .filter(([t]) => !have || have[topicKey(id, t)])
            .map(([t, name]) => ({ id: t, name })),
        })),
    [meta, exam, have],
  )

  // The address is the state.
  const scope: Scope = { subjects: list(params.get('subjects')), topics: list(params.get('topics')) }
  const f = readFilters(params, allYears)
  const byCount = params.has('count')
  const size = byCount ? within(params.get('count'), 5, 100, 20) : within(params.get('marks'), 5, 100, 25)
  const paceOf = (n: number) => (byCount ? gatePace(n) : marksPace(n))
  const pace = paceOf(size)
  const minutes = within(params.get('minutes'), 5, 240, pace)
  const spread = params.get('spread') === '1'
  const negative = params.get('negative') !== '0'
  const on = filtersOn(f, allYears)

  const set = (patch: Record<string, string | null>) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p)
        for (const [k, v] of Object.entries(patch)) if (v === null) n.delete(k)
        else n.set(k, v)
        return n
      },
      { replace: true, preventScrollReset: true },
    )
  const setScope = (s: Scope) => set({ subjects: s.subjects.join(',') || null, topics: s.topics.join(',') || null })
  const setSize = (n: number) => set({ [byCount ? 'count' : 'marks']: String(n) })
  const setYears = (a: number, b: number) => set({ years: a === allYears[0] && b === allYears[1] ? null : `${a},${b}` })
  const touched = subjects.filter((s) => subjectTick(scope, s.id) !== 'none')
  const chosen = touched.length > 0
  const title = chosen ? testTitle(scope, subjects) : f.from === 'mistakes' ? 'Mistakes retry' : f.from === 'weak' ? 'Weak topics' : f.from === 'saved' ? 'Saved questions' : 'Custom mock'

  const asked: Partial<TestConfig> = {
    exam,
    subjects: scope.subjects.length ? scope.subjects : undefined,
    topics: scope.topics.length ? scope.topics : undefined,
    bank: f.bank,
    years: f.years[0] !== allYears[0] || f.years[1] !== allYears[1] ? Array.from({ length: f.years[1] - f.years[0] + 1 }, (_, i) => f.years[0] + i) : undefined,
    types: [...f.types],
    marksEach: f.each === 'any' ? undefined : f.each === '1' ? 1 : 2,
    figures: f.figures === 'any' ? undefined : f.figures,
    right: f.right === 'any' ? undefined : f.right,
    level: f.level === 'any' ? undefined : f.level,
    source: f.from,
    focus: f.from === 'all' || f.from === 'saved' ? 'any' : f.from,
    spread: spread || undefined,
    marks: byCount ? undefined : size,
    count: byCount ? size : Math.max(5, Math.round((size * 65) / 100)),
  }

  // The live numbers: asked of the server a moment after the last change. The last answer stays until the next, so nothing flickers.
  const key = JSON.stringify(asked)
  const [answer, setAnswer] = useState<{ key: string; preview: TestPreview | null }>({ key: '', preview: null })
  useEffect(() => {
    let live = true
    const t = setTimeout(() => {
      gateApi
        .previewTest(JSON.parse(key) as Partial<TestConfig>)
        .then((preview) => live && setAnswer({ key, preview }))
        .catch(() => live && setAnswer((a) => ({ key, preview: a.preview })))
    }, 200)
    return () => {
      live = false
      clearTimeout(t)
    }
  }, [key])
  const p = answer.preview
  const fresh = answer.key === key
  const n = p?.byFilter
  const inSubject = (id: string) => (p ? (p.bySubject[id] ?? 0) : have?.[id])
  const inTopic = (id: string, t: string) => (p ? (p.byTopic[topicKey(id, t)] ?? 0) : have?.[topicKey(id, t)])

  const [search, setSearch] = useState('')
  // A subject's card on Tests lands here with that subject's topics open.
  const [openId, setOpenId] = useState<string | null>(() => (touched.length === 1 ? touched[0]!.id : null))
  const q = search.trim()
  const shown = subjects
    .map((s) => {
      const whole = matchesSearch(q, s.name)
      return { ...s, whole, hits: whole ? s.topics : s.topics.filter((t) => matchesSearch(q, s.name, t.name)) }
    })
    .filter((s) => s.whole || s.hits.length)
  const groups = subjectGroups(subjects)
  const same = (ids: string[]) => !scope.topics.length && ids.length === scope.subjects.length && ids.every((id) => scope.subjects.includes(id))

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const start = async () => {
    setBusy(true)
    setError(null)
    try {
      const t = await createTest({ ...(asked as TestConfig), title, durationMin: minutes, negativeMarking: negative })
      navigate(GATE_ROUTES.test(t.id))
    } catch (e) {
      setError(e instanceof Error ? e.message : "The mock couldn't be built.")
      setBusy(false)
    }
  }

  const none = fresh && p?.matching === 0
  const got = p?.picked
  const short = fresh && !none && !!got && (byCount ? got.questions < size : got.marks < size)
  const mix = mixParts(p?.mix ?? {}, subjects)
  const startButton = (label: string) => (
    <Button size="lg" onClick={() => void start()} disabled={busy || none}>
      {busy ? 'Building…' : label}
    </Button>
  )

  const years = Array.from({ length: allYears[1] - allYears[0] + 1 }, (_, i) => allYears[0] + i)
  const tallest = Math.max(1, ...years.map((y) => n?.years[y] ?? 0))

  return (
    <GateFrame title="Build a mock" fact="Any subject or topic, for as many marks as you want." primary={phone ? startButton(got && !none ? `Start · ${plural(got.marks, 'mark')} · ${minutes} min` : 'Start mock') : undefined}>
      <div className="mb-wrap">
        <div className="mb">
          <div className="mb-main">
            <Part
              id="mb-cover"
              title="What it covers"
              line={chosen ? 'Open Topics on a subject to take only some of it.' : 'Every subject, until you choose some.'}
              side={<SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Find a subject or topic" aria-label="Find a subject or topic" />}
            >
              <div className="mb-pills" role="group" aria-label="Quick choices">
                <button type="button" className="mb-pill" aria-pressed={!chosen} onClick={() => setScope({ subjects: [], topics: [] })}>
                  Everything
                </button>
                {groups.map((g) => (
                  <button key={g.id} type="button" className="mb-pill" aria-pressed={same(g.subjects)} onClick={() => setScope({ subjects: g.subjects, topics: [] })}>
                    {g.label}
                  </button>
                ))}
              </div>
              <ul className="mb-subjects" aria-label="Subjects">
                {shown.map((s) => {
                  const tick = subjectTick(scope, s.id)
                  const all = s.topics.map((t) => t.id)
                  const some = all.filter((t) => topicOn(scope, s.id, t)).length
                  const c = inSubject(s.id)
                  const open = openId === s.id || (!!q && !s.whole)
                  return [
                    <li key={s.id} className="mb-subject" data-tick={tick} data-open={open || undefined}>
                      <button type="button" className="mb-subject-main" aria-pressed={tick === 'some' ? 'mixed' : tick === 'all'} onClick={() => setScope(toggleSubject(scope, s.id))}>
                        <SubjectArt id={s.id} hue="amber" size={40} />
                        <span className="mb-subject-text">
                          <span className="mb-name">{s.name}</span>
                          {c != null && <span className="mb-quiet tnum">{plural(c, 'question')}</span>}
                        </span>
                        <span className="mb-tick" aria-hidden="true">
                          {tick !== 'none' && <Icon icon={tick === 'all' ? Check : Minus} size={16} />}
                        </span>
                      </button>
                      <button type="button" className="mb-subject-more tnum" aria-expanded={open} aria-controls={`mb-t-${s.id}`} onClick={() => setOpenId(open ? null : s.id)}>
                        <span className="mb-subject-word">
                          Topics<span className="sr-only"> of {s.name}</span>
                        </span>
                        <span className="mb-subject-some">{tick === 'some' ? `${some} of ${all.length}` : all.length}</span>
                        <Icon icon={ChevronDown} size={16} />
                      </button>
                    </li>,
                    open && (
                      <li key={`${s.id}-topics`} id={`mb-t-${s.id}`} className="mb-topics">
                        <div className="mb-topics-head">
                          <span className="mb-name">{s.name}</span>
                          <span className="mb-quiet">Tap a topic to take only that one, then add more.</span>
                        </div>
                        <div className="mb-pills" role="group" aria-label={`Topics of ${s.name}`}>
                          {!q && (
                            <button type="button" className="mb-pill" aria-pressed={tick === 'all'} onClick={() => tick !== 'all' && setScope(toggleSubject(scope, s.id))}>
                              All of it
                            </button>
                          )}
                          {s.hits.map((t) => {
                            const { name, detail } = splitName(t.name)
                            const m = inTopic(s.id, t.id)
                            const is = tick === 'some' && topicOn(scope, s.id, t.id)
                            return (
                              <button key={t.id} type="button" className="mb-pill" title={detail || undefined} disabled={m === 0 && !is} aria-pressed={is} onClick={() => setScope(toggleTopic(scope, s.id, t.id, all))}>
                                {name}
                                {m != null && <span className="mb-n tnum">{num(m)}</span>}
                              </button>
                            )
                          })}
                        </div>
                      </li>
                    ),
                  ]
                })}
              </ul>
              {!shown.length && <p className="mb-quiet">No subject or topic is called "{q}".</p>}
            </Part>

            <Part id="mb-which" title="Which questions" line="Each number is how many questions that choice leaves.">
              <div className="pm-card mb-card">
                <Choice label="Your history" value={f.from} options={FROM} counts={n?.source} icons={FROM_ICONS} onChange={(v) => set({ from: v === 'all' ? null : v })} />
                <div className="mb-two">
                  {!!p?.mockQuestions && <Choice label="Written by" value={f.bank} options={BANKS} counts={n?.bank} onChange={(v) => set({ bank: v === 'both' ? null : v, ...(v === 'past' ? { level: null } : {}), ...(v === 'mock' ? { years: null } : {}) })} />}
                  <div className="mb-filter">
                    <h3 className="mb-label" id="mb-types">
                      Question type
                    </h3>
                    <div className="mb-pills" role="group" aria-labelledby="mb-types">
                      {TYPES.map((t) => {
                        const is = f.types.includes(t.value)
                        const only = is && f.types.length === 1
                        return (
                          <button
                            key={t.value}
                            type="button"
                            className="mb-pill"
                            aria-pressed={is}
                            title={only ? 'At least one type stays on' : undefined}
                            onClick={() => {
                              if (only) return
                              const next = TYPES.map((x) => x.value).filter((x) => (x === t.value ? !is : f.types.includes(x)))
                              set({ types: next.length === TYPES.length ? null : next.join(',') })
                            }}
                          >
                            {t.label}
                            {n && <span className="mb-n tnum">{num(n.types[t.value] ?? 0)}</span>}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  <Choice label="Marks per question" value={f.each} options={EACH} counts={n?.marksEach} onChange={(v) => set({ each: v === 'any' ? null : v })} />
                  <Choice label="Figures" value={f.figures} options={FIGURES} counts={n?.figures} onChange={(v) => set({ figures: v === 'any' ? null : v })} />
                  {!!p?.mockQuestions && f.bank !== 'past' && (
                    <Choice label="Level" hint="Only Nexora mock questions have a level." value={f.level} options={LEVELS} counts={n?.level} onChange={(v) => set({ level: v === 'any' ? null : v })} />
                  )}
                  {(!!p?.rated || f.right !== 'any') && (
                    <Choice label="Members who got it right" hint="Questions that 20 or more members answered." value={f.right} options={RIGHT} counts={n?.right} onChange={(v) => set({ right: v === 'any' ? null : v })} />
                  )}
                </div>
                {f.bank !== 'mock' && (
                  <div className="mb-filter">
                    <div className="mb-years-head">
                      <h3 className="mb-label">Past paper years</h3>
                      <div className="mb-years-pick">
                        <Dropdown size="sm" aria-label="From year" value={String(f.years[0])} onValueChange={(v) => setYears(Number(v), Math.max(Number(v), f.years[1]))} options={years.map((y) => ({ value: String(y), label: String(y) }))} />
                        <span className="mb-quiet">to</span>
                        <Dropdown size="sm" aria-label="To year" value={String(f.years[1])} onValueChange={(v) => setYears(Math.min(Number(v), f.years[0]), Number(v))} options={years.map((y) => ({ value: String(y), label: String(y) }))} />
                      </div>
                    </div>
                    <div className="mb-years">
                      <div className="mb-bars" aria-hidden="true">
                        {years.map((y) => (
                          <span key={y} data-in={(y >= f.years[0] && y <= f.years[1]) || undefined} title={`${y}: ${plural(n?.years[y] ?? 0, 'question')}`} style={{ blockSize: `${Math.max(3, ((n?.years[y] ?? 0) / tallest) * 100)}%` }} />
                        ))}
                      </div>
                      <Slider
                        aria-label="Past paper years"
                        min={allYears[0]}
                        max={allYears[1]}
                        step={1}
                        value={f.years}
                        onValueChange={(v) => {
                          const [a, b] = v as number[]
                          setYears(a!, b!)
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </Part>

            <Part
              id="mb-size"
              title="Marks and time"
              line="A GATE paper is 100 marks, 65 questions, 180 minutes."
              side={
                <Segmented
                  label="Size by"
                  value={byCount ? 'count' : 'marks'}
                  onValueChange={(v) => set(v === 'count' ? { count: '20', marks: null, minutes: null } : { count: null, minutes: null })}
                  options={[
                    { value: 'marks', label: 'By marks' },
                    { value: 'count', label: 'By questions' },
                  ]}
                />
              }
            >
              <div className="pm-card mb-card">
                <div className="mb-sizes" role="group" aria-label="Quick sizes">
                  {(byCount ? COUNT_SIZES : MARK_SIZES).map((x) => (
                    <button key={x} type="button" className="mb-size" aria-pressed={size === x} onClick={() => set({ [byCount ? 'count' : 'marks']: String(x), minutes: null })}>
                      <span className="mb-size-top">
                        <span className="mb-size-n tnum">{x}</span>
                        <span className="mb-quiet">{byCount ? 'questions' : 'marks'}</span>
                      </span>
                      <span className="mb-quiet tnum">{paceOf(x)} minutes</span>
                    </button>
                  ))}
                </div>
                <div className="mb-two">
                  <div className="mb-filter">
                    <label className="mb-label" htmlFor="mb-size-in">
                      {byCount ? 'Questions' : 'Marks'}, 5 to 100
                    </label>
                    <div className="mb-set">
                      <Stepper key={byCount ? 'c' : 'm'} id="mb-size-in" label={byCount ? 'questions' : 'marks'} min={5} max={100} step={5} value={size} onChange={setSize} />
                      <Slider aria-label={byCount ? 'Number of questions' : 'Total marks'} min={5} max={100} step={1} value={size} onValueChange={(v) => setSize(v as number)} />
                    </div>
                  </div>
                  <div className="mb-filter">
                    <label className="mb-label" htmlFor="mb-min">
                      Minutes, 5 to 240
                    </label>
                    <div className="mb-set">
                      <Stepper id="mb-min" label="minutes" min={5} max={240} step={5} value={minutes} onChange={(x) => set({ minutes: x === pace ? null : String(x) })} />
                      {minutes === pace ? (
                        <span className="mb-quiet">GATE's pace</span>
                      ) : (
                        <button type="button" className="mb-link" onClick={() => set({ minutes: null })}>
                          Back to GATE's pace ({pace})
                        </button>
                      )}
                    </div>
                  </div>
                  <SwitchField label="Negative marking" description="A wrong MCQ loses a third of its marks, as in GATE." checked={negative} onCheckedChange={(c) => set({ negative: c ? null : '0' })} />
                  <SwitchField label="Spread evenly over topics" description="Off: topics come as often as they do in the papers." checked={spread} onCheckedChange={(c) => set({ spread: c ? '1' : null })} />
                </div>
              </div>
            </Part>
          </div>

          <aside className="mb-side" aria-labelledby="mb-yours">
            <div className="pm-card mb-yours" aria-busy={!fresh}>
              <div>
                <p className="mb-quiet">Your mock</p>
                <h2 id="mb-yours" className="mb-title">
                  {title}
                </h2>
              </div>
              <dl className="mb-facts tnum">
                <div>
                  <dt>marks</dt>
                  <dd>{got ? got.marks : byCount ? '–' : size}</dd>
                </div>
                <div>
                  <dt>questions</dt>
                  <dd>{got ? got.questions : '–'}</dd>
                </div>
                <div>
                  <dt>minutes</dt>
                  <dd>{minutes}</dd>
                </div>
              </dl>
              <p className="mb-status tnum" data-warn={none || short || undefined} aria-live="polite">
                {none ? 'No questions match. Choose more topics or fewer filters.' : short ? `Only ${plural(byCount ? got!.questions : got!.marks, byCount ? 'question' : 'mark')} match. Take away a filter for more.` : p ? `Drawn from ${plural(p.matching, 'question')}` : 'Counting the questions…'}
              </p>
              {on.length > 0 && (
                <div className="mb-on">
                  <ul aria-label="Filters on">
                    {on.map((x) => (
                      <li key={x.key}>
                        <button type="button" className="mb-chip" onClick={() => set({ [x.key]: null })}>
                          <span className="sr-only">Remove </span>
                          {x.label}
                          <Icon icon={X} size={16} />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="mb-link" onClick={() => set(Object.fromEntries(FILTER_KEYS.map((k) => [k, null])))}>
                    Clear all filters
                  </button>
                </div>
              )}
              {mix.parts.length > 0 && !none && (
                <div className="mb-mix">
                  <h3 className="mb-label">One possible mix, in marks</h3>
                  <ul>
                    {mix.parts.map((x) => (
                      <li key={x.id}>
                        <span className="mb-mix-name">{x.name}</span>
                        <span className="tnum">{x.marks}</span>
                        <span className="mb-mix-bar" aria-hidden="true">
                          <span style={{ inlineSize: `${(x.marks / mix.parts[0]!.marks) * 100}%` }} />
                        </span>
                      </li>
                    ))}
                  </ul>
                  {mix.more > 0 && <p className="mb-quiet tnum">and {mix.more} more</p>}
                </div>
              )}
              {error && (
                <p className="mb-error" role="alert">
                  {error}
                </p>
              )}
              <div className="mb-acts">
                {!phone && startButton('Start mock')}
                <Button
                  variant="ghost"
                  onClick={() =>
                    void navigator.clipboard?.writeText(window.location.href).then(
                      () => toast.done('Link copied', 'It opens this page with the same choices.'),
                      () => toast.error("Couldn't copy the link"),
                    )
                  }
                >
                  <Icon icon={Link2} size={16} />
                  Copy link
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </GateFrame>
  )
}
