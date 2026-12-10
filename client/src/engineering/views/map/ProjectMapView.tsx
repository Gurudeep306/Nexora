/*
  The Project map (UX.md §4, ENGINES.md §8): files as solid boxes grouped
  into layer bands, imports as quiet lines, the live path in the accent
  colour moving file to file (Nexora Motion's `filemap`, ./map.ts). Selecting
  a file opens its card (job, offers, used by); "What breaks if I change
  this?" lights everything that depends on it. On phones the map becomes a
  list of layers, each opening to its files. The live path is always also a
  numbered list of hops (the accessible version, UX.md §5).
*/
import { useMemo, useState } from '../../adapters/react.ts'
import { ChevronLeft, ChevronRight, CircleAlert } from '../../adapters/icons.ts'
import { MotionStage } from '@/motion/MotionStage'
import { translator } from '../../i18n/index.ts'
import type { Translator } from '../../i18n/t.ts'
import type { ProjectMap } from '../../engines/map/core/map.ts'
import type { Hop } from '../../engines/map/core/types.ts'
import { LAYERS } from '../../engines/map/core/types.ts'
import { fileBlock, flowFrames, hopTitle, impactFrame, pathOfBlock } from './map.ts'
import '../views.css'
import './map.css'

export interface ProjectMapViewProps {
  map: ProjectMap
  hops: readonly Hop[]
  lang: string
  /** the name of this map on the page (each stage has its own) */
  label: string
  layout?: 'wide' | 'phone'
  initialStep?: number
  initialFile?: string
  initialImpact?: boolean
}

/** A value as one short line (a hop's result). */
function shortValue(v: unknown): string {
  let s: string
  try {
    s = v === undefined ? 'undefined' : typeof v === 'string' ? JSON.stringify(v) : (JSON.stringify(v) ?? String(v))
  } catch {
    s = String(v)
  }
  return s.length > 60 ? `${s.slice(0, 57)}…` : s
}

