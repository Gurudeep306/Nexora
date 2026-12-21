/*
  Admin → Jobs → Telegram (src/jobs/telegram.js; owner's ask, 2026-12-21).
  New openings go to the owner's own Telegram channel by their own bot, by
  themselves, every 10 minutes: only what the site shows, never twice, a few
  at a time and a day, the rest in one round-up. Here staff connect the bot
  and channel once (the token is sealed; only its last four characters come
  back), choose what is posted, send a test post, post now and see what went out.
  Built from the site's kit (shadcn/ui on Base UI, MIT): Button, Input,
  SwitchField, ToggleGroup, Dropdown.
*/
import { useState } from 'react'
import { ExternalLink, Send } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { Dropdown } from '@/components/sc/dropdown'
import { Input } from '@/components/sc/input'
import { SwitchField } from '@/components/sc/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/sc/toggle-group'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { ago } from '../../format'
import { jobHref } from '@/pages/jobs/jobsData'

interface TgStatus {
  enabled: boolean
  connected: boolean
  tokenLast4: string
  botName: string
  chat: string
  chatTitle: string
  india: boolean
  families: string[]
  levels: string[]
  perRun: number
  perDay: number
  digestHours: number
  lastError: string | null
  lastErrorAt: string | null
  options: { families: { id: string; label: string }[]; levels: string[] }
  today: number
  waiting: number
  digestAt: string | null
  recent: { opening_id: number; at: string; kind: 'post' | 'digest'; title: string | null; company: string | null }[]
}

const nf = new Intl.NumberFormat('en-IN')
const LEVEL_LABEL: Record<string, string> = {
  internship: 'Internship', entry: 'Fresher', junior: 'Junior', mid: 'Mid level', senior: 'Senior', lead: 'Lead', manager: 'Manager', director: 'Director',
}
const PER_RUN = [2, 4, 6, 10, 15]
const PER_DAY = [10, 20, 40, 80, 150]
const DIGEST = [
  { v: 0, label: 'Never (they wait their turn)' },
  { v: 1, label: 'Every hour' },
  { v: 3, label: 'Every 3 hours' },
  { v: 6, label: 'Every 6 hours' },
  { v: 12, label: 'Twice a day' },
  { v: 24, label: 'Once a day' },
]

