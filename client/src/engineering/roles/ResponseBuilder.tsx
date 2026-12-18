/*
  Be the server: the panel where the learner builds the answer to the waiting
  request (status, headers, body), from a preset or from scratch, and sends
  it. Built from the site's shadcn/ui parts (Button, Input, Textarea on Base
  UI, components/sc); the model is server.ts.

  The panel shows what the request carries (path, cookies, form fields) so
  the learner answers this request, not a generic one. Hints say what a real
  server would usually add, and never stop the answer: the browser then
  reacts to exactly what was sent.
*/
import { useId, useMemo, useState } from '../adapters/react.ts'
import { CircleAlert, Plus, Send, Trash2 } from '../adapters/icons.ts'
import { Button } from '@/components/sc/button'
import { Input } from '@/components/sc/input'
import { Textarea } from '@/components/sc/textarea'
import type { Translator } from '../i18n/t.ts'
import type { Asking, BrowserAction } from '../engines/browser/core/browser.ts'
import { hints, preset, PRESETS, readRequest, respondAction, STATUS_CHOICES, type Preset, type ResponseDraft } from './server.ts'
import './roles.css'

export function ResponseBuilder({ t, asking, onSend }: { t: Translator; asking: Asking; onSend: (a: BrowserAction) => void }) {
  const id = useId()
  const req = useMemo(() => readRequest(asking), [asking])
  const [draft, setDraft] = useState<ResponseDraft>(() => preset('page'))
  const [chosen, setChosen] = useState<Preset | null>('page')
  const notes = hints(draft, asking)
  const set = (d: Partial<ResponseDraft>) => {
    setDraft((x) => ({ ...x, ...d }))
    setChosen(null)
  }
  const setHeader = (i: number, k: 0 | 1, v: string) => set({ headers: draft.headers.map((h, j) => (j === i ? ((k === 0 ? [v, h[1]] : [h[0], v]) as [string, string]) : h)) })

  return (
    <div className="rl-panel" role="group" aria-labelledby={`${id}-h`}>
      <p id={`${id}-h`} className="rl-h">
        {t('eng.ui.role.server.waiting')}
      </p>
      <div className="rl-req">
        <p className="rl-line">
          <code className="rl-method">{req.method}</code> <code className="rl-path">{req.path}</code>
        </p>
        <dl className="rl-facts">
          <dt>{t('eng.ui.role.server.cookies')}</dt>
          <dd>{req.cookies.length ? req.cookies.map(([n, v]) => <code key={n} className="rl-chip">{`${n}=${v}`}</code>) : t('eng.ui.role.server.none')}</dd>
          {req.fields.length > 0 && (
            <>
              <dt>{t('eng.ui.role.server.fields')}</dt>
              <dd>
                {req.fields.map(([n, v], i) => (
                  <code key={`${n}-${i}`} className="rl-chip">{`${n}=${v}`}</code>
                ))}
              </dd>
            </>
          )}
        </dl>
        <details className="rl-fold">
          <summary>{t('eng.ui.role.server.all-headers', { n: req.headers.length })}</summary>
          <ul className="rl-headers-read">
            {req.headers.map(([n, v], i) => (
              <li key={`${n}-${i}`}>
                <code>{`${n}: ${v}`}</code>
              </li>
            ))}
          </ul>
        </details>
      </div>

      <div className="rl-presets" role="group" aria-label={t('eng.ui.role.server.start-from')}>
        {PRESETS.map((p) => (
          <Button
            key={p}
            variant="secondary"
            className="el-touch"
            aria-pressed={chosen === p}
            onClick={() => {
              setDraft(preset(p))
              setChosen(p)
            }}
          >
            {t(`eng.ui.role.preset.${p}`)}
          </Button>
        ))}
      </div>

      <div className="rl-form">
        <label className="rl-field" htmlFor={`${id}-status`}>
          <span>{t('eng.ui.role.server.status')}</span>
          <Input
            id={`${id}-status`}
            className="rl-status el-touch"
            type="number"
            inputMode="numeric"
            min={100}
            max={599}
            list={`${id}-codes`}
            value={Number.isFinite(draft.status) ? String(draft.status) : ''}
            onChange={(e) => set({ status: e.currentTarget.value === '' ? Number.NaN : Number(e.currentTarget.value) })}
          />
          <datalist id={`${id}-codes`}>
            {STATUS_CHOICES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>

        <fieldset className="rl-field">
          <legend>{t('eng.ui.role.server.headers')}</legend>
          <ul className="rl-headers">
            {draft.headers.map(([n, v], i) => (
              <li key={i} className="rl-header">
                <Input className="el-touch" aria-label={t('eng.ui.role.server.header-name', { n: i + 1 })} value={n} onChange={(e) => setHeader(i, 0, e.currentTarget.value)} spellCheck={false} />
                <Input className="el-touch" aria-label={t('eng.ui.role.server.header-value', { n: i + 1 })} value={v} onChange={(e) => setHeader(i, 1, e.currentTarget.value)} spellCheck={false} />
                <Button variant="ghost" size="icon" className="el-touch" aria-label={t('eng.ui.role.server.remove', { n: i + 1 })} onClick={() => set({ headers: draft.headers.filter((_, j) => j !== i) })}>
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
          <Button variant="ghost" className="el-touch rl-add" onClick={() => set({ headers: [...draft.headers, ['', '']] })}>
            <Plus className="size-4" aria-hidden="true" />
            {t('eng.ui.role.server.add-header')}
          </Button>
        </fieldset>

        <label className="rl-field" htmlFor={`${id}-body`}>
          <span>{t('eng.ui.role.server.body')}</span>
          <Textarea id={`${id}-body`} className="rl-body" value={draft.body} onChange={(e) => set({ body: e.currentTarget.value })} spellCheck={false} />
        </label>
      </div>

      {notes.length > 0 && (
        <ul className="rl-hints" aria-label={t('eng.ui.role.server.hints')}>
          {notes.map((n) => (
            <li key={n}>
              <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
              <span>{t(n)}</span>
            </li>
          ))}
        </ul>
      )}

      <Button className="el-touch rl-send" onClick={() => onSend(respondAction(draft))}>
        <Send className="size-4" aria-hidden="true" />
        {t('eng.ui.role.server.send', { status: Number.isFinite(draft.status) ? draft.status : '?' })}
      </Button>
    </div>
  )
}
