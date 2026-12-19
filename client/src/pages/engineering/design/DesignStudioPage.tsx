/*
  The Design Studio (phase P43; docs/engineering/phases/P43-design-studio.md,
  FEATURES.md B18). Staff only until the course is presented (P30), then open
  to every learner for good.

  Guided first (VISUALS.md §7.1): it opens on a small design with a guide
  that points at one thing at a time; a Module 11 design or the empty canvas
  are one choice away. The canvas (views/studio/StudioView.tsx) sits above
  five tabs:

    Method   the eight steps as cards, each with what to write, the lessons
             it uses and a worked example from Module 11; the decisions
    Build    parts, links and each part's settings, with the source of every
             number (and "not simulated" where only the review reads it)
    Run      traffic, failures, the run and its results (labelled Model),
             compared with the last run
    Review   the design review: what to fix, why, the lesson and the source
    Export   the design document, the Module 14 starting spec, the design

  Everything works with the keyboard alone, and every result is in words as
  well as colour. The draft is kept in this browser only (a convenience);
  "Save the design" downloads it.
*/
import { lazy, Suspense, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/ui'
import { Badge } from '@/components/sc/badge'
import { Button } from '@/components/sc/button'
import { Input } from '@/components/sc/input'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { Switch } from '@/components/sc/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/sc/tabs'
import { Textarea } from '@/components/sc/textarea'
import { translator } from '@/engineering/i18n'
import type { Translator } from '@/engineering/i18n/t'
import { StudioView } from '@/engineering/views/studio/StudioView'
import {
  BLOCK_TYPES,
  DESIGN_FORMAT,
  FAILURE_KINDS,
  METHOD_STEPS,
  PATTERNS,
  designJson,
  emptyDesign,
  problems,
  settingMessage,
  value,
  type Block,
  type BlockType,
  type Catalog,
  type MethodStep,
  type Pattern,
  type Setting,
  type SettingValue,
  type StudioDesign,
  type StudioFailure,
  MAX_CODE_BYTES,
  MAX_CODE_FILES,
} from '@/engineering/studio/design'
import { runDesign, type StudioRun } from '@/engineering/studio/run'
import { review, ruleOf, type Finding } from '@/engineering/studio/review'
import { designDocument, handoff } from '@/engineering/studio/export'
import catalogJson from '../../../../../content/engineering/studio/blocks.json'
import guideJson from '../../../../../content/engineering/studio/guide/en.json'
import guidedJson from '../../../../../content/engineering/studio/guide/guided-en.json'
import './design.css'
import { inkOn, useInk } from '@/lib/ink'
/* Nexora Ink: the boxes are flat blocks (design.css rules under :root[data-ui='ink']); the old look keeps its ui-solid material.
   The page root subscribes with useInk(), so every box re-renders when the switch flips. */
const solid = (cls: string) => (inkOn() ? cls : `${cls} ui-solid`)


const cat = catalogJson as unknown as Catalog
const guide = guideJson as unknown as { cards: Record<MethodStep, { write: string; lessons: string[]; example: string }> }
const GUIDED = guidedJson as unknown as StudioDesign
const REFERENCES: Record<string, StudioDesign> = Object.fromEntries(
  Object.entries(import.meta.glob<StudioDesign>('../../../../../content/engineering/studio/designs/*.json', { eager: true, import: 'default' }))
    .map(([p, d]) => [p.split('/').pop()!.replace(/\.json$/, ''), d] as const)
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)),
)

const TABS = ['method', 'build', 'run', 'review', 'export'] as const
type Tab = (typeof TABS)[number]
const DRAFT_KEY = 'nx-design-studio-draft'
/** Guide steps (eng.ui.design.guide.g1…g6), each pointing at one part of the guided design and one tab. */
const GUIDE: { block: string | null; tab: Tab }[] = [
  { block: null, tab: 'build' },
  { block: 'users', tab: 'build' },
  { block: 'web-a', tab: 'build' },
  { block: null, tab: 'run' },
  { block: 'web-a', tab: 'run' },
  { block: null, tab: 'review' },
]

const clone = (d: StudioDesign): StudioDesign => JSON.parse(designJson(d)) as StudioDesign

// The zoom from a service to its classes (P44): the code design view and its grammars load only when opened.
const LoadedDesign = lazy(() => import('@/engineering/views/design/LoadedDesign').then((m) => ({ default: m.LoadedDesign })))
const CODE_FILES = '.js,.mjs,.cjs,.ts,.tsx,.py,.java,.cpp,.cc,.hpp,.h'

function readDraft(): StudioDesign | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const d = JSON.parse(raw) as StudioDesign
    return d && d.format === DESIGN_FORMAT && Array.isArray(d.blocks) ? d : null
  } catch {
    return null
  }
}
function writeDraft(d: StudioDesign) {
  try {
    window.localStorage.setItem(DRAFT_KEY, designJson(d))
  } catch {
    // private window or storage blocked: the design still works, it just isn't kept
  }
}

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const fileName = (title: string) => title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'design'

