/*
  Build a mock (docs/redesign/04-practice-gate.md §3.4): a sheet (a full
  drawer on phones) with three steps as tabs, all reachable at any time:
  Topics (subjects that open into their topics), Filters, Marks and time.
  The size is total marks or a number of questions; the time follows GATE's
  pace until edited. A polite live line says what the test will be and how
  many questions match. Everything is kept in the address, so a shared link
  opens the builder filled in:
  ?build=1&step=filters|size&subjects=os&topics=db/sql&bank=&from=&types=
  &each=&years=&figures=&right=&level=&marks= (or &count=)&minutes=&spread=&negative=
*/
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChevronRight } from '@/components/icon/lucide'
import { SearchInput } from '@/components/ui'
import { Button } from '@/components/sc/button'
import { Checkbox } from '@/components/sc/checkbox'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/sc/collapsible'
import { Segmented, type SegmentedOption } from '@/components/sc/segmented'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { Slider } from '@/components/sc/slider'
import { SwitchField } from '@/components/sc/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/sc/tabs'
import { useViewport } from '@/components/shell/useViewport'
import { GATE_ROUTES, gateApi, type TestConfig, type TestPreview } from '@/gate/api'
import { SubjectArt } from '@/components/ink/SubjectArt'
import { createTest } from '@/gate/tests/testsData'
import type { GateMeta } from '@/gate/types'
import { marksPace, matchesSearch, splitName, subjectTick, testTitle, toggleSubject, toggleTopic, topicKey, topicOn, type NamedSubject, type Scope } from './builderRules'
import { gatePace } from './pace'

type From = NonNullable<TestConfig['source']>
type Bank = NonNullable<TestConfig['bank']>
type Any<T extends string> = 'any' | T

const FROM: SegmentedOption<From>[] = [
  { value: 'all', label: 'All' },
  { value: 'unseen', label: 'Not tried' },
  { value: 'mistakes', label: 'Mistakes' },
  { value: 'weak', label: 'Weak' },
  { value: 'saved', label: 'Saved' },
]
const BANKS: SegmentedOption<Bank>[] = [
  { value: 'both', label: 'Both' },
  { value: 'past', label: 'Past papers' },
  { value: 'mock', label: 'Nexora mocks' },
]
const EACH: SegmentedOption<Any<'1' | '2'>>[] = [
  { value: 'any', label: 'Any' },
  { value: '1', label: '1 mark' },
  { value: '2', label: '2 marks' },
]
const FIGURES: SegmentedOption<Any<'with' | 'without'>>[] = [
  { value: 'any', label: 'Any' },
  { value: 'with', label: 'With a figure' },
  { value: 'without', label: 'Without' },
]
const RIGHT: SegmentedOption<Any<'low' | 'mid' | 'high'>>[] = [
  { value: 'any', label: 'Any' },
  { value: 'low', label: 'Under 30%' },
  { value: 'mid', label: '30 to 60%' },
  { value: 'high', label: 'Over 60%' },
]
const LEVELS: SegmentedOption<Any<'easier' | 'medium' | 'harder'>>[] = [
  { value: 'any', label: 'Any' },
  { value: 'easier', label: 'Easier' },
  { value: 'medium', label: 'Medium' },
  { value: 'harder', label: 'Harder' },
]
const TYPES = ['MCQ', 'MSQ', 'NAT'] as const
const MARKS_DEFAULT = 25
const MARK_PRESETS = [10, 25, 50, 100]
const COUNT_PRESETS = [10, 20, 30, 65]
const STEPS = ['topics', 'filters', 'size'] as const
/** Every key the builder keeps in the address. */
const KEYS = ['build', 'step', 'subjects', 'topics', 'bank', 'from', 'types', 'each', 'years', 'figures', 'right', 'level', 'marks', 'count', 'minutes', 'spread', 'negative']

const list = (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean)
const num = (n: number) => n.toLocaleString('en-IN')
const pick = <T extends string>(v: string | null, options: { value: T }[], fallback: T): T => options.find((o) => o.value === v)?.value ?? fallback
const plural = (n: number, one: string) => `${num(n)} ${one}${n === 1 ? '' : 's'}`

