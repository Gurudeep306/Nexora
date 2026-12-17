/*
  Build a test (docs/redesign/04-practice-gate.md §3.4): a sheet (a full
  drawer on phones) with two steps as tabs, What and How. "From" is where
  the questions come from (all, not tried, mistakes, weak topics); the time
  follows GATE's pace (180 min for 65 questions) until edited. A polite live
  line says how many questions match. Everything is kept in the address
  (?build=1&step=&from=&subjects=&years=&types=&count=&minutes=), so a
  shared link opens the builder filled in.
*/
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Checkbox } from '@/components/sc/checkbox'
import { Segmented } from '@/components/sc/segmented'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { Slider } from '@/components/sc/slider'
import { SwitchField } from '@/components/sc/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/sc/tabs'
import { useViewport } from '@/components/shell/useViewport'
import { GATE_ROUTES, gateApi, type TestConfig } from '@/gate/api'
import { createTest } from '@/gate/tests/testsData'
import type { GateMeta } from '@/gate/types'
import { gatePace } from './pace'

type From = 'all' | 'unseen' | 'mistakes' | 'weak'
const FROM: { value: From; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'unseen', label: 'Not tried' },
  { value: 'mistakes', label: 'Mistakes' },
  { value: 'weak', label: 'Weak topics' },
]
const TYPES = ['MCQ', 'MSQ', 'NAT'] as const


const list = (v: string | null) => (v ?? '').split(',').map((s) => s.trim()).filter(Boolean)

