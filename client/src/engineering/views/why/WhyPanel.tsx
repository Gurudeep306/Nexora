/*
  The Why panel (UX.md §3, FEATURES.md B1): beside the stage on wide screens,
  a bottom sheet on phones (the stage decides). It lists the chain of causes
  of one event, newest first; each link has "Show", which moves the stage to
  that event or line, and a rule links to its published source.

  Every word is a message id; the code line is shown as code. The chain comes
  from chain.ts (the engine's own record), never from a model.
*/
import { useMemo } from '../../adapters/react.ts'
import { ArrowLeft, X } from '../../adapters/icons.ts'
import type { EngineEvent } from '../../contracts.ts'
import type { Translator } from '../../i18n/t.ts'
import { eventLine } from '../run.ts'
import { lineText, whyChain, type Rules, type WhyLink } from './chain.ts'
import rulesJson from '../../../../../content/engineering/rules.json'

const RULES = rulesJson as unknown as Rules

export interface WhyPanelProps {
  t: Translator
  events: readonly EngineEvent[]
  files: Readonly<Record<string, string>>
  /** the event being asked about */
  seq: number
  /** move the stage to an event; `code` also opens the Code view at its line */
  onShow(seq: number, code: boolean): void
  onClose(): void
  /** the panel's heading id, so a sheet or region can be named by it */
  headingId: string
  /** in a sheet the sheet draws its own title and close button */
  inSheet?: boolean
}

export function WhyPanel({ t, events, files, seq, onShow, onClose, headingId, inSheet }: WhyPanelProps) {
  const chain = useMemo(() => whyChain(events, seq, RULES), [events, seq])
  const asked = events[seq]
  if (!asked) return <p className="ev-empty">{t('eng.ui.why.hint')}</p>
  return (
    <div className="ev-why-body">
      {!inSheet && (
        <div className="ev-why-head">
          <p id={headingId} className="ev-why-title">
            {t('eng.ui.why.ask')}
          </p>
          <button type="button" className="ev-btn" onClick={onClose} aria-label={t('eng.ui.why.close')} title={t('eng.ui.why.close')}>
            <X aria-hidden="true" />
          </button>
        </div>
      )}
      <p className="ev-why-asked">{eventLine(t, asked)}</p>
      <ol className="ev-why-chain">
        {chain.map((l, i) => (
          <li key={i} data-kind={l.kind}>
            <ArrowLeft className="ev-why-arrow" aria-hidden="true" />
            <span className="ev-sr">{t('eng.ui.why.because')} </span>
            <Link t={t} link={l} events={events} files={files} onShow={onShow} />
          </li>
        ))}
      </ol>
      <p className="ev-why-note">{t('eng.ui.why.from-record')}</p>
    </div>
  )
}

function Link({ t, link, events, files, onShow }: { t: Translator; link: WhyLink; events: readonly EngineEvent[]; files: Readonly<Record<string, string>>; onShow(seq: number, code: boolean): void }) {
  switch (link.kind) {
    case 'event':
      return (
        <span className="ev-why-link">
          <span className="ev-why-text">{eventLine(t, events[link.seq])}</span>
          <span className="ev-why-meta">{t('eng.ui.why.event', { n: link.seq })}</span>
          <ShowButton t={t} onClick={() => onShow(link.seq, false)} />
        </span>
      )
    case 'line': {
      const code = lineText(files, link.ref)
      return (
        <span className="ev-why-link">
          <span className="ev-why-text">{t('eng.ui.why.line', { file: link.ref.file, line: link.ref.line })}</span>
          {code && <code className="ev-why-code">{code}</code>}
          <ShowButton t={t} code onClick={() => onShow(link.seq, true)} />
        </span>
      )
    }
    case 'rule':
      return (
        <span className="ev-why-link">
          <span className="ev-why-text">{t(`eng.rule.${link.rule}`)}</span>
          {link.source && (
            <a className="ev-why-source" href={link.source.url} target="_blank" rel="noopener noreferrer">
              {t('eng.ui.why.source', { title: link.source.title })}
            </a>
          )}
        </span>
      )
    case 'action':
      return (
        <span className="ev-why-link">
          <span className="ev-why-text">{t('eng.ui.why.action', { n: link.action })}</span>
          {events[link.seq] && <span className="ev-why-meta">{eventLine(t, events[link.seq])}</span>}
          <ShowButton t={t} onClick={() => onShow(link.seq, false)} />
        </span>
      )
  }
}

function ShowButton({ t, onClick, code }: { t: Translator; onClick(): void; code?: boolean }) {
  return (
    <button type="button" className="ev-btn ev-why-show" onClick={onClick}>
      {code ? t('eng.ui.why.show-code') : t('eng.ui.why.show')}
    </button>
  )
}