/** A number typed freely; it counts once it is in range, and settles when you leave the field. */
function NumberBox({ id, value, min, max, onChange }: { id: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null)
  return (
    <input
      id={id}
      className="tbi-input tnum"
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      value={draft ?? value}
      onChange={(e) => {
        setDraft(e.target.value)
        const n = Math.round(Number(e.target.value))
        if (e.target.value && n >= min && n <= max) onChange(n)
      }}
      onBlur={() => {
        if (draft && Number.isFinite(Number(draft))) onChange(Math.min(max, Math.max(min, Math.round(Number(draft)))))
        setDraft(null)
      }}
    />
  )
}

export function TestBuilderSheet({ meta, exam }: { meta: GateMeta | null; exam: 'CSE' | 'DA' }) {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const phone = useViewport() === 'phone'
  const open = params.get('build') === '1'

  const years = useMemo<[number, number]>(() => {
    const ys = (meta?.papers ?? []).filter((p) => (exam === 'DA' ? p.exam === 'DA' : p.exam !== 'DA')).map((p) => p.year)
    return ys.length ? [Math.min(...ys), Math.max(...ys)] : [1991, 2026]
  }, [meta, exam])
  const have = meta?.counts.forTests?.[exam]
  const subjects = useMemo<NamedSubject[]>(
    () =>
      Object.entries(meta?.subjects?.[exam] ?? {})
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

  // The address is the state ("how" is the old name of the last step).
  const stepRaw = params.get('step')
  const step = stepRaw === 'filters' ? 'filters' : stepRaw === 'size' || stepRaw === 'how' ? 'size' : 'topics'
  const scope: Scope = { subjects: list(params.get('subjects')), topics: list(params.get('topics')) }
  const from = pick(params.get('from'), FROM, 'all')
  const bank = pick(params.get('bank'), BANKS, 'both')
  const each = pick(params.get('each'), EACH, 'any')
  const figures = pick(params.get('figures'), FIGURES, 'any')
  const right = pick(params.get('right'), RIGHT, 'any')
  const level = pick(params.get('level'), LEVELS, 'any')
  const yr = list(params.get('years')).map(Number)
  const span: [number, number] = yr.length === 2 && yr[0]! <= yr[1]! ? [yr[0]!, yr[1]!] : years
  const types = params.has('types') ? TYPES.filter((t) => list(params.get('types')).includes(t)) : [...TYPES]
  const byCount = params.has('count')
  const count = Math.min(100, Math.max(5, Math.round(Number(params.get('count'))) || 20))
  const marks = Math.min(100, Math.max(5, Math.round(Number(params.get('marks'))) || MARKS_DEFAULT))
  const pace = byCount ? gatePace(count) : marksPace(marks)
  const minutes = Math.min(240, Math.max(5, Math.round(Number(params.get('minutes'))) || pace))
  const spread = params.get('spread') === '1'
  const negative = params.get('negative') !== '0'

  const set = (patch: Record<string, string | null>) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p)
        for (const [k, v] of Object.entries(patch)) if (v === null) n.delete(k)
        else n.set(k, v)
        return n
      },
      { replace: true },
    )
  const setScope = (s: Scope) => set({ subjects: s.subjects.join(',') || null, topics: s.topics.join(',') || null })
  const chosen = scope.subjects.length + scope.topics.length > 0

  const config = (): TestConfig => ({
    title: chosen ? testTitle(scope, subjects) : from === 'mistakes' ? 'Mistakes retry' : from === 'weak' ? 'Weak topics' : from === 'saved' ? 'Saved questions' : 'Custom mock',
    exam,
    subjects: scope.subjects.length ? scope.subjects : undefined,
    topics: scope.topics.length ? scope.topics : undefined,
    bank,
    years: span[0] !== years[0] || span[1] !== years[1] ? Array.from({ length: span[1] - span[0] + 1 }, (_, i) => span[0] + i) : undefined,
    types: [...types],
    marksEach: each === 'any' ? undefined : each === '1' ? 1 : 2,
    figures: figures === 'any' ? undefined : figures,
    right: right === 'any' ? undefined : right,
    level: level === 'any' ? undefined : level,
    source: from,
    focus: from === 'all' || from === 'saved' ? 'any' : from,
    spread: spread || undefined,
    marks: byCount ? undefined : marks,
    count: byCount ? count : Math.max(5, Math.round((marks * 65) / 100)),
    durationMin: minutes,
    negativeMarking: negative,
  })

  // The live line and the counts: asked of the server a moment after the last change.
  const { title: _t, durationMin: _m, negativeMarking: _n, ...asked } = config()
  const key = JSON.stringify(asked)
  const [answer, setAnswer] = useState<{ key: string; preview: TestPreview | null }>({ key: '', preview: null })
  useEffect(() => {
    if (!open || !types.length) return
    let live = true
    const t = setTimeout(() => {
      gateApi
        .previewTest(JSON.parse(key) as Partial<TestConfig>)
        .then((preview) => live && setAnswer({ key, preview }))
        .catch(() => live && setAnswer({ key, preview: null }))
    }, 250)
    return () => {
      live = false
      clearTimeout(t)
    }
  }, [open, key, types.length])
  const preview = answer.key === key ? answer.preview : null
  // Counts keep the last answer while the next one loads, so the list never flickers.
  const counts = answer.preview
  const inSubject = (id: string) => (counts ? (counts.bySubject[id] ?? 0) : have?.[id])
  const inTopic = (id: string, t: string) => (counts ? (counts.byTopic[topicKey(id, t)] ?? 0) : have?.[topicKey(id, t)])

  const [search, setSearch] = useState('')
  const [unfolded, setUnfolded] = useState<Record<string, boolean>>({})
  // What was chosen when the sheet opened leads the list (and stays put while you tick), so a
  // subject's card lands on that subject's topics, not somewhere down the list.
  const lead = useMemo(
    () => (open ? subjects.filter((s) => subjectTick(scope, s.id) !== 'none').map((s) => s.id) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open, subjects],
  )
  const shown = [...subjects.filter((s) => lead.includes(s.id)), ...subjects.filter((s) => !lead.includes(s.id))]
    .map((s) => {
      const whole = matchesSearch(search, s.name)
      return { ...s, whole, hits: whole ? s.topics : s.topics.filter((t) => matchesSearch(search, s.name, t.name)) }
    })
    .filter((s) => s.whole || s.hits.length)
  // One chosen subject opens by itself, so its topics are in view.
  const touched = subjects.filter((s) => subjectTick(scope, s.id) !== 'none')
  const isOpen = (s: { id: string; whole: boolean }) => unfolded[s.id] ?? ((!!search.trim() && !s.whole) || (touched.length === 1 && touched[0]!.id === s.id))

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const start = async () => {
    setBusy(true)
    setError(null)
    try {
      const t = await createTest(config())
      navigate(GATE_ROUTES.test(t.id))
    } catch (e) {
      setError(e instanceof Error ? e.message : "The test couldn't be built.")
      setBusy(false)
    }
  }

  const none = !types.length || preview?.matching === 0
  const got = preview?.picked
  const short = !!got && (byCount ? got.questions < count : got.marks < marks)
  const summary = !types.length
    ? 'Choose at least one question type'
    : none
      ? 'No questions match. Choose more topics or fewer filters'
      : got
        ? short
          ? `Only ${plural(got.marks, 'mark')} match · ${plural(got.questions, 'question')} · ${minutes} min`
          : `${plural(got.marks, 'mark')} · ${plural(got.questions, 'question')} · ${minutes} min · from ${num(preview!.matching)} matching`
        : `${byCount ? plural(count, 'question') : plural(marks, 'mark')} · ${minutes} min`
  const filtersOn = [bank !== 'both', from !== 'all', types.length < TYPES.length, each !== 'any', span[0] !== years[0] || span[1] !== years[1], figures !== 'any', right !== 'any', level !== 'any'].filter(Boolean).length

  const close = () => {
    const n = new URLSearchParams(params)
    for (const k of KEYS) n.delete(k)
    setParams(n, { replace: true })
    setSearch('')
    setUnfolded({})
    setError(null)
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && close()}>
      <SheetContent side={phone ? 'bottom' : 'right'} size="lg" className="tbi">
        <SheetHeader>
          <SheetTitle>Build a mock</SheetTitle>
          <SheetDescription>Any subject or topic, for as many marks as you want.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <Tabs value={step} onValueChange={(v) => set({ step: v === 'topics' ? null : String(v) })}>
            <TabsList>
              <TabsTrigger value={STEPS[0]}>1 Topics</TabsTrigger>
              <TabsTrigger value={STEPS[1]}>2 Filters{filtersOn ? ` (${filtersOn})` : ''}</TabsTrigger>
              <TabsTrigger value={STEPS[2]}>3 Marks and time</TabsTrigger>
            </TabsList>

            <TabsContent value="topics" className="tbi-step">
              <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Find a subject or topic" aria-label="Find a subject or topic" />
              <div className="tbi-field">
                <p className="tbi-scope">
                  <span>{!chosen ? 'All subjects. Tick some to narrow it down.' : `${plural(touched.length, 'subject')} chosen${scope.topics.length ? ` · ${plural(scope.topics.length, 'single topic')}` : ''}`}</span>
                  {chosen && (
                    <button type="button" className="tbi-link" onClick={() => setScope({ subjects: [], topics: [] })}>
                      Clear
                    </button>
                  )}
                </p>
                <ul className="tbi-tree" aria-label="Subjects">
                  {shown.map((s) => {
                    const tick = subjectTick(scope, s.id)
                    const all = s.topics.map((t) => t.id)
                    const n = inSubject(s.id)
                    return (
                      <li key={s.id}>
                        <Collapsible open={isOpen(s)} onOpenChange={(o) => setUnfolded((u) => ({ ...u, [s.id]: o }))}>
                          <div className="tbi-subject">
                            <label className="tbi-check">
                              <Checkbox checked={tick === 'all'} indeterminate={tick === 'some'} onCheckedChange={() => setScope(toggleSubject(scope, s.id))} />
                              <SubjectArt id={s.id} hue="amber" size={32} />
                              <span className="tbi-name">{s.name}</span>
                              {n != null && <span className="tbi-count tnum">{num(n)}</span>}
                            </label>
                            <CollapsibleTrigger className="tbi-fold" aria-label={`Topics of ${s.name}`}>
                              <ChevronRight aria-hidden="true" />
                            </CollapsibleTrigger>
                          </div>
                          <CollapsibleContent>
                            <ul className="tbi-topics" aria-label={`Topics of ${s.name}`}>
                              {s.hits.map((t) => {
                                const { name, detail } = splitName(t.name)
                                const c = inTopic(s.id, t.id)
                                return (
                                  <li key={t.id}>
                                    <label className="tbi-check" data-empty={c === 0 || undefined}>
                                      <Checkbox checked={topicOn(scope, s.id, t.id)} onCheckedChange={() => setScope(toggleTopic(scope, s.id, t.id, all))} />
                                      <span className="tbi-name">
                                        {name}
                                        {detail && <span className="tbi-detail">{detail}</span>}
                                      </span>
                                      {c != null && <span className="tbi-count tnum">{num(c)}</span>}
                                    </label>
                                  </li>
                                )
                              })}
                            </ul>
                          </CollapsibleContent>
                        </Collapsible>
                      </li>
                    )
                  })}
                </ul>
                {!shown.length && <p className="tbi-hint">No subject or topic is called "{search.trim()}".</p>}
              </div>
            </TabsContent>

            <TabsContent value="filters" className="tbi-step">
              {!!counts?.mockQuestions && (
                <div className="tbi-field">
                  <span className="tbi-label">Questions from</span>
                  <Segmented label="Questions from" value={bank} onValueChange={(v) => set({ bank: v === 'both' ? null : v, ...(v === 'past' ? { level: null } : {}) })} options={BANKS} size="sm" />
                </div>
              )}
              <div className="tbi-field">
                <span className="tbi-label">Your history</span>
                <Segmented label="Your history" value={from} onValueChange={(v) => set({ from: v === 'all' ? null : v })} options={FROM} size="sm" />
              </div>
              <fieldset className="tbi-field">
                <legend className="tbi-label">Question types</legend>
                <div className="tbi-row">
                  {TYPES.map((t) => (
                    <label key={t} className="tbi-check">
                      <Checkbox
                        checked={types.includes(t)}
                        onCheckedChange={(c) => {
                          const next = TYPES.filter((x) => (x === t ? c : types.includes(x)))
                          set({ types: next.length === TYPES.length ? null : next.join(',') })
                        }}
                      />
                      <span>{t}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="tbi-field">
                <span className="tbi-label">Marks per question</span>
                <Segmented label="Marks per question" value={each} onValueChange={(v) => set({ each: v === 'any' ? null : v })} options={EACH} size="sm" />
              </div>
              {bank !== 'mock' && (
                <div className="tbi-field">
                  <span className="tbi-label">
                    Past papers from <span className="tbi-value tnum">{span[0]}–{span[1]}</span>
                  </span>
                  <Slider
                    aria-label="Past paper years"
                    min={years[0]}
                    max={years[1]}
                    step={1}
                    value={span}
                    onValueChange={(v) => {
                      const a = v as number[]
                      set({ years: a[0] === years[0] && a[1] === years[1] ? null : `${a[0]},${a[1]}` })
                    }}
                  />
                </div>
              )}
              <div className="tbi-field">
                <span className="tbi-label">Figures</span>
                <Segmented label="Figures" value={figures} onValueChange={(v) => set({ figures: v === 'any' ? null : v })} options={FIGURES} size="sm" />
              </div>
              {!!counts?.mockQuestions && bank !== 'past' && (
                <div className="tbi-field">
                  <span className="tbi-label">Level of the mock questions</span>
                  <Segmented label="Level of the mock questions" value={level} onValueChange={(v) => set({ level: v === 'any' ? null : v })} options={LEVELS} size="sm" />
                  <span className="tbi-hint">Past questions have no level, so choosing one leaves them out.</span>
                </div>
              )}
              {(!!counts?.rated || right !== 'any') && (
                <div className="tbi-field">
                  <span className="tbi-label">Members who got it right</span>
                  <Segmented label="Members who got it right" value={right} onValueChange={(v) => set({ right: v === 'any' ? null : v })} options={RIGHT} size="sm" />
                  <span className="tbi-hint">Only questions that 20 or more members have answered.</span>
                </div>
              )}
              {filtersOn > 0 && (
                <button type="button" className="tbi-link tbi-reset" onClick={() => set({ bank: null, from: null, types: null, each: null, years: null, figures: null, right: null, level: null })}>
                  Reset filters
                </button>
              )}
            </TabsContent>

            <TabsContent value="size" className="tbi-step">
              <div className="tbi-field">
                <span className="tbi-label">Size of the mock</span>
                <Segmented
                  label="Size of the mock"
                  value={byCount ? 'count' : 'marks'}
                  onValueChange={(v) => set(v === 'count' ? { count: '20', marks: null, minutes: null } : { count: null, minutes: null })}
                  options={[
                    { value: 'marks', label: 'Total marks' },
                    { value: 'count', label: 'Number of questions' },
                  ]}
                  size="sm"
                />
                <div className="tbi-row">
                  <label className="sr-only" htmlFor="tbi-size">
                    {byCount ? 'Number of questions' : 'Total marks'}
                  </label>
                  <NumberBox key={byCount ? 'c' : 'm'} id="tbi-size" min={5} max={100} value={byCount ? count : marks} onChange={(n) => set(byCount ? { count: String(n) } : { marks: String(n) })} />
                  <div className="tbi-presets" role="group" aria-label="Quick sizes">
                    {(byCount ? COUNT_PRESETS : MARK_PRESETS).map((n) => (
                      <button key={n} type="button" className="tbi-preset tnum" aria-pressed={(byCount ? count : marks) === n} onClick={() => set(byCount ? { count: String(n) } : { marks: String(n) })}>
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                <span className="tbi-hint">{byCount ? 'From 5 to 100 questions. A GATE paper has 65.' : 'From 5 to 100 marks. A GATE paper has 100.'}</span>
              </div>
              <div className="tbi-field">
                <label className="tbi-label" htmlFor="tbi-min">
                  Time in minutes
                </label>
                <div className="tbi-row">
                  <NumberBox id="tbi-min" min={5} max={240} value={minutes} onChange={(n) => set({ minutes: n === pace ? null : String(n) })} />
                  {minutes !== pace ? (
                    <button type="button" className="tbi-link" onClick={() => set({ minutes: null })}>
                      Use GATE's pace ({pace} min)
                    </button>
                  ) : (
                    <span className="tbi-hint">GATE's pace</span>
                  )}
                </div>
              </div>
              <SwitchField label="Spread evenly over topics" description="Every topic you chose gets a similar share. Off: topics come as often as they do in the papers." checked={spread} onCheckedChange={(c) => set({ spread: c ? '1' : null })} />
              <SwitchField label="Negative marking" description="A wrong MCQ loses a third of its marks, as in GATE." checked={negative} onCheckedChange={(c) => set({ negative: c ? null : '0' })} />
            </TabsContent>
          </Tabs>
        </SheetBody>
        <SheetFooter className="tbi-foot">
          <p className="tbi-summary tnum" aria-live="polite">
            {summary}
          </p>
          {error && (
            <p className="tbi-error" role="alert">
              {error}
            </p>
          )}
          <Button onClick={() => void start()} disabled={busy || none}>
            {busy ? 'Building…' : 'Start mock'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