export function TelegramTab() {
  const st = useApi(() => api.get<TgStatus>('/api/jobs/admin/telegram'), [], { cacheKey: 'admin:jobs:telegram' })
  const s = st.data
  const [token, setToken] = useState('')
  // null until staff type: the saved channel shows until then.
  const [chatEdit, setChat] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)

  const send = async (key: string, body: object, done?: (r: { result?: { posted?: number; digest?: number } }) => string | null) => {
    setBusy(key)
    setError(null)
    setNote(null)
    try {
      const r = await api.post<{ status: TgStatus; result?: { posted?: number; digest?: number } }>('/api/jobs/admin/telegram', body)
      st.setData(r.status)
      if (done) setNote(done(r))
      return true
    } catch (e) {
      setError((e as Error).message || 'Something went wrong. Try again.')
      return false
    } finally {
      setBusy(null)
    }
  }
  const save = (key: string, body: object) => send(key, { action: 'save', ...body })

  if (st.error && !s) return <p className="jbk-error" role="alert">Couldn't load Telegram: {st.error}</p>
  if (!s) return <div className="jbk-skel" />
  const chat = chatEdit ?? s.chat

  const toggleList = (list: string[], all: string[]) => (list.length === 0 || list.length === all.length ? [] : list)

  return (
    <>
      <section className="jbk-part" aria-labelledby="jbt-now">
        <div className="jbk-part-head">
          <div>
            <h2 id="jbt-now">Telegram channel</h2>
            <p>
              {s.connected
                ? `${s.botName || 'Your bot'} posts new jobs to ${s.chatTitle || s.chat} by itself, every 10 minutes: only openings the site shows, each one once.`
                : 'Post new jobs to your own Telegram channel by themselves. Connect a bot and a channel below; it takes about two minutes.'}
            </p>
          </div>
          {s.connected && (
            <div className="jbk-acts">
              <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void send('test', { action: 'test' }, () => 'Test post sent. Check the channel.')}>
                {busy === 'test' ? 'Sending…' : 'Send a test post'}
              </Button>
              <Button
                size="sm"
                disabled={!!busy || !s.enabled}
                onClick={() =>
                  void send('post', { action: 'post' }, (r) => {
                    const p = r.result?.posted ?? 0
                    const d = r.result?.digest ?? 0
                    return p + d === 0 ? 'Nothing new to post right now.' : `Posted ${p} ${p === 1 ? 'job' : 'jobs'}${d ? ` and a round-up of ${d}` : ''}.`
                  })
                }
              >
                <Send aria-hidden="true" /> {busy === 'post' ? 'Posting…' : 'Post now'}
              </Button>
            </div>
          )}
        </div>
        {error && <p className="jbk-error" role="alert">{error}</p>}
        {note && <p className="jbt-note" role="status">{note}</p>}
        {s.connected && (
          <>
            <SwitchField
              className="jbt-switch"
              label="Post new jobs automatically"
              description={s.enabled ? 'On. Turning it off keeps the settings; turning it on again starts from then, so nothing old floods the channel.' : 'Off. Nothing is posted until you turn it on.'}
              checked={s.enabled}
              disabled={!!busy}
              onCheckedChange={(v: boolean) => void save('enabled', { enabled: v })}
            />
            <dl className="jbk-stats">
              <div><dt>Posted today</dt><dd>{nf.format(s.today)} <small>of {s.perDay}</small></dd></div>
              <div><dt>Waiting to post</dt><dd>{nf.format(s.waiting)}</dd></div>
              <div><dt>Last round-up</dt><dd className="jbf-small">{s.digestAt ? ago(s.digestAt) : 'Not yet'}</dd></div>
            </dl>
            {s.lastError && (
              <p className="jbk-error" role="alert">
                Telegram refused a post {s.lastErrorAt ? ago(s.lastErrorAt) : ''}: {s.lastError}
                {!s.enabled && ' Posting stopped by itself. Fix the bot or channel, then turn it on again.'}
              </p>
            )}
          </>
        )}
      </section>

      <section className="jbk-part" aria-labelledby="jbt-connect">
        <div className="jbk-part-head">
          <div>
            <h2 id="jbt-connect">{s.connected ? 'Bot and channel' : 'Connect'}</h2>
            <p>Telegram's bot service is free. You need your own bot and your own channel.</p>
          </div>
        </div>
        {!s.connected && (
          <ol className="jbt-steps">
            <li>
              In Telegram, open <a href="https://t.me/BotFather" target="_blank" rel="noreferrer">@BotFather <ExternalLink aria-hidden="true" /></a>, send <code>/newbot</code>, pick a name and a username ending in “bot”. It replies with a token: copy it.
            </li>
            <li>Make a channel (New channel → Public, for example <code>@nexorajobs</code>).</li>
            <li>In the channel: Settings → Administrators → Add admin → search your bot → keep “Post messages” on → Save.</li>
            <li>Paste the token and the channel here, then Save and check.</li>
          </ol>
        )}
        <form
          className="jbk-form-two"
          onSubmit={(e) => {
            e.preventDefault()
            void save('connect', { ...(token ? { token } : {}), chat }).then((ok) => {
              if (ok) {
                setToken('')
                setChat(null)
                setNote('Connected. Send a test post to see it in the channel, then turn posting on.')
              }
            })
          }}
        >
          <div className="jbf-field">
            <label htmlFor="jbt-token">Bot token</label>
            <Input
              id="jbt-token"
              type="password"
              autoComplete="off"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder={s.tokenLast4 ? `Saved, ends in ${s.tokenLast4}` : '123456789:AA…'}
              aria-describedby="jbt-token-note"
            />
            <small id="jbt-token-note" className="jbk-sub">Stored encrypted and never shown again. Paste a new one only to change it.</small>
          </div>
          <div className="jbf-field">
            <label htmlFor="jbt-chat">Channel</label>
            <Input id="jbt-chat" value={chat} onChange={(e) => setChat(e.target.value)} placeholder="@yourchannel" autoComplete="off" aria-describedby="jbt-chat-note" />
            <small id="jbt-chat-note" className="jbk-sub">@name, a t.me link, or the channel's number for a private channel.</small>
          </div>
          <div className="jbt-form-acts">
            <Button type="submit" size="sm" disabled={!!busy || (!token && !s.tokenLast4) || !chat.trim()}>
              {busy === 'connect' ? 'Checking with Telegram…' : 'Save and check'}
            </Button>
            {s.connected && (
              <Button type="button" size="sm" variant="ghost" disabled={!!busy} onClick={() => void save('disconnect', { disconnect: true }).then(() => setChat(null))}>
                Disconnect
              </Button>
            )}
          </div>
        </form>
      </section>

      {s.connected && (
        <section className="jbk-part" aria-labelledby="jbt-what">
          <div className="jbk-part-head">
            <div>
              <h2 id="jbt-what">What to post</h2>
              <p>Technical jobs only. Nothing selected in a row means all of them. Openings waiting on Check or staff review are never posted.</p>
            </div>
          </div>
          <SwitchField
            className="jbt-switch"
            label="Jobs in India only"
            description="Off posts jobs from every country."
            checked={s.india}
            disabled={!!busy}
            onCheckedChange={(v: boolean) => void save('india', { india: v })}
          />
          <div className="jbt-row">
            <span id="jbt-fam" className="jbt-label">Kinds of role</span>
            <ToggleGroup
              multiple
              aria-labelledby="jbt-fam"
              value={s.families}
              onValueChange={(v: string[]) => void save('families', { families: toggleList(v, s.options.families.map((f) => f.id)) })}
              className="jbt-toggles"
            >
              {s.options.families.map((f) => (
                <ToggleGroupItem key={f.id} value={f.id} variant="outline" size="sm">{f.label}</ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <div className="jbt-row">
            <span id="jbt-lvl" className="jbt-label">Levels</span>
            <ToggleGroup
              multiple
              aria-labelledby="jbt-lvl"
              value={s.levels}
              onValueChange={(v: string[]) => void save('levels', { levels: toggleList(v, s.options.levels) })}
              className="jbt-toggles"
            >
              {s.options.levels.map((l) => (
                <ToggleGroupItem key={l} value={l} variant="outline" size="sm">{LEVEL_LABEL[l] ?? l}</ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
          <div className="jbt-three">
            <label className="jbf-field">
              <span>Posts every 10 minutes</span>
              <Dropdown value={String(s.perRun)} onChange={(e) => void save('perRun', { perRun: Number(e.target.value) })} aria-label="Posts every 10 minutes">
                {[...new Set([...PER_RUN, s.perRun])].sort((a, b) => a - b).map((n) => (
                  <option key={n} value={String(n)}>Up to {n}</option>
                ))}
              </Dropdown>
            </label>
            <label className="jbf-field">
              <span>Posts a day</span>
              <Dropdown value={String(s.perDay)} onChange={(e) => void save('perDay', { perDay: Number(e.target.value) })} aria-label="Posts a day">
                {[...new Set([...PER_DAY, s.perDay])].sort((a, b) => a - b).map((n) => (
                  <option key={n} value={String(n)}>Up to {n}</option>
                ))}
              </Dropdown>
            </label>
            <label className="jbf-field">
              <span>Round-up of the rest</span>
              <Dropdown value={String(s.digestHours)} onChange={(e) => void save('digest', { digestHours: Number(e.target.value) })} aria-label="Round-up of the rest">
                {DIGEST.map((d) => (
                  <option key={d.v} value={String(d.v)}>{d.label}</option>
                ))}
              </Dropdown>
            </label>
          </div>
        </section>
      )}

      {s.connected && (
        <section className="jbk-part" aria-labelledby="jbt-recent">
          <div className="jbk-part-head">
            <div>
              <h2 id="jbt-recent">Posted lately</h2>
              <p>Each opening once. Ones in a round-up are marked.</p>
            </div>
          </div>
          {s.recent.length === 0 ? (
            <p className="jbk-sub">Nothing posted yet.</p>
          ) : (
            <ul className="jbt-recent">
              {s.recent.map((r) => (
                <li key={`${r.opening_id}-${r.at}`}>
                  {r.title ? <a href={jobHref(r.opening_id, r.title)}>{r.title}</a> : <span>Opening {r.opening_id} (since removed)</span>}
                  <span className="jbk-sub">
                    {r.company ? `${r.company} · ` : ''}
                    {r.kind === 'digest' ? 'in a round-up · ' : ''}
                    {ago(r.at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  )
}
