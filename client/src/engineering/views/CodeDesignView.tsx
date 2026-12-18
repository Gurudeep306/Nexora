/*
  The code design view (P44; FEATURES.md B19, C5): a project's classes drawn
  from its code as UML draws them, and three ways to look at them:

  - Classes: the design at rest, with the design checks beside it (each
    names its Module 13 lesson, why it matters and how to fix it); choosing
    one lights what it is about on the picture and says it in words;
  - Running: the same diagram alive while the code runs in jsrun, one
    picture per story step (objects under their class with their fields, the
    step's call travelling between them, a lost update in the error colour);
  - Change: a change request (FEATURES.md B11) before and after, every class,
    method and line it touches lit, with how many existing classes it had
    to open.

  Every class, object and call is a button in the lists beside the picture
  (keyboard and screen readers), and every picture has its sentences, so
  nothing is said by colour alone (UX.md §5). On phones the lists come
  first and the picture scrolls in its own box.
*/
import { useEffect, useMemo, useRef, useState } from '../adapters/react.ts'
import { ChevronLeft, ChevronRight } from '../adapters/icons.ts'
import { MotionStage } from '@/motion/MotionStage'
import { translator } from '../i18n/index.ts'
import type { Translator } from '../i18n/t.ts'
import type { EngineEvent } from '../contracts.ts'
import type { Design, DesignClass } from '../engines/map/core/design.ts'
import { CHECKS, checkDesign, footprint, type ChangeSide, type CheckOptions, type Finding } from '../design/smells.ts'
import { liveDesign, objectName } from '../design/live.ts'
import { classBlock, designFrame, designLines, elkGrid, fieldText, liveFrames, methodText, objectBlock, ofBlock, simpleGrid, stepList, type Grid } from './design/scene.ts'
import { rangeOf, shownValue, type StepRange } from './run.ts'
import './views.css'
import './design/design.css'

/** On a phone the picture is drawn at least this wide (readable text) and scrolls inside its box. */
const PHONE_MIN = 720

export type DesignMode = 'classes' | 'running' | 'change'

export interface CodeDesignViewProps {
  design: Design
  lang: string
  /** this view's name on the page (several can share one) */
  label: string
  layout?: 'wide' | 'phone'
  /** a run of the same code (jsrun 1.2.0 events) and its story steps: the Running mode */
  events?: readonly EngineEvent[]
  steps?: readonly StepRange[]
  /** the current step when a stage drives it (C5); otherwise the view keeps its own */
  step?: number
  selected?: number
  onSelect?(seq: number): void
  /** a change request: the code before and after (the Change mode) */
  change?: { before: ChangeSide; after: ChangeSide }
  checks?: CheckOptions
  initialMode?: DesignMode
  initialClass?: string
  initialFinding?: number
}

/** The grid: the quick one at once, ELK's when it has loaded. */
function useGrid(d: Design): Grid {
  const quick = useMemo(() => simpleGrid(d), [d])
  const [elk, setElk] = useState<{ d: Design; grid: Grid } | null>(null)
  useEffect(() => {
    let live = true
    elkGrid(d).then(
      (grid) => live && setElk({ d, grid }),
      () => undefined,
    )
    return () => {
      live = false
    }
  }, [d])
  return elk && elk.d === d ? elk.grid : quick
}