export function TestBuilderSheet({ meta, exam }: { meta: GateMeta | null; exam: 'CSE' | 'DA' }) {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const phone = useViewport() === 'phone'
  const open = params.get('build') === '1'

  const years = useMemo(() => {
    const ys = (meta?.papers ?? []).filter((p) => (exam === 'DA' ? p.exam === 'DA' : p.exam !== 'DA')).map((p) => p.year)
    return ys.length ? [Math.min(...ys), Math.max(...ys)] : [1991, 2026]
  }, [meta, exam])
  const subjects = useMemo(
    () =>
      Object.entries(meta?.subjects?.[exam] ?? {})
        .filter(([id]) => id !== 'legacy')
        .map(([id, s]) => ({ id, name: s.name, count: meta?.counts.bySubject[id] ?? null })),
    [meta, exam],
  )

  // The address is the state.
  const step = params.get('step') === 'how' ? 'how' : 'what'
  const fromRaw = params.get('from')
  const from: From = fromRaw === 'unseen' || fromRaw === 'mistakes' || fromRaw === 'weak' ? fromRaw : 'all'
  const picked = list(params.get('subjects'))
  const yr = list(params.get('years')).map(Number)
  const span: [number, number] = yr.length === 2 && yr[0]! <= yr[1]! ? [yr[0]!, yr[1]!] : [years[0]!, years[1]!]
  const types = params.has('types') ? list(params.get('types')) : [...TYPES]
  const count = Math.min(65, Math.max(5, Number(params.get('count')) || 20))
  const minutes = Number(params.get('minutes')) || gatePace(count)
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

  const config = (): TestConfig => ({
    title: from === 'mistakes' ? 'Mistakes retry' : from === 'weak' ? 'Weak topics' : picked.length === 1 ? `${subjects.find((s) => s.id === picked[0])?.name ?? 'Subject'} test` : 'Custom test',
    exam,
    subjects: picked.length ? picked : undefined,
    years: span[0] !== years[0] || span[1] !== years[1] ? Array.from({ length: span[1] - span[0] + 1 }, (_, i) => span[0] + i) : undefined,
    types: types.length && types.length < TYPES.length ? types : undefined,
    source: from,
    focus: from === 'all' ? 'any' : from,
    count,
    durationMin: minutes,
    negativeMarking: negative,
  })

  // "n questions match": asked of the server a moment after the last change.
  const key = JSON.stringify({ exam, from, picked, span, types })
  const [match, setMatch] = useState<{ key: string; n: number | null }>({ key: '', n: null })
  useEffect(() => {
    if (!open) return
    let live = true
    const t = setTimeout(() => {
      const { count: _c, durationMin: _d, ...c } = config()
      gateApi
        .previewTest(c)
        .then((r) => live && setMatch({ key, n: r.matching }))
        .catch(() => live && setMatch({ key, n: null }))
    }, 250)
    return () => {
      live = false
      clearTimeout(t)
    }
    // config() reads the same values as key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, key])
  const matching = match.key === key ? match.n : null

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

  const none = matching === 0
  const summary = none
    ? 'No questions match · widen the years or the subjects'
    : `${count} questions · ${minutes} min${matching != null ? ` · from ${matching.toLocaleString('en-IN')} matching` : ''}`
  const close = () => {
    const n = new URLSearchParams(params)
    for (const k of ['build', 'step', 'from', 'subjects', 'years', 'types', 'count', 'minutes', 'negative']) n.delete(k)
    setParams(n, { replace: true })
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && close()}>
      <SheetContent side={phone ? 'bottom' : 'right'} size="lg" className="tbi">
        <SheetHeader>
          <SheetTitle>Build a test</SheetTitle>
          <SheetDescription>Timed, in the exam console, with a full report after.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <Tabs value={step} onValueChange={(v) => set({ step: v === 'how' ? 'how' : null })}>
            <TabsList>
              <TabsTrigger value="what">1 What</TabsTrigger>
              <TabsTrigger value="how">2 How</TabsTrigger>
            </TabsList>
            <TabsContent value="what" className="tbi-step">
              <div className="tbi-field">
                <span className="tbi-label" id="tbi-from">
                  From
                </span>
                <Segmented label="From" value={from} onValueChange={(v) => set({ from: v === 'all' ? null : v })} options={FROM} size="sm" />
              </div>
              <fieldset className="tbi-field">
                <legend className="tbi-label">Subjects {picked.length ? `· ${picked.length} chosen` : '· all'}</legend>
                <ul className="tbi-list">
                  {subjects.map((s) => {
                    const on = picked.includes(s.id)
                    return (
                      <li key={s.id}>
                        <label className="tbi-check">
                          <Checkbox checked={on} onCheckedChange={(c) => set({ subjects: (c ? [...picked, s.id] : picked.filter((x) => x !== s.id)).join(',') || null })} />
                          <span className="tbi-name">{s.name}</span>
                          {s.count != null && <span className="tbi-count tnum">{s.count.toLocaleString('en-IN')}</span>}
                        </label>
                      </li>
                    )
                  })}
                </ul>
              </fieldset>
              <div className="tbi-field">
                <span className="tbi-label">
                  Years <span className="tbi-value tnum">{span[0]}–{span[1]}</span>
                </span>
                <Slider
                  aria-label="Years"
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
              <fieldset className="tbi-field">
                <legend className="tbi-label">Question types</legend>
                <div className="tbi-row">
                  {TYPES.map((t) => (
                    <label key={t} className="tbi-check">
                      <Checkbox
                        checked={types.includes(t)}
                        onCheckedChange={(c) => {
                          const next = c ? [...types, t] : types.filter((x) => x !== t)
                          set({ types: next.length === TYPES.length ? null : next.join(',') })
                        }}
                      />
                      <span>{t}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </TabsContent>
            <TabsContent value="how" className="tbi-step">
              <div className="tbi-field">
                <span className="tbi-label">
                  Questions <span className="tbi-value tnum">{count}</span>
                </span>
                <Slider
                  aria-label="Questions"
                  min={5}
                  max={65}
                  step={5}
                  value={count}
                  onValueChange={(v) => {
                    const n = Array.isArray(v) ? v[0]! : (v as number)
                    set({ count: n === 20 ? null : String(n) })
                  }}
                />
              </div>
              <div className="tbi-field">
                <label className="tbi-label" htmlFor="tbi-min">
                  Time in minutes
                </label>
                <div className="tbi-row">
                  <input
                    id="tbi-min"
                    className="tbi-input tnum"
                    type="number"
                    inputMode="numeric"
                    min={5}
                    max={240}
                    value={minutes}
                    onChange={(e) => set({ minutes: e.target.value ? String(Math.min(240, Math.max(1, Number(e.target.value)))) : null })}
                  />
                  {params.has('minutes') ? (
                    <button type="button" className="tbi-link" onClick={() => set({ minutes: null })}>
                      Use GATE's pace ({gatePace(count)} min)
                    </button>
                  ) : (
                    <span className="tbi-hint">GATE's pace</span>
                  )}
                </div>
              </div>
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
            {busy ? 'Building…' : 'Start test'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
