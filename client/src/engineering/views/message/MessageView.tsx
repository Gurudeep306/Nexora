/*
  The message view (docs/engineering/modules/02.md; VISUALS.md §7): one HTTP
  exchange written out as HTTP/1.1 puts it on the wire (RFC 9112 §2–4). Each
  message is shown in its four labelled parts: the start line (its three
  words named under it), the field lines, the empty line that ends them, and
  the content with its length in bytes. Above, one button per exchange of
  the run so far picks which one is shown (it selects the request's event, so
  the Why panel and the other views follow). A lost answer and one still on
  its way say so in words. State comes from message.ts; nothing is drawn here
  that the engines did not record.
*/
import { useMemo, type ReactNode } from '../../adapters/react.ts'
import { Ban, Clock3, CornerDownLeft } from '../../adapters/icons.ts'
import type { ViewProps } from '../run.ts'
import { translator } from '../../i18n/index.ts'
import type { Translator } from '../../i18n/t.ts'
import { outcomeOf } from '../grammar.ts'
import { pathOf } from '../http.ts'
import { messageState, type Message } from './message.ts'

function Part({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ev-msg-part">
      <p className="ev-msg-label">{label}</p>
      {children}
    </div>
  )
}

function MessageBox({ m, kind, t, onSelect, selected }: { m: Message; kind: 'request' | 'response'; t: Translator; onSelect(seq: number): void; selected?: number }) {
  const names = kind === 'request' ? ['method', 'target', 'version'] : ['version', 'status', 'reason']
  const tone = kind === 'response' ? outcomeOf(Number(m.parts[1])) : undefined
  return (
    <div role="group" className="ev-panel ev-msg" aria-label={t(`eng.ui.message.${kind}`)} data-now={m.now || undefined}>
      <button type="button" className="ev-msg-head" aria-pressed={selected === m.seq} onClick={() => onSelect(m.seq)}>
        <span className="ev-panel-title">{t(`eng.ui.message.${kind}`)}</span>
        <small>{t('eng.ui.message.select')}</small>
      </button>
      <Part label={t(kind === 'request' ? 'eng.ui.message.request-line' : 'eng.ui.message.status-line')}>
        <p className="ev-msg-start" data-tone={tone}>
          {m.parts.map((p, i) =>
            p ? (
              <span key={i} className="ev-msg-tok">
                <code>{p}</code>
                <small>{t(`eng.ui.message.${names[i]}`)}</small>
              </span>
            ) : null,
          )}
        </p>
      </Part>
      <Part label={t('eng.ui.message.fields', { n: m.fields.length })}>
        {m.fields.length ? (
          <ul className="ev-msg-fields">
            {m.fields.map(([n, v], i) => (
              <li key={i}>
                <code>
                  <b>{n}</b>: {v}
                </code>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ev-empty">{t('eng.ui.message.no-fields')}</p>
        )}
      </Part>
      <Part label={t('eng.ui.message.empty-line')}>
        <p className="ev-msg-blank">
          <CornerDownLeft className="size-3.5" aria-hidden="true" />
          {t('eng.ui.message.empty-line-says')}
        </p>
      </Part>
      <Part label={t('eng.ui.message.content', { n: m.bytes })}>
        {m.content ? (
          // A long page scrolls inside its own box; it is focusable so a keyboard can scroll it too.
          <pre className="ev-msg-content" tabIndex={0} aria-label={t('eng.ui.message.content', { n: m.bytes })}>
            {m.content}
          </pre>
        ) : (
          <p className="ev-empty">{t('eng.ui.message.no-content')}</p>
        )}
      </Part>
    </div>
  )
}

export function MessageView({ events, steps, step, selected, onSelect, lang }: ViewProps) {
  const t = useMemo(() => translator(lang), [lang])
  const st = useMemo(() => messageState(events, steps, step, selected), [events, steps, step, selected])
  const x = st.shown
  if (!x) return <p className="ev-empty">{t('eng.ui.message.none')}</p>
  return (
    <div className="grid min-w-0 gap-2" role="group" aria-label={t('eng.ui.view.message')}>
      {st.exchanges.length > 1 && (
        <div className="ev-msg-pick" role="group" aria-label={t('eng.ui.message.exchanges')}>
          {st.exchanges.map((e, i) => (
            <button key={e.seq} type="button" className="ev-msg-pill" aria-pressed={e === x} onClick={() => onSelect(e.seq)}>
              <span className="ev-sr">{t('eng.ui.message.exchange', { n: i + 1 })}: </span>
              {e.request.parts[0]} {pathOf(e.url) || e.request.parts[1]}
            </button>
          ))}
        </div>
      )}
      <div className="ev-panels">
        <MessageBox m={x.request} kind="request" t={t} onSelect={onSelect} selected={selected} />
        {x.response ? (
          <MessageBox m={x.response} kind="response" t={t} onSelect={onSelect} selected={selected} />
        ) : x.lost ? (
          <div role="group" className="ev-panel" aria-label={t('eng.ui.message.response')} data-now={x.lost.now || undefined}>
            <p className="ev-panel-title">{t('eng.ui.message.response')}</p>
            <span className="ev-chip" data-tone="error">
              <Ban aria-hidden="true" />
              {t('eng.ui.message.lost', { status: String(x.lost.status) })}
            </span>
          </div>
        ) : (
          <div role="group" className="ev-panel" aria-label={t('eng.ui.message.response')}>
            <p className="ev-panel-title">{t('eng.ui.message.response')}</p>
            <span className="ev-chip">
              <Clock3 aria-hidden="true" />
              {t('eng.ui.message.waiting')}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