function ClassCard({ t, c, design }: { t: Translator; c: DesignClass | null; design: Design }) {
  if (!c) return <div className="cd-card" role="group" aria-label={t('eng.ui.code-design.card')}><p className="cd-quiet">{t('eng.ui.code-design.choose')}</p></div>
  const name = (id: string) => design.classes.find((x) => x.id === id)?.name ?? id
  const out = design.relations.filter((r) => r.from === c.id && r.to !== c.id)
  const into = design.relations.filter((r) => r.to === c.id && r.from !== c.id)
  return (
    <div className="cd-card" role="group" aria-label={t('eng.ui.code-design.card')}>
      <p className="cd-name">
        {c.kind !== 'class' && <span className="cd-quiet">«{c.kind}» </span>}
        {c.name}
      </p>
      <p className="cd-quiet cd-mono">{t('eng.ui.code-design.at', { file: c.file, line: c.line })}</p>
      <dl className="cd-facts">
        <dt>{t('eng.ui.code-design.fields')}</dt>
        <dd>{c.fields.length ? <ul className="cd-rows">{c.fields.map((f) => <li key={f.name} className="cd-mono">{fieldText(f)} <span className="cd-quiet">· {t('eng.ui.code-design.line', { line: f.line })}</span></li>)}</ul> : <span className="cd-quiet">{t('eng.ui.code-design.none')}</span>}</dd>
        <dt>{t('eng.ui.code-design.methods')}</dt>
        <dd>{c.methods.length ? <ul className="cd-rows">{c.methods.map((m, i) => <li key={`${m.name}${i}`} className="cd-mono">{methodText(m)} <span className="cd-quiet">· {t('eng.ui.code-design.line', { line: m.body?.line ?? m.line })}</span></li>)}</ul> : <span className="cd-quiet">{t('eng.ui.code-design.none')}</span>}</dd>
        <dt>{t('eng.ui.code-design.relations')}</dt>
        <dd>
          {out.length + into.length ? (
            <ul className="cd-rows">
              {out.map((r) => <li key={`o${r.kind}${r.to}`}>{t(`eng.ui.code-design.relation.${r.kind}`, { from: c.name, to: name(r.to), via: (r.via ?? '').replace(/^#/, ''), line: r.line })}</li>)}
              {into.map((r) => <li key={`i${r.kind}${r.from}`}>{t(`eng.ui.code-design.relation.${r.kind}`, { from: name(r.from), to: c.name, via: (r.via ?? '').replace(/^#/, ''), line: r.line })}</li>)}
            </ul>
          ) : (
            <span className="cd-quiet">{t('eng.ui.code-design.none')}</span>
          )}
        </dd>
      </dl>
    </div>
  )
}

function FindingItem({ t, f, on, onPick }: { t: Translator; f: Finding; on: boolean; onPick(): void }) {
  const check = CHECKS.find((c) => c.id === f.check)!
  return (
    <li>
      <button type="button" className="cd-finding" aria-pressed={on} data-severity={check.severity} onClick={onPick}>
        <span className="cd-severity">{t(`eng.ui.code-design.severity.${check.severity}`)}</span>
        <span className="cd-finding-title">{t(`eng.ui.code-design.check.${f.check}.title`, f.values)}</span>
      </button>
      {on && (
        <div className="cd-finding-body">
          <p><strong>{t('eng.ui.code-design.why')}:</strong> {t(`eng.ui.code-design.check.${f.check}.why`, f.values)}</p>
          <p><strong>{t('eng.ui.code-design.fix')}:</strong> {t(`eng.ui.code-design.check.${f.check}.fix`, f.values)}</p>
          {f.groups && (
            <ul className="cd-rows">
              {f.groups.map((g, i) => <li key={i}>{t('eng.ui.code-design.group', { n: i + 1, methods: g.methods.join(', '), fields: g.fields.join(', '), callers: g.callers.length ? g.callers.join(', ') : t('eng.ui.code-design.none') })}</li>)}
            </ul>
          )}
          <p className="cd-quiet">{t('eng.ui.code-design.places', { places: f.at.map((a) => `${a.file}:${a.line}`).join(', ') })} · {t('eng.ui.code-design.lesson', { lesson: check.lesson })}</p>
        </div>
      )}
    </li>
  )
}

export function CodeDesignView({ design, lang, label, layout = 'wide', events, steps, step: driven, selected, onSelect, change, checks, initialMode, initialClass, initialFinding }: CodeDesignViewProps) {
  const t = useMemo(() => translator(lang), [lang])
  const grid = useGrid(design)
  const beforeGrid = useGrid(change?.before.design ?? design)
  const afterGrid = useGrid(change?.after.design ?? design)
  const modes: DesignMode[] = ['classes', ...(events && steps?.length ? (['running'] as const) : []), ...(change ? (['change'] as const) : [])]
  const [mode, setMode] = useState<DesignMode>(initialMode && modes.includes(initialMode) ? initialMode : modes[0])
  const [own, setOwn] = useState(0)
  const [cls, setCls] = useState<string | null>(initialClass ?? null)
  const [obj, setObj] = useState<number | null>(null)
  const findings = useMemo(() => checkDesign(design, checks), [design, checks])
  const [finding, setFinding] = useState<number | null>(initialFinding ?? null)
  const [side, setSide] = useState<'before' | 'after'>('after')
  const fp = useMemo(() => (change ? footprint(change.before, change.after) : null), [change])

  const live = useMemo(() => (mode === 'running' && events && steps ? liveFrames(design, grid, events, steps, t) : null), [mode, design, grid, events, steps, t])
  const total = live?.frames.length ?? 1
  const at = Math.max(0, Math.min(total - 1, driven ?? own))
  const still = useMemo(() => {
    if (mode === 'change' && change && fp) {
      const d = side === 'before' ? change.before.design : change.after.design
      return designFrame(d, side === 'before' ? beforeGrid : afterGrid, t, { kind: 'change', footprint: fp })
    }
    return designFrame(design, grid, t, finding !== null && findings[finding] ? { kind: 'finding', finding: findings[finding] } : undefined)
  }, [mode, change, fp, side, design, grid, beforeGrid, afterGrid, t, finding, findings])
  const shown = live ?? still
  const index = live ? at : 0
  const shownDesign = mode === 'change' && change ? (side === 'before' ? change.before.design : change.after.design) : design
  const chosen = shownDesign.classes.find((c) => c.id === cls) ?? null
  const now = useMemo(() => (mode === 'running' && events && steps ? liveDesign(events, rangeOf(steps, at)?.to ?? -1) : null), [mode, events, steps, at])
  const lines = useMemo(() => (mode === 'running' && events && steps ? stepList(events, steps, at, t) : []), [mode, events, steps, at, t])
  const words = useMemo(() => designLines(shownDesign, t), [shownDesign, t])
  const ring = obj !== null ? objectBlock(obj) : cls ? classBlock(cls) : null

  // A big picture scrolls inside its box (never the page): it opens centred, then each step brings what it lights into view.
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const centred = useRef(false)
  useEffect(() => {
    const box = scrollRef.current
    const frame = shown.frames[index]
    if (!box || !frame) return
    const lit = Object.values(frame.blocks).filter((b) => b.tone !== 'base' || b.fields.some((f) => f.tone && f.tone !== 'base'))
    const id = window.setTimeout(() => {
      const smooth = centred.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!centred.current) {
        box.scrollLeft = Math.max(0, (box.scrollWidth - box.clientWidth) / 2)
        centred.current = true
      }
      if (!lit.length) return
      const outer = box.getBoundingClientRect()
      const r = { top: Infinity, bottom: -Infinity, left: Infinity, right: -Infinity }
      for (const b of lit) {
        const el = box.querySelector(`[data-id="${CSS.escape(b.id)}"]`)
        if (!el) continue
        const q = el.getBoundingClientRect()
        r.top = Math.min(r.top, q.top)
        r.bottom = Math.max(r.bottom, q.bottom)
        r.left = Math.min(r.left, q.left)
        r.right = Math.max(r.right, q.right)
      }
      if (r.top === Infinity) return
      // per axis: already in view stays; too big or before the box shows its start; past the box shows its end
      const along = (lo: number, hi: number, from: number, to: number, at: number) => {
        if (lo >= from && hi <= to) return at
        if (lo < from || hi - lo > to - from - 32) return at + (lo - from) - 16
        return at + (hi - to) + 16
      }
      const top = along(r.top, r.bottom, outer.top, outer.bottom, box.scrollTop)
      const left = along(r.left, r.right, outer.left, outer.right, box.scrollLeft)
      if (top !== box.scrollTop || left !== box.scrollLeft) box.scrollTo({ top: Math.max(0, top), left: Math.max(0, left), behavior: smooth ? 'smooth' : 'auto' })
    }, 60)
    return () => window.clearTimeout(id)
  }, [shown, index])

  const pick = (id: string) => {
    const o = ofBlock(id)
    if (!o) return
    if ('cls' in o) {
      setCls(o.cls)
      setObj(null)
    } else {
      setObj(o.obj)
      const born = now?.objects.find((x) => x.obj === o.obj)
      if (born && onSelect) onSelect(born.born)
    }
  }

  const tabs = (
    <div className="cd-modes" role="group" aria-label={t('eng.ui.code-design.modes')}>
      {modes.map((m) => (
        <button key={m} type="button" className="ev-btn" aria-pressed={mode === m} onClick={() => setMode(m)}>
          {t(`eng.ui.code-design.mode.${m}`)}
        </button>
      ))}
    </div>
  )

  const classList = (
    <div className="cd-panel" role="group" aria-label={t('eng.ui.code-design.classes')}>
      <p className="cd-panel-h">{t('eng.ui.code-design.classes')}</p>
      <ul className="cd-list">
        {shownDesign.classes.map((c) => (
          <li key={c.id}>
            <button type="button" className="cd-item" aria-pressed={c.id === cls} onClick={() => (setCls(c.id), setObj(null))}>
              <span className="cd-mono">{c.name}</span>
              <span className="cd-quiet">{t('eng.ui.code-design.class-short', { kind: c.kind, fields: c.fields.length, methods: c.methods.length })}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )

  const sidePanel =
    mode === 'running' && now ? (
      <div className="cd-panel" role="group" aria-label={t('eng.ui.code-design.objects')}>
        <p className="cd-panel-h">{t('eng.ui.code-design.objects')}</p>
        {now.objects.length ? (
          <ul className="cd-list">
            {now.objects.map((o) => (
              <li key={o.obj}>
                <button type="button" className="cd-item" aria-pressed={o.obj === obj} onClick={() => pick(objectBlock(o.obj))}>
                  <span className="cd-mono">{objectName(now, o.obj)}</span>
                  <span className="cd-quiet cd-mono">{Object.entries(o.fields).map(([k, v]) => `${k} = ${shownValue(v)}`).join(' · ') || t('eng.ui.code-design.none')}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="cd-quiet">{t('eng.ui.code-design.no-objects')}</p>
        )}
      </div>
    ) : mode === 'change' && fp ? (
      <div className="cd-panel" role="status">
        <p className="cd-panel-h">{t('eng.ui.code-design.mode.change')}</p>
        <div className="cd-modes" role="group" aria-label={t('eng.ui.code-design.mode.change')}>
          {(['before', 'after'] as const).map((s) => (
            <button key={s} type="button" className="ev-btn" aria-pressed={side === s} onClick={() => setSide(s)}>
              {t(`eng.ui.code-design.${s}`)}
            </button>
          ))}
        </div>
        <p>{t('eng.ui.code-design.change.title', { classes: fp.classes.length, methods: fp.methods.length, lines: fp.lines })}</p>
        <p>{t('eng.ui.code-design.change.opened', { n: fp.existing.classes.length })}</p>
        <ul className="cd-rows cd-mono">
          {fp.methods.map((m) => <li key={m}>{m}</li>)}
        </ul>
      </div>
    ) : (
      <div className="cd-panel" role="group" aria-label={t('eng.ui.code-design.checks')}>
        <p className="cd-panel-h">{t('eng.ui.code-design.checks')}</p>
        {findings.length ? (
          <ul className="cd-list">
            {findings.map((f, i) => <FindingItem key={i} t={t} f={f} on={finding === i} onPick={() => setFinding(finding === i ? null : i)} />)}
          </ul>
        ) : (
          <p className="cd-quiet">{t('eng.ui.code-design.no-checks')}</p>
        )}
      </div>
    )

  const bar = live && driven === undefined && (
    <div className="ev-bar" role="group" aria-label={t('eng.ui.step-of', { step: at + 1, total })}>
      <button type="button" className="ev-btn" onClick={() => setOwn(at - 1)} disabled={at <= 0} aria-label={t('eng.ui.previous-step')} title={t('eng.ui.previous-step')}>
        <ChevronLeft aria-hidden="true" />
      </button>
      <span className="ev-count">{t('eng.ui.step-of', { step: at + 1, total })}</span>
      <button type="button" className="ev-btn" data-primary="true" onClick={() => setOwn(at + 1)} disabled={at >= total - 1}>
        {t('eng.ui.next-step')}
        <ChevronRight aria-hidden="true" />
      </button>
    </div>
  )

  const phone = layout === 'phone'
  const picture = (
    <div className="ev-stage cd-stage">
      <div className="cd-scroll" ref={scrollRef} tabIndex={0} role="group" aria-label={t('eng.ui.code-design.picture')}>
        <MotionStage frames={shown.frames} index={index} minWidth={phone ? PHONE_MIN : undefined} label={`${t('eng.ui.view.design')}: ${shown.titles[index] ?? ''}`} selected={ring} onPick={pick} />
      </div>
      {bar}
      <p className="ev-title cd-title" aria-live="polite">{shown.titles[index]}</p>
    </div>
  )

  const said = (
    <div className="cd-panel" role="group" aria-label={t('eng.ui.code-design.in-words')}>
      <p className="cd-panel-h">{t('eng.ui.code-design.in-words')}</p>
      {mode === 'running' ? (
        lines.length ? (
          <ol className="cd-rows">
            {lines.map((l, i) => (
              <li key={`${l.seq}-${i}`} aria-current={selected === l.seq ? 'true' : undefined}>
                {onSelect ? <button type="button" className="cd-line" onClick={() => onSelect(l.seq)}>{l.text}</button> : l.text}
              </li>
            ))}
          </ol>
        ) : (
          <p className="cd-quiet">{t('eng.ui.code-design.quiet-step')}</p>
        )
      ) : (
        <ul className="cd-rows">{words.map((w, i) => <li key={i}>{w}</li>)}</ul>
      )}
    </div>
  )

  if (layout === 'phone')
    return (
      <div className="cd" data-layout="phone" role="region" aria-label={label}>
        {tabs}
        {sidePanel}
        {picture}
        {classList}
        <ClassCard t={t} c={chosen} design={shownDesign} />
        {said}
      </div>
    )
  return (
    <div className="cd" data-layout="wide" role="region" aria-label={label}>
      {tabs}
      <div className="cd-main">
        {picture}
        <div className="cd-side">
          {sidePanel}
          <ClassCard t={t} c={chosen} design={shownDesign} />
        </div>
      </div>
      <div className="cd-foot">
        {classList}
        {said}
      </div>
    </div>
  )
}
