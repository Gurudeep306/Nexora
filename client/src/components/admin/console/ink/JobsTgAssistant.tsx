/*
  Admin → Jobs → Telegram: the assistant (src/jobs/tgagent.js; owner's ask,
  2026-12-21). The core of the Telegram page: one chat box where staff say
  what they want done with the channel, and a free AI model does it with the
  Telegram tools only. Every post or settings change waits as a card with
  Confirm and Cancel (unless staff turn that off). Its own API key and model
  live behind the Settings button, in a side sheet, so the page stays calm.
  Built from the site's kit (shadcn/ui on Base UI and prompt-kit, MIT):
  ChatContainer, PromptInput, Sheet, Button, Dropdown, Input, SwitchField.
*/
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUp, Check, ExternalLink, Search, Settings2, Sparkles, Trash2, X } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { ChatContainerContent, ChatContainerRoot, ChatContainerScrollAnchor } from '@/components/sc/chat-container'
import { Dropdown } from '@/components/sc/dropdown'
import { Input } from '@/components/sc/input'
import { PromptInput, PromptInputActions, PromptInputTextarea } from '@/components/sc/prompt-input'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { SwitchField } from '@/components/sc/switch'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { when } from './TelegramPost'

interface AgentSettings {
  provider: string
  model: string
  baseUrl: string
  keyLast4: string
  ready: boolean
  confirm: boolean
  limits: { requests: string | null; requestsLimit: string | null; tokens: string | null; tokensLimit: string | null; at: string } | null
  lastEval: { pass: number; total: number; percent: number; at: string } | null
  providers: { id: string; name: string; model: string; keyUrl: string; free: string }[]
  backups?: { provider: string; name: string; model: string; keyLast4: string; resting: string | null }[]
  using?: string | null
}
type Msg =
  | { id: string | number; at: string; role: 'user' | 'assistant'; by?: string; text: string }
  | { id: string | number; at: string; role: 'tool'; tool: string; args: Record<string, unknown> }
  | { id: string | number; at: string; role: 'action'; action: { id: string; state: 'waiting' | 'done' | 'cancelled' | 'failed'; title: string; items: string[]; text?: string; tool: string } }

const SUGGESTIONS = [
  "Send today's 5 best fresher jobs",
  'Post a round-up of remote internships',
  "Find Postman's job board and add it",
  'Fetch all jobs again now',
  'What went to the channel today?',
  'Only post fresher and junior jobs automatically',
]
const TOOL_LINE: Record<string, string> = {
  search_jobs: 'Searched the jobs',
  job_details: 'Read a job',
  channel_status: 'Checked the channel',
  send_jobs: 'Prepared posts',
  send_roundup: 'Prepared a round-up',
  send_message: 'Prepared a message',
  cancel_queued: 'Prepared a cancel',
  delete_post: 'Prepared a delete',
  set_automatic: 'Prepared a settings change',
  fetch_jobs: 'Started reading job boards',
  find_company: 'Looked for the job board',
  import_links: 'Prepared an import',
}
const STATE_LABEL = { waiting: 'Waiting for you', done: 'Done', cancelled: 'Cancelled', failed: "Didn't go through" } as const