export default function DesignStudioPage() {
  useInk()
  const t = useMemo(() => translator('en'), [])
  const [params, setParams] = useSearchParams()
  const tab: Tab = (TABS as readonly string[]).includes(params.get('tab') ?? '') ? (params.get('tab') as Tab) : 'method'
  const setTab = (v: Tab) => setParams(v === 'method' ? {} : { tab: v }, { replace: true })
  const [design, setDesignRaw] = useState<StudioDesign>(() => readDraft() ?? clone(GUIDED))
  const [guideStep, setGuideStep] = useState<number | null>(() => (readDraft() ? null : 0))
  const [selected, setSelected] = useState<string | null>(null)
  const [run, setRun] = useState<{ on: string; run: StudioRun } | null>(null)
  const [previous, setPrevious] = useState<StudioRun | null>(null)
  const [running, setRunning] = useState(false)
  const setDesign = (f: (d: StudioDesign) => void) =>
    setDesignRaw((d) => {
      const next = clone(d)
      f(next)
      writeDraft(next)
      return next
    })
  const json = designJson(design)
  const current = run && run.on === json ? run.run : null
  const issues = useMemo(() => problems(cat, design), [design])
  const findings = useMemo(() => (issues.length ? [] : review(cat, design, current)), [design, issues, current])

  const open = (d: StudioDesign, guided = false) => {
    const next = clone(d)
    setDesignRaw(next)
    writeDraft(next)
    setRun(null)
    setPrevious(null)
    setSelected(null)
    setGuideStep(guided ? 0 : null)
  }
  const goGuide = (n: number | null) => {
    setGuideStep(n)
    if (n === null) return
    setSelected(GUIDE[n].block)
    setTab(GUIDE[n].tab)
  }
  const doRun = async () => {
    if (issues.length || running) return
    setRunning(true)
    try {
      const r = await runDesign(cat, design)
      if (run) setPrevious(run.run)
      setRun({ on: json, run: r })
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="sd">
      <PageHeader
        title={t('eng.ui.design.title')}
        subtitle={t('eng.ui.design.lede')}
        actions={
          <div className="sd-links">
            <Link to="/engineering-studio" className="sd-link">
              {t('eng.ui.studio.title')}
            </Link>
          </div>
        }
      />
      <p className="sd-phone">{t('eng.ui.design.phone-note')}</p>
      <OpenBar t={t} onOpen={open} />
      {guideStep !== null && <GuideCard t={t} step={guideStep} design={design} onStep={goGuide} />}
      <div className="sd-title-row">
        <label className="sd-field sd-title-field">
          <span className="sd-label">{t('eng.ui.design.build.name')}</span>
          <Input
            className="el-touch"
            value={design.title}
            onChange={(e) => {
              const v = e.target.value
              setDesign((d) => {
                d.title = v
              })
            }}
          />
        </label>
      </div>
      <StudioView t={t} cat={cat} design={design} run={current} selected={selected} onPick={setSelected} />
      <p className="sd-model">{t('eng.ui.design.model-note')}</p>
      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList aria-label={t('eng.ui.design.title')} className="sd-tabs">
          {TABS.map((k) => (
            <TabsTrigger key={k} value={k} className="sd-tab">
              {t(`eng.ui.design.tab.${k}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="method">
          <MethodTab t={t} design={design} setDesign={setDesign} />
        </TabsContent>
        <TabsContent value="build">
          <BuildTab t={t} design={design} setDesign={setDesign} selected={selected} setSelected={setSelected} issues={issues} />
        </TabsContent>
        <TabsContent value="run">
          <RunTab t={t} design={design} setDesign={setDesign} run={current} stale={!!run && !current} previous={previous} running={running} canRun={!issues.length} onRun={doRun} />
        </TabsContent>
        <TabsContent value="review">
          <ReviewTab t={t} findings={findings} ran={!!current} blocked={issues.length > 0} onPick={setSelected} />
        </TabsContent>
        <TabsContent value="export">
          <ExportTab t={t} design={design} run={current} findings={findings} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ---------------------------------------------------------------- opening a design

function OpenBar({ t, onOpen }: { t: Translator; onOpen: (d: StudioDesign, guided?: boolean) => void }) {
  const [choice, setChoice] = useState('guided')
  const [bad, setBad] = useState(false)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (choice === 'guided') onOpen(GUIDED, true)
    else if (choice === 'empty') onOpen(emptyDesign(t('eng.ui.design.untitled')))
    else onOpen(REFERENCES[choice])
  }
  const file = async (f: File | undefined) => {
    if (!f) return
    try {
      const d = JSON.parse(await f.text()) as StudioDesign
      if (d.format !== DESIGN_FORMAT || !Array.isArray(d.blocks) || !Array.isArray(d.links) || problems(cat, d).some((p) => p.id === 'unknown-type')) throw new Error('not a design')
      setBad(false)
      onOpen(d)
    } catch {
      setBad(true)
    }
  }
  return (
    <form className={solid('sd-open')} onSubmit={submit}>
      <label className="sd-field">
        <span className="sd-label">{t('eng.ui.design.open.title')}</span>
        <NativeSelect aria-label={t('eng.ui.design.open.title')} className="sd-select" value={choice} onChange={(e) => setChoice(e.target.value)}>
          <NativeSelectOption value="guided">{t('eng.ui.design.open.guided')}</NativeSelectOption>
          <NativeSelectOption value="empty">{t('eng.ui.design.open.empty')}</NativeSelectOption>
          {Object.entries(REFERENCES).map(([id, d]) => (
            <NativeSelectOption key={id} value={id}>
              {d.title}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </label>
      <Button type="submit" variant="secondary" className="el-touch">
        {t('eng.ui.design.open.load')}
      </Button>
      <label className="sd-field sd-file">
        <span className="sd-label">{t('eng.ui.design.open.file')}</span>
        <Input type="file" accept="application/json,.json" className="el-touch" onChange={(e) => void file(e.target.files?.[0])} />
      </label>
      {bad && (
        <p className="sd-error" role="alert">
          {t('eng.ui.design.open.bad-file')}
        </p>
      )}
    </form>
  )
}

function GuideCard({ t, step, design, onStep }: { t: Translator; step: number; design: StudioDesign; onStep: (n: number | null) => void }) {
  const users = design.blocks.find((b) => b.type === 'users')
  const values = users ? { rate: value(cat, users, 'perSecond') as number, timeout: value(cat, users, 'timeoutMs') as number } : { rate: 0, timeout: 0 }
  return (
    <section className={solid('sd-guide')} aria-labelledby="sd-guide-h">
      <h2 id="sd-guide-h" className="sd-h">
        {t('eng.ui.design.guide.title')}
      </h2>
      <p className="sd-count">{t('eng.ui.design.guide.step', { step: step + 1, total: GUIDE.length })}</p>
      <p className="sd-guide-text" aria-live="polite">
        {t(`eng.ui.design.guide.g${step + 1}`, values)}
      </p>
      <div className="sd-row">
        <Button variant="ghost" className="el-touch" disabled={step === 0} onClick={() => onStep(step - 1)}>
          {t('eng.ui.design.guide.back')}
        </Button>
        {step < GUIDE.length - 1 ? (
          <Button variant="secondary" className="el-touch" onClick={() => onStep(step + 1)}>
            {t('eng.ui.design.guide.next')}
          </Button>
        ) : null}
        <Button variant="ghost" className="el-touch" onClick={() => onStep(null)}>
          {t('eng.ui.design.guide.done')}
        </Button>
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- method

type SetDesign = (f: (d: StudioDesign) => void) => void

function MethodTab({ t, design, setDesign }: { t: Translator; design: StudioDesign; setDesign: SetDesign }) {
  const done = METHOD_STEPS.filter((s) => design.method[s]?.trim()).length
  return (
    <div className="sd-tab-body">
      <p className="sd-count">{t('eng.ui.design.method.answered', { done, total: METHOD_STEPS.length })}</p>
      <ol className="sd-cards">
        {METHOD_STEPS.map((s, i) => {
          const card = guide.cards[s]
          const example = REFERENCES[card.example]
          const id = `sd-step-${s}`
          return (
            <li key={s} className={solid('sd-card')}>
              <h2 className="sd-h" id={id}>
                {i + 1}. {t(`eng.ui.design.step.${s}.title`)}
              </h2>
              <p className="sd-ask">{t(`eng.ui.design.step.${s}.ask`)}</p>
              <p className="sd-help">{card.write}</p>
              <p className="sd-meta">
                {t('eng.ui.design.method.lessons')}: {card.lessons.map((l) => t('eng.ui.design.review.lesson', { lesson: l })).join(', ')}
              </p>
              {example?.method[s] && (
                <details className="sd-example">
                  <summary>{t('eng.ui.design.method.example', { design: example.title })}</summary>
                  <p>{example.method[s]}</p>
                </details>
              )}
              <label className="sd-field">
                <span className="sd-label">{t('eng.ui.design.method.answer')}</span>
                <Textarea
                  aria-describedby={id}
                  rows={3}
                  value={design.method[s] ?? ''}
                  onChange={(e) => {
                    const v = e.target.value
                    setDesign((d) => {
                      d.method[s] = v
                    })
                  }}
                />
              </label>
              {s === 'trade-offs' && <Decisions t={t} design={design} setDesign={setDesign} />}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Decisions({ t, design, setDesign }: { t: Translator; design: StudioDesign; setDesign: SetDesign }) {
  const [choice, setChoice] = useState('')
  const [reason, setReason] = useState('')
  const [rejected, setRejected] = useState('')
  const add = (e: FormEvent) => {
    e.preventDefault()
    if (!choice.trim() || !reason.trim()) return
    setDesign((d) => {
      d.decisions.push({ choice: choice.trim(), reason: reason.trim(), rejected: rejected.split('\n').map((x) => x.trim()).filter(Boolean) })
    })
    setChoice('')
    setReason('')
    setRejected('')
  }
  return (
    <div className="sd-decisions">
      <h3 className="sd-h3">{t('eng.ui.design.decision.title')}</h3>
      {design.decisions.length ? (
        <ul className="sd-list">
          {design.decisions.map((x, i) => (
            <li key={i} className="sd-item">
              <div className="sd-item-text">
                <strong>{x.choice}</strong>
                <span>{t('eng.ui.design.doc.because', { reason: x.reason })}</span>
                {x.rejected.length > 0 && <span className="sd-meta">{t('eng.ui.design.doc.rejected', { list: x.rejected.join('; ') })}</span>}
              </div>
              <Button
                variant="ghost"
                className="el-touch"
                onClick={() =>
                  setDesign((d) => {
                    d.decisions.splice(i, 1)
                  })
                }
              >
                {t('eng.ui.design.decision.remove')}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="sd-meta">{t('eng.ui.design.decision.none')}</p>
      )}
      <form className="sd-form" onSubmit={add}>
        <label className="sd-field">
          <span className="sd-label">{t('eng.ui.design.decision.choice')}</span>
          <Input className="el-touch" value={choice} onChange={(e) => setChoice(e.target.value)} />
        </label>
        <label className="sd-field">
          <span className="sd-label">{t('eng.ui.design.decision.reason')}</span>
          <Textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
        </label>
        <label className="sd-field">
          <span className="sd-label">{t('eng.ui.design.decision.rejected')}</span>
          <Textarea rows={2} value={rejected} onChange={(e) => setRejected(e.target.value)} />
        </label>
        <Button type="submit" variant="secondary" className="el-touch" disabled={!choice.trim() || !reason.trim()}>
          {t('eng.ui.design.decision.add')}
        </Button>
      </form>
    </div>
  )
}

// ---------------------------------------------------------------- build

function uniqueId(d: StudioDesign, name: string): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'part'
  let id = base
  for (let n = 2; d.blocks.some((b) => b.id === id); n++) id = `${base}-${n}`
  return id
}

function BuildTab({ t, design, setDesign, selected, setSelected, issues }: { t: Translator; design: StudioDesign; setDesign: SetDesign; selected: string | null; setSelected: (id: string | null) => void; issues: ReturnType<typeof problems> }) {
  const [type, setType] = useState<BlockType>('server')
  const [name, setName] = useState('')
  const [fromRaw, setFrom] = useState('')
  const [toRaw, setTo] = useState('')
  const has = (id: string) => design.blocks.some((b) => b.id === id)
  const from = has(fromRaw) ? fromRaw : (design.blocks[0]?.id ?? '')
  const to = has(toRaw) ? toRaw : (design.blocks[1]?.id ?? design.blocks[0]?.id ?? '')
  const nameOf = (id: string) => design.blocks.find((b) => b.id === id)?.name ?? id
  const block = design.blocks.find((b) => b.id === selected) ?? null
  const add = (e: FormEvent) => {
    e.preventDefault()
    const n = name.trim() || t(`eng.ui.design.block.${type}`)
    const id = uniqueId(design, n)
    setDesign((d) => {
      d.blocks.push({ id, type, name: n, settings: {} })
    })
    setName('')
    setSelected(id)
  }
  const link = (e: FormEvent) => {
    e.preventDefault()
    if (!from || !to || from === to || design.links.some((l) => l.from === from && l.to === to)) return
    setDesign((d) => {
      d.links.push({ from, to })
    })
  }
  return (
    <div className="sd-tab-body sd-build">
      <div className="sd-col">
        {issues.length > 0 && (
          <section className={solid('sd-card sd-problems')} aria-labelledby="sd-problems-h">
            <h2 className="sd-h" id="sd-problems-h">
              {t('eng.ui.design.build.problems')}
            </h2>
            <ul className="sd-bullets">
              {issues.map((p, i) => (
                <li key={i}>{t(`eng.ui.design.problem.${p.id}`, p.values)}</li>
              ))}
            </ul>
          </section>
        )}
        <section className={solid('sd-card')} aria-labelledby="sd-add-h">
          <h2 className="sd-h" id="sd-add-h">
            {t('eng.ui.design.build.add')}
          </h2>
          <form className="sd-form" onSubmit={add}>
            <label className="sd-field">
              <span className="sd-label">{t('eng.ui.design.build.kind')}</span>
              <NativeSelect aria-label={t('eng.ui.design.build.kind')} className="sd-select" value={type} onChange={(e) => setType(e.target.value as BlockType)}>
                {BLOCK_TYPES.map((k) => (
                  <NativeSelectOption key={k} value={k}>
                    {t(`eng.ui.design.block.${k}`)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <label className="sd-field">
              <span className="sd-label">{t('eng.ui.design.build.name')}</span>
              <Input className="el-touch" value={name} placeholder={t(`eng.ui.design.block.${type}`)} onChange={(e) => setName(e.target.value)} />
            </label>
            <Button type="submit" variant="secondary" className="el-touch">
              {t('eng.ui.design.build.add-button')}
            </Button>
          </form>
        </section>
        <section className={solid('sd-card')} aria-labelledby="sd-parts-h">
          <h2 className="sd-h" id="sd-parts-h">
            {t('eng.ui.design.build.parts')}
          </h2>
          <ul className="sd-list">
            {design.blocks.map((b) => (
              <li key={b.id} className="sd-item" data-current={b.id === selected || undefined}>
                <div className="sd-item-text">
                  <strong>{b.name}</strong>
                  <span className="sd-meta">{t(`eng.ui.design.block.${b.type}`)}</span>
                </div>
                <Button variant="ghost" className="el-touch" aria-pressed={b.id === selected} onClick={() => setSelected(b.id)}>
                  {t('eng.ui.design.build.choose')}
                </Button>
                <Button
                  variant="ghost"
                  className="el-touch"
                  aria-label={t('eng.ui.design.build.remove', { name: b.name })}
                  onClick={() => {
                    setDesign((d) => {
                      d.blocks = d.blocks.filter((x) => x.id !== b.id)
                      d.links = d.links.filter((l) => l.from !== b.id && l.to !== b.id)
                      d.failures = d.failures.filter((f) => f.block !== b.id && !('other' in f && f.other === b.id))
                    })
                    if (selected === b.id) setSelected(null)
                  }}
                >
                  {t('eng.ui.design.build.remove', { name: b.name })}
                </Button>
              </li>
            ))}
          </ul>
        </section>
        <section className={solid('sd-card')} aria-labelledby="sd-link-h">
          <h2 className="sd-h" id="sd-link-h">
            {t('eng.ui.design.build.link')}
          </h2>
          <form className="sd-form sd-form-row" onSubmit={link}>
            <label className="sd-field">
              <span className="sd-label">{t('eng.ui.design.build.from')}</span>
              <NativeSelect aria-label={t('eng.ui.design.build.from')} className="sd-select" value={from} onChange={(e) => setFrom(e.target.value)}>
                {design.blocks.map((b) => (
                  <NativeSelectOption key={b.id} value={b.id}>
                    {b.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <label className="sd-field">
              <span className="sd-label">{t('eng.ui.design.build.to')}</span>
              <NativeSelect aria-label={t('eng.ui.design.build.to')} className="sd-select" value={to} onChange={(e) => setTo(e.target.value)}>
                {design.blocks.map((b) => (
                  <NativeSelectOption key={b.id} value={b.id}>
                    {b.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <Button type="submit" variant="secondary" className="el-touch" disabled={!from || !to || from === to}>
              {t('eng.ui.design.build.link-button')}
            </Button>
          </form>
          <h3 className="sd-h3">{t('eng.ui.design.build.links')}</h3>
          <ul className="sd-list">
            {design.links.map((l, i) => (
              <li key={`${l.from}>${l.to}`} className="sd-item">
                <span className="sd-item-text">{t('eng.ui.design.build.link-row', { from: nameOf(l.from), to: nameOf(l.to) })}</span>
                <Button
                  variant="ghost"
                  className="el-touch"
                  aria-label={t('eng.ui.design.build.unlink', { from: nameOf(l.from), to: nameOf(l.to) })}
                  onClick={() =>
                    setDesign((d) => {
                      d.links.splice(i, 1)
                    })
                  }
                >
                  {t('eng.ui.design.build.unlink', { from: nameOf(l.from), to: nameOf(l.to) })}
                </Button>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="sd-col">
        {block ? <Settings t={t} block={block} setDesign={setDesign} /> : <p className={solid('sd-card sd-meta')}>{t('eng.ui.design.build.none-chosen')}</p>}
      </div>
    </div>
  )
}

function shown(t: Translator, s: Setting, v: SettingValue): string {
  if (s.kind === 'flag') return t(v ? 'eng.ui.design.build.on' : 'eng.ui.design.build.off')
  if (s.kind === 'choice') return t(`eng.ui.design.option.${v}`)
  if (v === 0 && s.zero === 'none') return t('eng.ui.design.unit.none')
  return t(`eng.ui.design.unit.${s.unit}`, { value: v })
}

function Settings({ t, block, setDesign }: { t: Translator; block: Block; setDesign: SetDesign }) {
  const specs = cat.blocks[block.type].settings
  const set = (k: string, v: SettingValue | undefined) =>
    setDesign((d) => {
      const b = d.blocks.find((x) => x.id === block.id)
      if (!b) return
      if (v === undefined || v === specs[k].default) delete b.settings[k]
      else b.settings[k] = v
    })
  return (
    <section className={solid('sd-card')} aria-labelledby="sd-settings-h">
      <h2 className="sd-h" id="sd-settings-h">
        {t('eng.ui.design.build.settings', { name: block.name })}
      </h2>
      <label className="sd-field">
        <span className="sd-label">{t('eng.ui.design.build.name')}</span>
        <Input
          className="el-touch"
          value={block.name}
          onChange={(e) => {
            const v = e.target.value
            setDesign((d) => {
              const b = d.blocks.find((x) => x.id === block.id)
              if (b) b.name = v
            })
          }}
        />
      </label>
      <ul className="sd-settings">
        {Object.entries(specs).map(([k, s]) => {
          const v = value(cat, block, k)
          const src = cat.sources[s.source]
          const id = `sd-set-${block.id}-${k}`
          return (
            <li key={k} className="sd-setting">
              {s.kind === 'flag' ? (
                <label className="sd-flag">
                  <Switch checked={!!v} onCheckedChange={(on) => set(k, on)} aria-describedby={`${id}-d`} />
                  <span className="sd-label">{t(settingMessage(k))}</span>
                </label>
              ) : (
                <label className="sd-field" htmlFor={id}>
                  <span className="sd-label">{t(settingMessage(k))}</span>
                  {s.kind === 'choice' ? (
                    <NativeSelect aria-label={t(settingMessage(k))} id={id} className="sd-select" value={String(v)} aria-describedby={`${id}-d`} onChange={(e) => set(k, e.target.value)}>
                      {s.options.map((o) => (
                        <NativeSelectOption key={o} value={o}>
                          {t(`eng.ui.design.option.${o}`)}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                  ) : (
                    <Input
                      id={id}
                      className="el-touch"
                      type="number"
                      inputMode="decimal"
                      min={s.min}
                      max={s.max}
                      step={s.step ?? 'any'}
                      value={String(v)}
                      aria-describedby={`${id}-d`}
                      onChange={(e) => {
                        const n = e.target.valueAsNumber
                        if (Number.isFinite(n)) set(k, n)
                      }}
                    />
                  )}
                </label>
              )}
              <p className="sd-meta" id={`${id}-d`}>
                {t('eng.ui.design.build.default', { value: shown(t, s, s.default) })}
                {s.kind === 'number' && <> · {t('eng.ui.design.build.range', { min: shown(t, s, s.min), max: shown(t, s, s.max) })}</>}
                {s.model === false && <> · {t('eng.ui.design.build.not-run')}</>}
              </p>
              <p className="sd-meta">
                {t('eng.ui.design.build.source')}:{' '}
                <a className="sd-a" href={src.url} target="_blank" rel="noreferrer">
                  {src.title}
                </a>
              </p>
              {block.settings[k] !== undefined && (
                <Button variant="ghost" className="el-touch sd-reset" onClick={() => set(k, undefined)}>
                  {t('eng.ui.design.build.reset')}
                </Button>
              )}
            </li>
          )
        })}
      </ul>
      {block.type === 'server' && <ServiceCode t={t} block={block} setDesign={setDesign} />}
    </section>
  )
}

/** The zoom from the Design Studio (P44 step 7): a service carries its own code, and opens it as its classes. */
function ServiceCode({ t, block, setDesign }: { t: Translator; block: Block; setDesign: SetDesign }) {
  const [open, setOpen] = useState(false)
  const [tooBig, setTooBig] = useState(false)
  const files = block.code ? Object.keys(block.code).length : 0
  const setCode = (code: Record<string, string> | undefined) =>
    setDesign((d) => {
      const b = d.blocks.find((x) => x.id === block.id)
      if (!b) return
      if (code) b.code = code
      else delete b.code
    })
  const add = async (e: ChangeEvent<HTMLInputElement>) => {
    const list = [...(e.target.files ?? [])]
    e.target.value = ''
    if (!list.length) return
    const size = list.reduce((n, f) => n + f.size + f.name.length, 0)
    if (list.length > MAX_CODE_FILES || size > MAX_CODE_BYTES) {
      setTooBig(true)
      return
    }
    setTooBig(false)
    const code: Record<string, string> = {}
    for (const f of list) code[f.webkitRelativePath || f.name] = await f.text()
    setCode(code)
  }
  const inputId = `sd-code-${block.id}`
  return (
    <div className="sd-code" role="group" aria-labelledby={`${inputId}-h`}>
      <h3 className="sd-h3" id={`${inputId}-h`}>
        {t('eng.ui.design.code.title')}
      </h3>
      {files ? <p className="sd-meta">{t('eng.ui.design.code.files', { count: files })}</p> : <p className="sd-meta">{t('eng.ui.design.code.none')}</p>}
      {tooBig && (
        <p className="sd-meta" role="alert">
          {t('eng.ui.design.code.too-big', { files: MAX_CODE_FILES, kb: MAX_CODE_BYTES / 1000 })}
        </p>
      )}
      <div className="sd-code-actions">
        {files > 0 && (
          <Button variant="outline" className="el-touch" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {t(open ? 'eng.ui.design.code.hide' : 'eng.ui.design.code.show')}
          </Button>
        )}
        <label className="sd-file el-touch">
          <input id={inputId} type="file" multiple accept={CODE_FILES} className="sr-only" onChange={add} />
          <span>{t(files ? 'eng.ui.design.code.replace' : 'eng.ui.design.code.add')}</span>
        </label>
        {files > 0 && (
          <Button
            variant="ghost"
            className="el-touch"
            onClick={() => {
              setOpen(false)
              setCode(undefined)
            }}
          >
            {t('eng.ui.design.code.remove')}
          </Button>
        )}
      </div>
      {open && block.code && (
        <Suspense fallback={<p className="sd-meta" role="status">{t('eng.ui.map.reading')}</p>}>
          <LoadedDesign files={block.code} lang={t.lang} label={t('eng.ui.design.code.view', { name: block.name })} layout="phone" />
        </Suspense>
      )}
    </div>
  )
}

// ---------------------------------------------------------------- run

const ms = (us: number) => Math.round(us / 100) / 10

function RunTab({ t, design, setDesign, run, stale, previous, running, canRun, onRun }: { t: Translator; design: StudioDesign; setDesign: SetDesign; run: StudioRun | null; stale: boolean; previous: StudioRun | null; running: boolean; canRun: boolean; onRun: () => void }) {
  const nameOf = (id: string) => design.blocks.find((b) => b.id === id)?.name ?? id
  return (
    <div className="sd-tab-body sd-build">
      <div className="sd-col">
        <section className={solid('sd-card')} aria-labelledby="sd-traffic-h">
          <h2 className="sd-h" id="sd-traffic-h">
            {t('eng.ui.design.run.pattern')}
          </h2>
          <div className="sd-form sd-form-row">
            <label className="sd-field">
              <span className="sd-label">{t('eng.ui.design.run.pattern')}</span>
              <NativeSelect
                aria-label={t('eng.ui.design.run.pattern')}
                className="sd-select"
                value={design.traffic.pattern}
                onChange={(e) => {
                  const v = e.target.value as Pattern
                  setDesign((d) => {
                    d.traffic.pattern = v
                  })
                }}
              >
                {PATTERNS.map((p) => (
                  <NativeSelectOption key={p} value={p}>
                    {t(`eng.ui.design.pattern.${p}`)}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </label>
            <label className="sd-field">
              <span className="sd-label">{t('eng.ui.design.run.seconds')}</span>
              <Input
                className="el-touch"
                type="number"
                min={1}
                max={3600}
                value={String(design.traffic.seconds)}
                onChange={(e) => {
                  const n = e.target.valueAsNumber
                  if (Number.isFinite(n))
                    setDesign((d) => {
                      d.traffic.seconds = Math.round(n)
                    })
                }}
              />
            </label>
            <label className="sd-field">
              <span className="sd-label">{t('eng.ui.design.run.seed')}</span>
              <Input
                className="el-touch"
                type="number"
                min={1}
                value={String(design.seed)}
                onChange={(e) => {
                  const n = e.target.valueAsNumber
                  if (Number.isInteger(n) && n > 0)
                    setDesign((d) => {
                      d.seed = n
                    })
                }}
              />
            </label>
          </div>
        </section>
        <Failures t={t} design={design} setDesign={setDesign} nameOf={nameOf} />
        <div className="sd-run">
          <Button className="el-touch" onClick={onRun} disabled={!canRun || running} aria-busy={running}>
            {running ? t('eng.ui.design.run.running') : t('eng.ui.design.run.start')}
          </Button>
          {!canRun && <p className="sd-meta">{t('eng.ui.design.run.cant')}</p>}
        </div>
      </div>
      <div className="sd-col">
        <Results t={t} design={design} run={run} stale={stale} previous={previous} nameOf={nameOf} />
      </div>
    </div>
  )
}

function Failures({ t, design, setDesign, nameOf }: { t: Translator; design: StudioDesign; setDesign: SetDesign; nameOf: (id: string) => string }) {
  const [kind, setKind] = useState<StudioFailure['kind']>('kill')
  const [block, setBlock] = useState('')
  const [other, setOther] = useState('')
  const [at, setAt] = useState('')
  const [until, setUntil] = useState('')
  const [factor, setFactor] = useState('5')
  const targets = design.blocks.filter((b) => (kind === 'flush' ? b.type === 'cache' || b.type === 'cdn' : b.type !== 'users'))
  const blockId = targets.some((b) => b.id === block) ? block : (targets[0]?.id ?? '')
  const otherId = design.blocks.some((b) => b.id === other && b.id !== blockId) ? other : (design.blocks.find((b) => b.id !== blockId)?.id ?? '')
  const add = (e: FormEvent) => {
    e.preventDefault()
    const atS = Number(at)
    if (!blockId || !Number.isFinite(atS)) return
    const u = until.trim() === '' ? undefined : Number(until)
    const end = u !== undefined && Number.isFinite(u) && u > atS ? { untilS: u } : {}
    const f: StudioFailure =
      kind === 'kill'
        ? { atS, kind, block: blockId, ...end }
        : kind === 'slow'
          ? { atS, kind, block: blockId, factor: Math.max(1, Number(factor) || 1), ...end }
          : kind === 'partition'
            ? { atS, kind, block: blockId, other: otherId, ...end }
            : { atS, kind, block: blockId }
    setDesign((d) => {
      d.failures.push(f)
      d.failures.sort((a, b) => a.atS - b.atS)
    })
    setAt('')
    setUntil('')
  }
  return (
    <section className={solid('sd-card')} aria-labelledby="sd-fail-h">
      <h2 className="sd-h" id="sd-fail-h">
        {t('eng.ui.design.run.failures')}
      </h2>
      {design.failures.length ? (
        <ul className="sd-list">
          {design.failures.map((f, i) => (
            <li key={i} className="sd-item">
              <span className="sd-item-text">{t(`eng.ui.design.failure.${f.kind}.done`, { block: nameOf(f.block), other: 'other' in f ? nameOf(f.other) : '', seconds: f.atS })}</span>
              <Button
                variant="ghost"
                className="el-touch"
                onClick={() =>
                  setDesign((d) => {
                    d.failures.splice(i, 1)
                  })
                }
              >
                {t('eng.ui.design.run.remove-failure')}
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="sd-meta">{t('eng.ui.design.run.no-failures')}</p>
      )}
      <form className="sd-form" onSubmit={add}>
        <label className="sd-field">
          <span className="sd-label">{t('eng.ui.design.run.failure-kind')}</span>
          <NativeSelect aria-label={t('eng.ui.design.run.failure-kind')} className="sd-select" value={kind} onChange={(e) => setKind(e.target.value as StudioFailure['kind'])}>
            {FAILURE_KINDS.map((k) => (
              <NativeSelectOption key={k} value={k}>
                {t(`eng.ui.design.failure.${k}`)}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        <label className="sd-field">
          <span className="sd-label">{t('eng.ui.design.run.failure-block')}</span>
          <NativeSelect aria-label={t('eng.ui.design.run.failure-block')} className="sd-select" value={blockId} onChange={(e) => setBlock(e.target.value)}>
            {targets.map((b) => (
              <NativeSelectOption key={b.id} value={b.id}>
                {b.name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </label>
        {kind === 'partition' && (
          <label className="sd-field">
            <span className="sd-label">{t('eng.ui.design.run.failure-other')}</span>
            <NativeSelect aria-label={t('eng.ui.design.run.failure-other')} className="sd-select" value={otherId} onChange={(e) => setOther(e.target.value)}>
              {design.blocks
                .filter((b) => b.id !== blockId)
                .map((b) => (
                  <NativeSelectOption key={b.id} value={b.id}>
                    {b.name}
                  </NativeSelectOption>
                ))}
            </NativeSelect>
          </label>
        )}
        {kind === 'slow' && (
          <label className="sd-field">
            <span className="sd-label">{t('eng.ui.design.run.failure-factor')}</span>
            <Input className="el-touch" type="number" min={1} max={100} value={factor} onChange={(e) => setFactor(e.target.value)} />
          </label>
        )}
        <label className="sd-field">
          <span className="sd-label">{t('eng.ui.design.run.failure-at')}</span>
          <Input className="el-touch" type="number" min={0} max={design.traffic.seconds} value={at} onChange={(e) => setAt(e.target.value)} />
        </label>
        {kind !== 'flush' && (
          <label className="sd-field">
            <span className="sd-label">{t('eng.ui.design.run.failure-until')}</span>
            <Input className="el-touch" type="number" min={0} max={design.traffic.seconds} value={until} onChange={(e) => setUntil(e.target.value)} />
          </label>
        )}
        <Button type="submit" variant="secondary" className="el-touch" disabled={!blockId || at.trim() === ''}>
          {t('eng.ui.design.run.add-failure')}
        </Button>
      </form>
    </section>
  )
}

function Results({ t, design, run, stale, previous, nameOf }: { t: Translator; design: StudioDesign; run: StudioRun | null; stale: boolean; previous: StudioRun | null; nameOf: (id: string) => string }) {
  if (!run)
    return (
      <section className={solid('sd-card')} aria-labelledby="sd-results-h">
        <h2 className="sd-h" id="sd-results-h">
          {t('eng.ui.design.run.results')}
        </h2>
        <p className="sd-meta">{stale ? t('eng.ui.design.run.stale') : t('eng.ui.design.run.not-yet')}</p>
      </section>
    )
  const r = run.report
  const goodput = Math.round((r.ok / Math.max(1, design.traffic.seconds)) * 10) / 10
  return (
    <section className={solid('sd-card')} aria-labelledby="sd-results-h" aria-live="polite">
      <h2 className="sd-h" id="sd-results-h">
        {t('eng.ui.design.run.results')} <Badge variant="secondary">{t('eng.ui.label.model')}</Badge>
      </h2>
      {!run.littleOk ? (
        <p className="sd-error" role="alert">
          {t('eng.ui.design.run.bug')}
        </p>
      ) : (
        <>
          <ul className="sd-bullets">
            <li>{t('eng.ui.design.run.traffic', { pattern: t(`eng.ui.design.pattern.${design.traffic.pattern}`), seconds: design.traffic.seconds })}</li>
            <li>{t('eng.ui.design.run.served', { ok: r.ok, requests: r.requests })}</li>
            <li>{t('eng.ui.design.run.goodput', { rate: goodput })}</li>
            <li>{t('eng.ui.design.run.latency', { p50: ms(r.latencyUs.p50), p95: ms(r.latencyUs.p95), p99: ms(r.latencyUs.p99) })}</li>
            <li>{t('eng.ui.design.run.errors', { errors: r.errors, timeouts: r.timeouts })}</li>
            <li data-state={r.firstFailure ? 'bad' : 'ok'}>{r.firstFailure ? t('eng.ui.design.run.first', { block: nameOf(r.firstFailure.part), seconds: Math.round(r.firstFailure.at / 1e5) / 10 }) : t('eng.ui.design.run.nothing-broke')}</li>
            <li>{t('eng.ui.design.run.cost', { usd: run.cost.monthlyUsd, instances: run.cost.instances, date: run.cost.checked })}</li>
            <li>{t('eng.ui.design.run.little')}</li>
          </ul>
          <p className="sd-meta">
            {t('eng.ui.design.run.free')}{' '}
            {run.cost.sources.map((s, i) => (
              <span key={s}>
                {i > 0 && ', '}
                <a className="sd-a" href={cat.sources[s].url} target="_blank" rel="noreferrer">
                  {cat.sources[s].title}
                </a>
              </span>
            ))}
          </p>
          {previous && <Compare t={t} before={previous} after={run} />}
        </>
      )}
    </section>
  )
}

function Compare({ t, before, after }: { t: Translator; before: StudioRun; after: StudioRun }) {
  const rows: [string, number, number][] = [
    [t('eng.ui.design.run.served-short'), before.report.ok, after.report.ok],
    [t('eng.ui.design.run.errors-short'), before.report.errors + before.report.timeouts, after.report.errors + after.report.timeouts],
    [t('eng.ui.design.run.p99'), ms(before.report.latencyUs.p99), ms(after.report.latencyUs.p99)],
    [t('eng.ui.design.run.cost-short'), before.cost.monthlyUsd, after.cost.monthlyUsd],
  ]
  const nf = new Intl.NumberFormat('en')
  return (
    <table className="sd-compare">
      <caption>{t('eng.ui.design.run.compare')}</caption>
      <thead>
        <tr>
          <th scope="col">{t('eng.ui.design.run.metric')}</th>
          <th scope="col">{t('eng.ui.design.run.before')}</th>
          <th scope="col">{t('eng.ui.design.run.after')}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([k, a, b]) => (
          <tr key={k}>
            <th scope="row">{k}</th>
            <td>{nf.format(a)}</td>
            <td>{nf.format(b)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// ---------------------------------------------------------------- review

function ReviewTab({ t, findings, ran, blocked, onPick }: { t: Translator; findings: Finding[]; ran: boolean; blocked: boolean; onPick: (id: string) => void }) {
  if (blocked) return <p className="sd-tab-body sd-meta">{t('eng.ui.design.run.cant')}</p>
  return (
    <div className="sd-tab-body">
      <h2 className="sd-h">{t('eng.ui.design.review.title')}</h2>
      <p className="sd-count">{findings.length ? t('eng.ui.design.review.count', { count: findings.length }) : t('eng.ui.design.review.clean')}</p>
      {!ran && <p className="sd-meta">{t('eng.ui.design.review.run-first')}</p>}
      <ol className="sd-cards">
        {findings.map((f, i) => {
          const rule = ruleOf(f.rule)
          const src = cat.sources[rule.source]
          return (
            <li key={`${f.rule}-${i}`} className={solid('sd-card')} data-severity={rule.severity}>
              <h3 className="sd-h3">
                <Badge variant={rule.severity === 'risk' ? 'destructive' : 'secondary'}>{t(`eng.ui.design.review.${rule.severity}`)}</Badge> {t(`eng.ui.design.rule.${f.rule}.title`, f.values)}
              </h3>
              <p>
                <strong>{t('eng.ui.design.review.why')}:</strong> {t(`eng.ui.design.rule.${f.rule}.why`, f.values)}
              </p>
              <p>
                <strong>{t('eng.ui.design.review.fix')}:</strong> {t(`eng.ui.design.rule.${f.rule}.fix`, f.values)}
              </p>
              <p className="sd-meta">
                {t('eng.ui.design.review.lesson', { lesson: rule.lesson })} · {t('eng.ui.design.review.source')}:{' '}
                <a className="sd-a" href={src.url} target="_blank" rel="noreferrer">
                  {src.title}
                </a>
              </p>
              {f.blocks[0] && (
                <Button variant="ghost" className="el-touch" onClick={() => onPick(f.blocks[0])}>
                  {t('eng.ui.design.build.choose')}: {f.values.block}
                </Button>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

// ---------------------------------------------------------------- export

function ExportTab({ t, design, run, findings }: { t: Translator; design: StudioDesign; run: StudioRun | null; findings: Finding[] }) {
  const doc = useMemo(() => designDocument(t, cat, design, run, findings), [t, design, run, findings])
  const base = fileName(design.title)
  return (
    <div className="sd-tab-body">
      <h2 className="sd-h">{t('eng.ui.design.export.title')}</h2>
      <div className="sd-row">
        <Button variant="secondary" className="el-touch" onClick={() => download(`${base}.md`, doc, 'text/markdown')}>
          {t('eng.ui.design.export.doc')}
        </Button>
        <Button variant="secondary" className="el-touch" onClick={() => download(`${base}-spec.json`, JSON.stringify(handoff(cat, design, findings), null, 2), 'application/json')}>
          {t('eng.ui.design.export.handoff')}
        </Button>
        <Button variant="secondary" className="el-touch" onClick={() => download(`${base}.design.json`, designJson(design), 'application/json')}>
          {t('eng.ui.design.export.design')}
        </Button>
      </div>
      <details className="sd-example">
        <summary>{t('eng.ui.design.export.preview')}</summary>
        <pre className="sd-doc">{doc}</pre>
      </details>
    </div>
  )
}
