/*
  The step bar (UX.md §1): first, back, "Step n of N", next and last, the
  step's title, speed (0.5×, 1×, 2×), "Replay this step", and full screen
  (showcase, VISUALS.md §7.6). Next is the stage's one primary button. Every
  control is at least 44 px and has a name that contains its visible text.
*/
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Code2, Maximize2, Minimize2, RotateCcw } from '../adapters/icons.ts'
import type { Translator } from '../i18n/t.ts'

export const SPEEDS = [0.5, 1, 2] as const
export type Speed = (typeof SPEEDS)[number]

export interface StepBarProps {
  t: Translator
  step: number
  total: number
  title: string
  speed: Speed
  showcase: boolean
  /** Show the "Show the code" button (phones, where the Code pane is a sheet). */
  codeButton: boolean
  codeOpen: boolean
  onStep(step: number): void
  onSpeed(speed: Speed): void
  onReplay(): void
  onShowcase(on: boolean): void
  onCode(open: boolean): void
  /** Next as an ordinary button, where the screen's primary action is elsewhere (the Design Studio's Run). */
  quietNext?: boolean
}

/** One number formatter per language: making one is costly, and the bar draws on every step (RISKS.md R54). */
const FORMATS = new Map<string, Intl.NumberFormat>()

/** "0.5×", "1×", "2×" in the learner's number format. */
function speedText(lang: string, s: number): string {
  const locale = lang === 'pseudo' ? 'en' : lang
  let f = FORMATS.get(locale)
  if (!f) FORMATS.set(locale, (f = new Intl.NumberFormat(locale)))
  return `${f.format(s)}×`
}

export function StepBar({ t, step, total, title, speed, showcase, codeButton, codeOpen, onStep, onSpeed, onReplay, onShowcase, onCode, quietNext }: StepBarProps) {
  const empty = total === 0
  const first = step <= 0
  const last = step >= total - 1
  return (
    <div className="ev-bar" role="group" aria-label={t('eng.ui.step-of', { step: empty ? 0 : step + 1, total })}>
      <button type="button" className="ev-btn" onClick={() => onStep(0)} disabled={empty || first} aria-label={t('eng.ui.stage.first')} title={t('eng.ui.stage.first')}>
        <ChevronsLeft aria-hidden="true" />
      </button>
      <button type="button" className="ev-btn" onClick={() => onStep(step - 1)} disabled={empty || first} aria-label={t('eng.ui.previous-step')} title={t('eng.ui.previous-step')}>
        <ChevronLeft aria-hidden="true" />
      </button>
      <span className="ev-count">{t('eng.ui.step-of', { step: empty ? 0 : step + 1, total })}</span>
      <button type="button" className="ev-btn" data-primary={quietNext ? undefined : 'true'} onClick={() => onStep(step + 1)} disabled={empty || last}>
        {t('eng.ui.next-step')}
        <ChevronRight aria-hidden="true" />
      </button>
      <button type="button" className="ev-btn" onClick={() => onStep(total - 1)} disabled={empty || last} aria-label={t('eng.ui.stage.last')} title={t('eng.ui.stage.last')}>
        <ChevronsRight aria-hidden="true" />
      </button>
      <span className="ev-title">{title}</span>
      <span className="ev-more">
        <span className="ev-seg" role="group" aria-label={t('eng.ui.stage.speed')}>
          {SPEEDS.map((s) => (
            <button key={s} type="button" aria-pressed={speed === s} onClick={() => onSpeed(s)}>
              {speedText(t.lang, s)}
            </button>
          ))}
        </span>
        <button type="button" className="ev-btn" onClick={onReplay} disabled={empty || first} aria-label={t('eng.ui.stage.replay')} title={t('eng.ui.stage.replay')}>
          <RotateCcw aria-hidden="true" />
        </button>
        {codeButton && (
          <button type="button" className="ev-btn" aria-expanded={codeOpen} onClick={() => onCode(!codeOpen)}>
            <Code2 aria-hidden="true" />
            {codeOpen ? t('eng.ui.stage.code-close') : t('eng.ui.stage.code-open')}
          </button>
        )}
        <button
          type="button"
          className="ev-btn"
          aria-pressed={showcase}
          onClick={() => onShowcase(!showcase)}
          aria-label={showcase ? t('eng.ui.stage.showcase-exit') : t('eng.ui.stage.showcase')}
          title={showcase ? t('eng.ui.stage.showcase-exit') : t('eng.ui.stage.showcase')}
        >
          {showcase ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
        </button>
      </span>
    </div>
  )
}