function FileCard({ t, map, file, impact, onFile, onImpact }: { t: Translator; map: ProjectMap; file: string | null; impact: boolean; onFile(path: string): void; onImpact(on: boolean): void }) {
  const card = file ? map.card(file) : null
  if (!card) return <div className="pm-card" role="group" aria-label={t('eng.ui.map.card')}><p className="pm-quiet">{t('eng.ui.map.choose')}</p></div>
  const risk = impact ? map.impact(card.file.path) : null
  const fileButton = (p: string, extra?: string) => (
    <li key={p}>
      <button type="button" className="pm-file" onClick={() => onFile(p)}>
        <span className="pm-mono">{p}</span>
        {extra && <span className="pm-quiet">{extra}</span>}
      </button>
    </li>
  )
  return (
    // a group, not a landmark or a heading: several maps can share a page (a lesson, the gallery)
    <div className="pm-card" role="group" aria-label={t('eng.ui.map.card')}>
      <p className="pm-mono pm-path">{card.file.path}</p>
      <dl className="pm-facts">
        <dt>{t('eng.ui.map.card.job')}</dt>
        <dd>{t(`eng.ui.map.job.${card.file.layer}`)}</dd>
        <dt>{t('eng.ui.map.card.offers')}</dt>
        <dd>
          {card.offers.length ? (
            <ul className="pm-chips">
              {card.offers.map((o) => (
                <li key={o} className="pm-mono">
                  {o}
                </li>
              ))}
            </ul>
          ) : (
            <span className="pm-quiet">{t('eng.ui.map.card.nothing')}</span>
          )}
        </dd>
        <dt>{t('eng.ui.map.card.used-by')}</dt>
        <dd>{card.usedBy.length ? <ul className="pm-list">{card.usedBy.map((p) => fileButton(p))}</ul> : <span className="pm-quiet">{t('eng.ui.map.card.nothing')}</span>}</dd>
      </dl>
      {card.file.partial && (
        <p className="pm-partial">
          <CircleAlert aria-hidden="true" />
          {t('eng.ui.map.card.partial')}
        </p>
      )}
      <button type="button" className="ev-btn pm-impact" aria-pressed={impact} onClick={() => onImpact(!impact)}>
        {impact ? t('eng.ui.map.back-to-path') : t('eng.ui.map.impact')}
      </button>
      {risk && (
        <div className="pm-risk" role="status">
          <p>{t('eng.ui.map.impact-title', { file: risk.file, n: risk.direct.length + risk.indirect.length })}</p>
          {risk.direct.length + risk.indirect.length > 0 && (
            <ul className="pm-list">
              {risk.direct.map((p) => fileButton(p, t('eng.ui.map.impact-direct')))}
              {risk.indirect.map((x) => fileButton(x.file, t('eng.ui.map.impact-through', { via: x.via })))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

function HopList({ t, hops, step, onStep }: { t: Translator; hops: readonly Hop[]; step: number | null; onStep: ((s: number) => void) | null }) {
  return (
    <div className="pm-hops" role="group" aria-label={t('eng.ui.map.hops')}>
      <p className="pm-hops-h">{t('eng.ui.map.hops')}</p>
      {hops.length ? (
        <ol>
          {hops.map((h, i) => {
            const body = (
              <>
                <span className="pm-hop-title">{hopTitle(h, t)}</span>
                <span className="pm-quiet">
                  {h.from ? t('eng.ui.map.hop-from', { fn: h.from.fn || t('eng.ui.map.unnamed'), file: h.from.file }) : t('eng.ui.map.hop-host')}
                  {h.result !== undefined && ` · ${t('eng.ui.map.hop-gives', { value: shortValue(h.result) })}`}
                  {h.found === 'running' && ` · ${t('eng.ui.map.hop-running')}`}
                </span>
              </>
            )
            return (
              <li key={h.n} aria-current={step === i + 1 ? 'step' : undefined}>
                {onStep ? (
                  <button type="button" className="pm-hop" onClick={() => onStep(i + 1)}>
                    {body}
                  </button>
                ) : (
                  <div className="pm-hop">{body}</div>
                )}
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="pm-quiet">{t('eng.ui.map.hops-none')}</p>
      )}
    </div>
  )
}

export function ProjectMapView({ map, hops, lang, label, layout = 'wide', initialStep = 0, initialFile, initialImpact = false }: ProjectMapViewProps) {
  const t = useMemo(() => translator(lang), [lang])
  const [step, setStep] = useState(initialStep)
  const [file, setFile] = useState<string | null>(initialFile ?? null)
  const [impact, setImpact] = useState(initialImpact && !!initialFile)
  const flow = useMemo(() => flowFrames(map, hops, t), [map, hops, t])
  const risk = useMemo(() => (impact && file ? impactFrame(map, map.impact(file), t) : null), [impact, file, map, t])
  const shown = risk ?? flow
  const at = risk ? 0 : Math.max(0, Math.min(flow.frames.length - 1, step))
  const choose = (p: string) => setFile(p)
  const card = <FileCard t={t} map={map} file={file} impact={impact} onFile={choose} onImpact={setImpact} />

  if (layout === 'phone')
    return (
      <div className="pm" data-layout="phone" role="region" aria-label={label}>
        <div className="pm-layers" role="group" aria-label={t('eng.ui.map.layers')}>
          {LAYERS.map((layer) => {
            const files = map.files.filter((f) => f.layer === layer)
            if (!files.length) return null
            const risky = risk ? new Set([...map.impact(file!).direct, ...map.impact(file!).indirect.map((x) => x.file)]) : null
            return (
              <details key={layer} className="pm-layer" open={files.some((f) => f.path === file) || undefined}>
                <summary>
                  <span>{t(`eng.ui.map.layer.${layer}`)}</span>
                  <span className="pm-quiet">{t('eng.ui.map.files', { n: files.length })}</span>
                </summary>
                <ul className="pm-list">
                  {files.map((f) => (
                    <li key={f.path}>
                      <button type="button" className="pm-file" aria-pressed={f.path === file} data-risk={risky?.has(f.path) || undefined} onClick={() => choose(f.path)}>
                        <span className="pm-mono">{f.path}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            )
          })}
        </div>
        {card}
        <HopList t={t} hops={hops} step={null} onStep={null} />
      </div>
    )

  const total = shown.frames.length
  return (
    <div className="pm" data-layout="wide" role="region" aria-label={label}>
      <div className="pm-main">
        <div className="ev-stage pm-stage">
          <MotionStage
            frames={shown.frames}
            index={at}
            label={`${t('eng.ui.view.map')}: ${shown.titles[at] ?? ''}`}
            selected={file ? fileBlock(file) : null}
            onPick={(id) => {
              const p = pathOfBlock(id)
              if (p) choose(p)
            }}
          />
          {!risk && (
            <div className="ev-bar" role="group" aria-label={t('eng.ui.step-of', { step: at + 1, total })}>
              <button type="button" className="ev-btn" onClick={() => setStep(at - 1)} disabled={at <= 0} aria-label={t('eng.ui.previous-step')} title={t('eng.ui.previous-step')}>
                <ChevronLeft aria-hidden="true" />
              </button>
              <span className="ev-count">{t('eng.ui.step-of', { step: at + 1, total })}</span>
              <button type="button" className="ev-btn" data-primary="true" onClick={() => setStep(at + 1)} disabled={at >= total - 1}>
                {t('eng.ui.next-step')}
                <ChevronRight aria-hidden="true" />
              </button>
              <span className="ev-title" aria-live="polite">
                {shown.titles[at]}
              </span>
            </div>
          )}
        </div>
        {card}
      </div>
      <HopList t={t} hops={hops} step={risk ? null : at} onStep={(s) => (setImpact(false), setStep(s))} />
    </div>
  )
}
