/*
  The Browser window view (C5; VISUALS.md §7.1): the learner's browser as a
  real window: the address bar, the page inside it (or the browser's own
  question before it resends a form), and under it the history, the cookie
  jar, the cache and the page's own requests. Every item that the current
  step changed is lit once; tapping an item selects the event behind it.
  States always have a word and an icon as well as a colour.
*/
import { useMemo, type ReactNode } from '../../adapters/react.ts'
import { Ban, Check, Clock3, Cookie, Database, History, Link2, Lock, Send, TriangleAlert } from '../../adapters/icons.ts'
import type { ViewProps } from '../run.ts'
import { translator } from '../../i18n/index.ts'
import { statusText } from '../http.ts'
import { outcomeOf } from '../grammar.ts'
import { browserState } from './state.ts'

const TONE = { success: 'success', error: 'error', neutral: undefined, warning: 'warning' } as const

export function BrowserWindow({ events, steps, step, selected, onSelect, lang }: ViewProps) {
  const t = useMemo(() => translator(lang), [lang])
  const st = useMemo(() => browserState(events, steps, step), [events, steps, step])
  const item = (seq: number, now: boolean, children: ReactNode, current?: boolean) => (
    <li key={seq}>
      <button type="button" className="ev-item w-full text-start" data-now={now || undefined} aria-current={current || undefined} aria-pressed={selected === seq} onClick={() => onSelect(seq)}>
        {children}
      </button>
    </li>
  )
  const page = st.page
  return (
    <div className="grid min-w-0 gap-2">
      <div className="ev-win" role="group" aria-label={t('eng.ui.view.browser')}>
        <div className="ev-win-bar">
          <Lock className="size-3.5 flex-none" aria-hidden="true" />
          <span className="ev-sr">{t('eng.ui.browser.address')}: </span>
          <span className="ev-win-url">{st.url || '—'}</span>
        </div>
        <div className="ev-win-page">
          {st.dialog ? (
            <div className="ev-dialog" role="alertdialog" aria-label={t('eng.ui.browser.confirm-title')} data-now={st.dialog.now || undefined}>
              <p>
                <TriangleAlert className="size-4 text-state-warning" aria-hidden="true" />
                {t('eng.ui.browser.confirm-title')}
              </p>
              <p className="text-[14px] leading-relaxed text-text-secondary">{t('eng.ui.browser.confirm-text', { method: st.dialog.method })}</p>
              <p className="flex gap-2">
                <span className="ev-chip" data-tone="warning">{t('eng.ui.browser.resend')}</span>
                <span className="ev-chip">{t('eng.ui.browser.cancel')}</span>
              </p>
            </div>
          ) : st.loading ? (
            <p className="ev-loading" aria-live="polite">
              <i aria-hidden="true" />
              {t('eng.ui.browser.loading')}
            </p>
          ) : st.error ? (
            <p className="ev-chip" data-tone="error">
              <Ban aria-hidden="true" />
              {t('eng.ui.browser.error', { error: st.error.error })}
            </p>
          ) : page ? (
            <>
              <p className="ev-win-title">{page.title || t('eng.ui.browser.untitled')}</p>
              <span className="ev-chip" data-tone={TONE[outcomeOf(page.status)]}>
                {outcomeOf(page.status) === 'error' ? <TriangleAlert aria-hidden="true" /> : <Check aria-hidden="true" />}
                {statusText(page.status)}
              </span>
              {page.links.length > 0 && (
                <p className="flex flex-wrap gap-2">
                  {page.links.map((l) => (
                    <span key={l.href} className="ev-chip">
                      <Link2 aria-hidden="true" />
                      {l.text || l.href}
                    </span>
                  ))}
                </p>
              )}
              {page.forms.map((f, i) => (
                <span key={i} className="ev-chip">
                  <Send aria-hidden="true" />
                  {t('eng.ui.browser.form', { method: f.method, action: f.action || '/' })}
                </span>
              ))}
            </>
          ) : (
            <p className="ev-empty">{t('eng.ui.browser.blank')}</p>
          )}
        </div>
      </div>
      <div className="ev-panels">
        <div className="ev-panel" role="group" aria-label={t('eng.ui.browser.history')}>
          <p className="ev-panel-title flex items-center gap-1.5">
            <History className="size-3.5" aria-hidden="true" />
            {t('eng.ui.browser.history')}
          </p>
          {st.history.length ? (
            <ol className="grid gap-1">
              {st.history.map((h, i) => (
                <li key={i} className="ev-item" aria-current={i === st.index || undefined} data-now={(i === st.index && st.historyChanged?.now) || undefined}>
                  <b>
                    {h.method} {h.url.replace(/^https?:\/\//, '')}
                  </b>
                  {i === st.index && <small>{t('eng.ui.browser.current')}</small>}
                </li>
              ))}
            </ol>
          ) : (
            <p className="ev-empty">{t('eng.ui.browser.history-empty')}</p>
          )}
        </div>
        <div className="ev-panel" role="group" aria-label={t('eng.ui.browser.cookies')}>
          <p className="ev-panel-title flex items-center gap-1.5">
            <Cookie className="size-3.5" aria-hidden="true" />
            {t('eng.ui.browser.cookies')}
          </p>
          {st.cookies.length || st.refused.length ? (
            <ul>
              {st.cookies.map((c) =>
                item(
                  c.seq,
                  c.now,
                  <>
                    <b>
                      {c.name}={c.value}
                    </b>
                    <small>{t('eng.ui.browser.cookie-flags', { domain: c.domain, path: c.path, flags: [c.httpOnly && 'HttpOnly', c.secure && 'Secure', c.sameSite && `SameSite=${c.sameSite}`].filter(Boolean).join(', ') || '—' })}</small>
                  </>,
                ),
              )}
              {st.refused.map((r) =>
                item(
                  r.seq,
                  r.now,
                  <span className="ev-chip" data-tone="error">
                    <Ban aria-hidden="true" />
                    {t('eng.ui.browser.refused', { name: r.name })}
                  </span>,
                ),
              )}
            </ul>
          ) : (
            <p className="ev-empty">{t('eng.ui.browser.cookies-empty')}</p>
          )}
        </div>
        <div className="ev-panel" role="group" aria-label={t('eng.ui.browser.cache')}>
          <p className="ev-panel-title flex items-center gap-1.5">
            <Database className="size-3.5" aria-hidden="true" />
            {t('eng.ui.browser.cache')}
          </p>
          {st.cache.length ? (
            <ul>
              {st.cache.map((c) =>
                item(
                  c.seq,
                  c.now,
                  <>
                    <b>{c.url.replace(/^https?:\/\//, '')}</b>
                    <small>
                      {c.stored ? t('eng.ui.browser.cache-stored') : t('eng.ui.browser.cache-not-stored')} · {t('eng.ui.browser.cache-last', { last: c.last })}
                    </small>
                  </>,
                ),
              )}
            </ul>
          ) : (
            <p className="ev-empty">{t('eng.ui.browser.cache-empty')}</p>
          )}
        </div>
        <div className="ev-panel" role="group" aria-label={t('eng.ui.browser.requests')}>
          <p className="ev-panel-title flex items-center gap-1.5">
            <Send className="size-3.5" aria-hidden="true" />
            {t('eng.ui.browser.requests')}
          </p>
          {st.fetches.length ? (
            <ul>
              {st.fetches.map((f) =>
                item(
                  f.seq,
                  f.now,
                  <>
                    <b>
                      {f.method} {f.url.replace(/^https?:\/\//, '')}
                    </b>
                    {f.lost ? (
                      <span className="ev-chip" data-tone="error">
                        <Ban aria-hidden="true" />
                        {t('eng.ui.browser.request-lost')}
                      </span>
                    ) : f.blocked ? (
                      <span className="ev-chip" data-tone="error">
                        <Ban aria-hidden="true" />
                        {t('eng.ui.blocked', { reason: 'CORS' })}
                      </span>
                    ) : f.ok === null ? (
                      <span className="ev-chip">
                        <Clock3 aria-hidden="true" />
                        {t('eng.ui.browser.request-pending')}
                      </span>
                    ) : (
                      <span className="ev-chip" data-tone={f.ok ? 'success' : 'error'}>
                        {t('eng.ui.browser.request-done', { status: String(f.status) })}
                      </span>
                    )}
                  </>,
                ),
              )}
            </ul>
          ) : (
            <p className="ev-empty">{t('eng.ui.browser.requests-empty')}</p>
          )}
        </div>
      </div>
    </div>
  )
}