/** Its own key, provider and model, and "ask before posting". */
function AssistantSettings({ open, onOpenChange, s, onSaved }: { open: boolean; onOpenChange: (v: boolean) => void; s: AgentSettings; onSaved: (s: AgentSettings) => void }) {
  const [key, setKey] = useState('')
  const [models, setModels] = useState<string[] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const p = s.providers.find((x) => x.id === s.provider) ?? s.providers[0]
  const save = async (k: string, body: object, done?: string) => {
    setBusy(k)
    setError(null)
    setNote(null)
    try {
      const r = await api.post<{ settings: AgentSettings }>('/api/jobs/admin/telegram/assistant', { action: 'save', ...body })
      onSaved(r.settings)
      if (done) setNote(done)
      return true
    } catch (e) {
      setError((e as Error).message || 'Could not save.')
      return false
    } finally {
      setBusy(null)
    }
  }
  const test = async () => {
    setBusy('test')
    setError(null)
    setNote(null)
    try {
      const r = await api.post<{ models: string[] }>('/api/jobs/admin/telegram/assistant', { action: 'models' })
      setModels(r.models)
      setNote(`The key works. ${r.models.length} models available.`)
    } catch (e) {
      setError((e as Error).message || 'Could not check the key.')
    } finally {
      setBusy(null)
    }
  }
  const [evalRes, setEvalRes] = useState<{ pass: number; total: number; percent: number; cases: { say: string; want: string | null; got: string | null; ok: boolean; error: string | null }[] } | null>(null)
  const evaluate = async () => {
    setBusy('eval')
    setError(null)
    setNote(null)
    try {
      const r = await api.post<{ evaluation: NonNullable<typeof evalRes>; settings: AgentSettings }>('/api/jobs/admin/telegram/assistant', { action: 'evaluate' })
      setEvalRes(r.evaluation)
      onSaved(r.settings)
    } catch (e) {
      setError((e as Error).message || 'Could not run the check.')
    } finally {
      setBusy(null)
    }
  }
  const list = models ?? [s.model]
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="jta-sheet">
        <SheetHeader>
          <SheetTitle>Assistant settings</SheetTitle>
          <SheetDescription>Its own API key, used only for the Telegram assistant.</SheetDescription>
        </SheetHeader>
        <SheetBody className="jta-sheet-body">
          <div className="jbf-field">
            <span>Provider</span>
            <Dropdown value={s.provider} onChange={(e) => void save('provider', { provider: e.target.value })} aria-label="Provider">
              {s.providers.map((x) => (
                <option key={x.id} value={x.id}>{x.name}</option>
              ))}
            </Dropdown>
            {p.free && <small className="jbk-sub">{p.free}</small>}
          </div>
          {s.provider === 'custom' && (
            <div className="jbf-field">
              <label htmlFor="jta-url">Address</label>
              <Input id="jta-url" defaultValue={s.baseUrl} placeholder="https://…/v1" onBlur={(e) => e.target.value !== s.baseUrl && void save('url', { baseUrl: e.target.value })} />
            </div>
          )}
          <div className="jbf-field">
            <label htmlFor="jta-key">API key</label>
            <div className="jbt-words">
              <Input id="jta-key" type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} placeholder={s.keyLast4 ? `Saved, ends in ${s.keyLast4}` : 'Paste the key'} />
              <Button size="sm" disabled={!key.trim() || !!busy} onClick={() => void save('key', { apiKey: key }, 'Key saved.').then((ok) => ok && setKey(''))}>
                Save
              </Button>
            </div>
            <small className="jbk-sub">
              Stored encrypted, never shown again.{' '}
              {p.keyUrl && (
                <a href={p.keyUrl} target="_blank" rel="noreferrer">
                  Get a free key <ExternalLink aria-hidden="true" className="jta-ext" />
                </a>
              )}
            </small>
          </div>
          <div className="jbf-field">
            <span>Model</span>
            <div className="jbt-words">
              <Dropdown value={s.model} onChange={(e) => void save('model', { model: e.target.value })} aria-label="Model">
                {[...new Set([s.model, ...list])].filter(Boolean).map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </Dropdown>
              <Button size="sm" variant="outline" disabled={!s.keyLast4 || !!busy} onClick={() => void test()}>
                {busy === 'test' ? 'Checking…' : 'Test key'}
              </Button>
            </div>
            <small className="jbk-sub">Use a model that can call tools. Test key lists what your key can use.</small>
          </div>
          <Backups s={s} busy={!!busy} save={save} />
          <SwitchField
            label="Ask before posting"
            description="Every post, delete or settings change waits for your Confirm. Recommended."
            checked={s.confirm}
            disabled={!!busy}
            onCheckedChange={(v: boolean) => void save('confirm', { confirm: v })}
          />
          <div className="jta-eval">
            <div className="jta-eval-head">
              <div>
                <strong>Accuracy</strong>
                <small className="jbk-sub">24 fixed instructions; the bar is 90%. Uses about 24 requests; nothing is posted.</small>
              </div>
              <Button size="sm" variant="outline" disabled={!s.ready || !!busy} onClick={() => void evaluate()}>
                {busy === 'eval' ? 'Checking… (about a minute)' : 'Check accuracy'}
              </Button>
            </div>
            {(evalRes || s.lastEval) && (
              <p className="jta-eval-score" data-ok={((evalRes ?? s.lastEval)!.percent >= 90) || undefined}>
                {(evalRes ?? s.lastEval)!.pass} of {(evalRes ?? s.lastEval)!.total} right · {(evalRes ?? s.lastEval)!.percent}%
                {!evalRes && s.lastEval ? ` · ${when(s.lastEval.at)}` : ''}
                {(evalRes ?? s.lastEval)!.percent < 90 ? ' · try another model' : ''}
              </p>
            )}
            {evalRes && evalRes.cases.some((x) => !x.ok) && (
              <ul className="jta-eval-miss">
                {evalRes.cases.filter((x) => !x.ok).map((x) => (
                  <li key={x.say}>
                    “{x.say}” → {x.error ? x.error : `${x.got ?? 'no tool'} (wanted ${x.want ?? 'no tool'})`}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {s.limits && (s.limits.requests || s.limits.tokens) && (
            <dl className="jta-limits">
              {s.limits.requests && <div><dt>Requests left</dt><dd>{s.limits.requests}{s.limits.requestsLimit ? ` of ${s.limits.requestsLimit}` : ''}</dd></div>}
              {s.limits.tokens && <div><dt>Tokens left</dt><dd>{s.limits.tokens}{s.limits.tokensLimit ? ` of ${s.limits.tokensLimit}` : ''}</dd></div>}
              <div><dt>As the provider said</dt><dd>{when(s.limits.at)}</dd></div>
            </dl>
          )}
          {note && <p className="jbt-note" role="status">{note}</p>}
          {error && <p className="jbk-error" role="alert">{error}</p>}
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}

/**
 * Free backup services: when the main one's daily limit is used up, the
 * assistant asks the next. Each key is the owner's own account at that service.
 */
function Backups({ s, busy, save }: { s: AgentSettings; busy: boolean; save: (k: string, body: object, done?: string) => Promise<boolean> }) {
  const free = s.providers.filter((x) => x.id !== 'custom' && x.id !== s.provider && !(s.backups ?? []).some((b) => b.provider === x.id))
  const [prov, setProv] = useState(free[0]?.id ?? '')
  const [key, setKey] = useState('')
  const pick = free.find((x) => x.id === prov) ?? free[0]
  return (
    <div className="jbf-field jta-backups">
      <span>Backups when the free limit runs out</span>
      <small className="jbk-sub">
        Tried in this order. Use your own free account at each service (one per service).
        {s.using ? ` Last answer came from ${s.using}.` : ''}
      </small>
      {(s.backups ?? []).length > 0 && (
        <ul className="jta-backup-list">
          {(s.backups ?? []).map((b, i) => (
            <li key={b.provider}>
              <span>
                {i + 1}. {b.name} · {b.model} · key ends in {b.keyLast4}
                {b.resting ? ' · resting (limit used up)' : ''}
              </span>
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => void save('backup', { removeBackup: b.provider }, `${b.name} removed.`)}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
      {pick && (
        <div className="jbt-words">
          <Dropdown value={pick.id} onChange={(e) => setProv(e.target.value)} aria-label="Backup service">
            {free.map((x) => (
              <option key={x.id} value={x.id}>{x.name}</option>
            ))}
          </Dropdown>
          <Input type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} placeholder={`${pick.name} key`} aria-label={`${pick.name} key`} />
          <Button size="sm" disabled={!key.trim() || busy} onClick={() => void save('backup', { addBackup: { provider: pick.id, apiKey: key } }, `${pick.name} added as a backup.`).then((ok) => ok && setKey(''))}>
            Add
          </Button>
        </div>
      )}
      {pick?.keyUrl && (
        <small className="jbk-sub">
          <a href={pick.keyUrl} target="_blank" rel="noreferrer">
            Get a free {pick.name} key <ExternalLink aria-hidden="true" className="jta-ext" />
          </a>
        </small>
      )}
    </div>
  )
}

/** A post or change waiting for staff, or how it ended. */
function ActionCard({ m, onDecide, busy }: { m: Extract<Msg, { role: 'action' }>; onDecide: (id: string, yes: boolean) => void; busy: boolean }) {
  const a = m.action
  return (
    <div className="jta-card" data-state={a.state}>
      <div className="jta-card-head">
        <strong>{a.title}</strong>
        <span className="jta-card-state">{STATE_LABEL[a.state]}</span>
      </div>
      {a.text && <p className="jta-card-text">{a.text}</p>}
      {a.items.length > 0 && (
        <ul className="jta-card-items">
          {a.items.slice(0, 12).map((x, i) => (
            <li key={i}>{x}</li>
          ))}
          {a.items.length > 12 && <li className="jbk-sub">and {a.items.length - 12} more</li>}
        </ul>
      )}
      {a.state === 'waiting' && (
        <div className="jta-card-acts">
          <Button size="sm" disabled={busy} onClick={() => onDecide(a.id, true)}>
            <Check aria-hidden="true" /> Confirm
          </Button>
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => onDecide(a.id, false)}>
            <X aria-hidden="true" /> Cancel
          </Button>
        </div>
      )}
    </div>
  )
}

/**
 * The chat. In Admin it is the page's core; on the Jobs pages (staff only) it
 * opens in a side panel (`compact`), with the same conversation, and on a
 * job's page it offers "Post this job" first (`context`).
 */
export function AssistantPanel({ onChanged = () => {}, compact = false, context }: { onChanged?: () => void; compact?: boolean; context?: { id: number; title: string; company: string } }) {
  const d = useApi(() => api.get<{ settings: AgentSettings; messages: Msg[] }>('/api/jobs/admin/telegram/assistant'), [], { cacheKey: 'admin:jobs:tg-assistant' })
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [pending, setPending] = useState<string | null>(null)
  const s = d.data?.settings
  const messages = d.data?.messages ?? []

  // Without a key, the settings open by themselves once.
  useEffect(() => {
    if (!compact && s && !s.ready && !s.keyLast4) setSettingsOpen(true)
  }, [s?.ready, s?.keyLast4]) // eslint-disable-line react-hooks/exhaustive-deps
  const suggestions = context
    ? [`Post this job now: job ${context.id}, "${context.title}" at ${context.company}`, `Schedule job ${context.id} for 9 am tomorrow`, ...SUGGESTIONS.slice(0, 2)]
    : SUGGESTIONS

  const post = async (body: object) => {
    const r = await api.post<{ messages?: Msg[]; settings: AgentSettings }>('/api/jobs/admin/telegram/assistant', body)
    d.setData((old) => ({ settings: r.settings, messages: r.messages ?? old?.messages ?? [] }))
    return r
  }
  const send = async (said?: string) => {
    const t = (said ?? text).trim()
    if (!t || busy) return
    setBusy(true)
    setError(null)
    setPending(t)
    setText('')
    try {
      await post({ action: 'chat', text: t })
      onChanged()
    } catch (e) {
      setError((e as Error).message || 'Something went wrong. Try again.')
      setText(t)
      d.refetch()
    } finally {
      setBusy(false)
      setPending(null)
    }
  }
  const decide = async (id: string, yes: boolean) => {
    setBusy(true)
    setError(null)
    try {
      await post({ action: 'decide', id, yes })
      onChanged()
    } catch (e) {
      setError((e as Error).message || 'Could not do that.')
    } finally {
      setBusy(false)
    }
  }

  if (d.error && !d.data) return <p className="jbk-error" role="alert">Couldn't load the assistant: {d.error}</p>
  if (!s) return <div className="jbk-skel jta-skel" />

  return (
    <section className="jta" data-compact={compact || undefined} aria-labelledby="jta-h">
      <header className="jta-head">
        <div className="jta-title">
          <span className="jta-mark" aria-hidden="true"><Sparkles /></span>
          <div>
            <h2 id="jta-h">Assistant</h2>
            <p>{s.ready ? `Tell it what to do with the channel. ${s.confirm ? 'Posts wait for your Confirm.' : 'It acts without asking.'}` : 'Add a free API key to start.'}</p>
          </div>
        </div>
        <div className="jta-head-acts">
          {messages.length > 0 && (
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => void post({ action: 'clear' })} aria-label="Clear the conversation">
              <Trash2 aria-hidden="true" />
            </Button>
          )}
          {compact ? (
            <Button size="sm" variant="outline" render={<Link to="/admin/jobs?tab=telegram" />}>
              <Settings2 aria-hidden="true" /> In Admin
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={() => setSettingsOpen(true)}>
              <Settings2 aria-hidden="true" /> Settings
            </Button>
          )}
        </div>
      </header>

      <ChatContainerRoot className="jta-log">
        <ChatContainerContent className="jta-msgs">
          {messages.length === 0 && !pending && (
            <div className="jta-empty">
              <p>{s.ready ? 'Try one of these, or write your own:' : compact ? 'Add a free API key in Admin → Jobs → Telegram → Settings first.' : 'Open Settings, paste a free Groq key, and the assistant is ready.'}</p>
              {s.ready && (
                <div className="jta-sugs">
                  {suggestions.map((x) => (
                    <button key={x} type="button" className="jta-sug" onClick={() => void send(x)} disabled={busy}>{x}</button>
                  ))}
                </div>
              )}
            </div>
          )}
          {messages.map((m) =>
            m.role === 'user' ? (
              <div key={m.id} className="jta-msg" data-role="user"><p>{m.text}</p></div>
            ) : m.role === 'assistant' ? (
              <div key={m.id} className="jta-msg" data-role="assistant"><p>{m.text}</p></div>
            ) : m.role === 'tool' ? (
              <div key={m.id} className="jta-tool"><Search aria-hidden="true" /> {TOOL_LINE[m.tool] ?? m.tool}</div>
            ) : m.role === 'action' ? (
              <ActionCard key={m.id} m={m} onDecide={(id, yes) => void decide(id, yes)} busy={busy} />
            ) : null,
          )}
          {pending && (
            <>
              <div className="jta-msg" data-role="user"><p>{pending}</p></div>
              <div className="jta-thinking" role="status"><span /><span /><span /> Working…</div>
            </>
          )}
          <ChatContainerScrollAnchor />
        </ChatContainerContent>
      </ChatContainerRoot>

      {context && s.ready && messages.length > 0 && !busy && (
        <div className="jta-sugs jta-sugs-foot" aria-label="For this job">
          {suggestions.slice(0, 2).map((x, i) => (
            <button key={x} type="button" className="jta-sug" onClick={() => void send(x)}>{i === 0 ? 'Post this job now' : 'Schedule it for 9 am tomorrow'}</button>
          ))}
        </div>
      )}
      {error && <p className="jbk-error jta-error" role="alert">{error}</p>}
      <PromptInput className="jta-input" value={text} onValueChange={setText} onSubmit={() => void send()} isLoading={busy} disabled={!s.ready}>
        <PromptInputTextarea placeholder={s.ready ? 'Ask, for example: send 5 fresher jobs in Bengaluru at 6 pm' : 'Add a key in Settings first'} aria-label="Message the assistant" />
        <PromptInputActions className="jta-input-acts">
          <span className="jbk-sub">Enter to send · Shift+Enter for a new line</span>
          <Button size="sm" disabled={!s.ready || busy || !text.trim()} onClick={() => void send()} aria-label="Send">
            <ArrowUp aria-hidden="true" />
          </Button>
        </PromptInputActions>
      </PromptInput>

      {!compact && <AssistantSettings open={settingsOpen} onOpenChange={setSettingsOpen} s={s} onSaved={(n) => d.setData((old) => ({ settings: n, messages: old?.messages ?? [] }))} />}
    </section>
  )
}

/** The launcher on the Jobs pages (staff only): a round button, the chat in a side panel. */
export function AssistantLauncher({ context }: { context?: { id: number; title: string; company: string } }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="jta-fab" onClick={() => setOpen(true)} aria-label="Telegram assistant" title="Telegram assistant (staff)">
        <Sparkles aria-hidden="true" />
        <span>Telegram</span>
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="jta-sheet jta-sheet-chat">
          <SheetHeader className="jta-sr">
            <SheetTitle>Telegram assistant</SheetTitle>
            <SheetDescription>The same conversation as Admin → Jobs → Telegram.</SheetDescription>
          </SheetHeader>
          {open && <AssistantPanel compact context={context} />}
        </SheetContent>
      </Sheet>
    </>
  )
}
