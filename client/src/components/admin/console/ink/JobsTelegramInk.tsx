/*
  Admin → Jobs → Telegram (src/jobs/telegram.js; owner's asks, 2026-12-21).
  The owner's own bot posts jobs to the owner's own channel, each as a picture
  card (the company's logo, the role, experience, CTC, where, apply by) with
  the details as its caption, hashtags and buttons. Four parts:
    Send jobs   pick any job the site shows (search, India or everywhere,
                level, not posted yet), preview its post, and send the chosen
                ones now or from a time, spread out;
    Queue       what waits to be sent, what was posted (delete from the
                channel), what failed and why;
    Automatic   new openings posted by themselves every 10 minutes, with
                filters and limits, the look of a post, hashtags, and posts of
                closed jobs edited to say so;
    Bot         the bot token (sealed; only its last four characters come
                back) and the channel.
  Built from the site's kit (shadcn/ui on Base UI, MIT): Button, Checkbox,
  Dialog, ConfirmDialog, Dropdown, Input, SearchInput, Segmented, SwitchField,
  ToggleGroup.
*/
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarClock, ExternalLink, Eye, RefreshCw, Send, SlidersHorizontal, Trash2, X } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { Checkbox } from '@/components/sc/checkbox'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { Dropdown } from '@/components/sc/dropdown'
import { Input } from '@/components/sc/input'
import { Segmented } from '@/components/sc/segmented'
import { SwitchField } from '@/components/sc/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/sc/toggle-group'
import { SearchInput } from '@/components/ui/Input'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { ago } from '../../format'
import { jobHref } from '@/pages/jobs/jobsData'
import { LogoThumb } from './JobsLogoInk'
import { PostPreview, soon, when } from './TelegramPost'
import { AssistantPanel } from './JobsTgAssistant'

interface TgStatus {
  enabled: boolean
  connected: boolean
  tokenLast4: string
  botName: string
  chat: string
  chatTitle: string
  channel: string | null
  india: boolean
  families: string[]
  levels: string[]
  perRun: number
  perDay: number
  digestHours: number
  style: 'card' | 'text'
  hashtags: boolean
  markClosed: boolean
  lastError: string | null
  lastErrorAt: string | null
  options: { families: { id: string; label: string }[]; levels: string[]; exp: string[]; workplaces: string[] }
  today: number
  waiting: number
  digestAt: string | null
  recent: { opening_id: number; at: string; kind: 'post' | 'manual' | 'digest'; mode: 'photo' | 'text' | null; closed_at: string | null; deleted_at: string | null; message_id: number | null; by_user: string | null; title: string | null; company: string | null }[]
  queue: { id: number; opening_id: number; send_at: string; state: 'waiting' | 'failed'; error: string | null; added_by: string | null; title: string | null; company: string | null }[]
  exp: string[]
  payOnly: boolean
  ctcMin: number
  workplaces: string[]
  cities: string[]
  include: string[]
  exclude: string[]
  newAll: number
  runs: { id: number; at: string; trigger: 'auto' | 'now'; found: number; matched: number; posted: number; digest: number; closed: number; note: string | null }[]
  next: { id: number; title: string; company: string; exp: string; pay: string | null; place: string }[]
  lastAutoAt: string | null
  nextAutoAt: string | null
}

interface PickItem {
  id: number
  title: string
  company: string
  companyId: string
  exp: string
  pay: string | null
  place: string
  level: string | null
  firstSeen: string
  closesAt: string | null
  posted: string | null
  queued: string | null
}

type View = 'send' | 'queue' | 'auto' | 'bot'

const nf = new Intl.NumberFormat('en-IN')
const LEVEL_LABEL: Record<string, string> = {
  internship: 'Internship', entry: 'Fresher', junior: 'Junior', mid: 'Mid level', senior: 'Senior', lead: 'Lead', manager: 'Manager', director: 'Director',
}
const PICK_LEVELS = ['internship', 'entry', 'junior', 'mid', 'senior']
const SORTS = [
  { v: 'early', label: 'Early career first' },
  { v: 'new', label: 'Newest first' },
  { v: 'pay', label: 'Highest pay first' },
  { v: 'closing', label: 'Closing soon first' },
]
const EVERY = [
  { v: 0, label: 'All at once (a few seconds apart)' },
  { v: 5, label: 'One every 5 minutes' },
  { v: 15, label: 'One every 15 minutes' },
  { v: 30, label: 'One every 30 minutes' },
  { v: 60, label: 'One every hour' },
  { v: 120, label: 'One every 2 hours' },
]
const EXP_LABEL: Record<string, string> = { '0-1': 'Fresher (0–1 year)', '1-3': '1–3 years', '3-5': '3–5 years', '5+': '5+ years' }
const WORK_LABEL: Record<string, string> = { remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site' }
const CTC_MIN = [0, 3, 6, 10, 15, 20, 30, 50]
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

/* ── Send jobs ───────────────────────────────────────────────────────────── */

function SendView({ s, onSent }: { s: TgStatus; onSent: (st: TgStatus, note: string) => void }) {
  const [q, setQ] = useState('')
  const [qLive, setQLive] = useState('')
  const [where, setWhere] = useState<'india' | 'world'>(s.india ? 'india' : 'world')
  const [levels, setLevels] = useState<string[]>([])
  const [unsent, setUnsent] = useState(true)
  const [sort, setSort] = useState('early')
  const [pages, setPages] = useState<PickItem[][]>([])
  const [next, setNext] = useState<number | null>(null)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [picked, setPicked] = useState<Map<number, PickItem>>(new Map())
  const [mode, setMode] = useState<'now' | 'later'>('now')
  const [at, setAt] = useState(soon)
  const [every, setEvery] = useState(0)
  const [again, setAgain] = useState(false)
  const [busy, setBusy] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const [preview, setPreview] = useState<number | null>(null)

  useEffect(() => {
    const t = setTimeout(() => setQ(qLive.trim()), 300)
    return () => clearTimeout(t)
  }, [qLive])

  const params = useMemo(() => {
    const p = new URLSearchParams({ where, sort, ...(q ? { q } : {}), ...(unsent ? { unsent: '1' } : {}) })
    if (levels.length) p.set('level', levels.join(','))
    return p
  }, [q, where, levels, unsent, sort])

  const load = async (offset: number, reset: boolean) => {
    setLoading(true)
    setError(null)
    try {
      const p = new URLSearchParams(params)
      if (offset) p.set('offset', String(offset))
      const r = await api.get<{ total: number; next: number | null; items: PickItem[] }>(`/api/jobs/admin/telegram/jobs?${p}`)
      setPages((old) => (reset ? [r.items] : [...old, r.items]))
      setNext(r.next)
      setTotal(r.total)
    } catch (e) {
      setError((e as Error).message || 'Could not load jobs.')
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    void load(0, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  const items = pages.flat()
  const toggle = (it: PickItem, on: boolean) =>
    setPicked((m) => {
      const n = new Map(m)
      if (on) n.set(it.id, it)
      else n.delete(it.id)
      return n
    })
  const pageIds = items.filter((x) => !x.queued)
  const allOn = pageIds.length > 0 && pageIds.every((x) => picked.has(x.id))
  const anyPosted = [...picked.values()].some((x) => x.posted)

  const sendNow = async () => {
    setBusy(true)
    setSendError(null)
    try {
      const at2 = mode === 'later' ? new Date(at).toISOString() : null
      const r = await api.post<{ status: TgStatus; result: { added: number; skipped: { id: number; why: string }[] } }>('/api/jobs/admin/telegram', {
        action: 'send',
        ids: [...picked.keys()],
        at: at2,
        every: mode === 'later' || every ? every : 0,
        again,
      })
      const { added, skipped } = r.result
      const skip = skipped.length ? ` ${skipped.length} skipped (${[...new Set(skipped.map((x) => x.why))].join(', ')}).` : ''
      const what = mode === 'later' ? `${added} scheduled from ${when(at2!)}` : `${added} sending now`
      onSent(r.status, `${what}.${skip} See Queue and posted.`)
      setPicked(new Map())
      void load(0, true)
    } catch (e) {
      setSendError((e as Error).message || 'Could not send. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="jbk-part jbt-send" aria-labelledby="jbt-send-h">
      <div className="jbk-part-head">
        <div>
          <h2 id="jbt-send-h">Send jobs</h2>
          <p>Choose any job the site shows and send it to the channel as a picture card with its details. Already posted ones are marked.</p>
        </div>
      </div>
      <div className="jbt-tools">
        <SearchInput value={qLive} onChange={(e) => setQLive(e.target.value)} onClear={() => setQLive('')} placeholder="Search role, company or skill" aria-label="Search jobs" containerClassName="jbt-search" />
        <div className="jbt-tools-row">
          <Segmented
            label="Where"
            size="sm"
            value={where}
            onValueChange={setWhere}
            options={[
              { value: 'india', label: 'India' },
              { value: 'world', label: 'Everywhere' },
            ]}
          />
          <ToggleGroup multiple aria-label="Level" value={levels} onValueChange={(v: string[]) => setLevels(v)} className="jbt-toggles">
            {PICK_LEVELS.map((l) => (
              <ToggleGroupItem key={l} value={l} variant="outline" size="sm">{LEVEL_LABEL[l]}</ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="jbt-tools-row">
          <label className="jbt-check">
            <Checkbox checked={unsent} onCheckedChange={(v) => setUnsent(!!v)} />
            Not posted yet
          </label>
          <div className="jbt-sort">
            <Dropdown value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Order">
              {SORTS.map((x) => (
                <option key={x.v} value={x.v}>{x.label}</option>
              ))}
            </Dropdown>
          </div>
        </div>
      </div>

      <div className="jbt-listhead">
        <label className="jbt-check">
          <Checkbox
            checked={allOn}
            indeterminate={!allOn && pageIds.some((x) => picked.has(x.id))}
            disabled={!pageIds.length}
            onCheckedChange={(v) => pageIds.forEach((x) => toggle(x, !!v))}
          />
          Select all shown
        </label>
        <span className="jbk-sub" role="status">{loading && !items.length ? 'Loading…' : `${nf.format(total)} ${total === 1 ? 'job' : 'jobs'} on the site${unsent ? ', not yet posted shown' : ''}`}</span>
      </div>
      {error && <p className="jbk-error" role="alert">{error}</p>}
      {!loading && !items.length && !error && <p className="jbt-empty">No jobs match. Try another search or level, or turn off “Not posted yet”.</p>}
      <ul className="jbt-picks" aria-label="Jobs">
        {items.map((it) => {
          const on = picked.has(it.id)
          return (
            <li key={it.id} data-on={on || undefined}>
              <Checkbox checked={on} disabled={!!it.queued} onCheckedChange={(v) => toggle(it, !!v)} aria-label={`Choose ${it.title} at ${it.company}`} />
              <LogoThumb id={it.companyId} name={it.company} />
              <div className="jbt-pick-main">
                <a className="jbt-pick-title" href={jobHref(it.id, it.title)} target="_blank" rel="noreferrer">{it.title}</a>
                <span className="jbt-pick-meta">{[it.company, it.place].filter(Boolean).join(' · ')}</span>
                <span className="jbt-chips">
                  {it.exp && <span className="jbt-chip">{it.exp}</span>}
                  {it.pay && <span className="jbt-chip">{it.pay}</span>}
                  {it.closesAt && <span className="jbt-chip">Apply by {new Date(it.closesAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>}
                  {it.posted && <span className="jbt-chip" data-state="posted">Posted {ago(it.posted)}</span>}
                  {it.queued && <span className="jbt-chip" data-state="queued">Waiting · {when(it.queued)}</span>}
                </span>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setPreview(it.id)} aria-label={`Preview the post for ${it.title}`}>
                <Eye aria-hidden="true" /> <span className="jbt-hide-sm">Preview</span>
              </Button>
            </li>
          )
        })}
      </ul>
      {next != null && (
        <div className="jbt-more">
          <Button size="sm" variant="outline" disabled={loading} onClick={() => void load(next, false)}>
            {loading ? 'Loading…' : 'Show more'}
          </Button>
        </div>
      )}

      {picked.size > 0 && (
        <div className="jbt-bar" role="region" aria-label="Send the chosen jobs">
          <div className="jbt-bar-top">
            <strong>{picked.size} chosen</strong>
            <Button size="sm" variant="ghost" onClick={() => setPicked(new Map())}>
              <X aria-hidden="true" /> Clear
            </Button>
          </div>
          <div className="jbt-bar-row">
            <Segmented
              label="When"
              size="sm"
              value={mode}
              onValueChange={setMode}
              options={[
                { value: 'now', label: 'Send now' },
                { value: 'later', label: 'Schedule' },
              ]}
            />
            {mode === 'later' && (
              <Input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} aria-label="Send from" className="jbt-when" />
            )}
            <div className="jbt-every">
              <Dropdown value={String(every)} onChange={(e) => setEvery(Number(e.target.value))} aria-label="Spacing">
                {EVERY.map((x) => (
                  <option key={x.v} value={String(x.v)}>{x.label}</option>
                ))}
              </Dropdown>
            </div>
          </div>
          {anyPosted && (
            <label className="jbt-check">
              <Checkbox checked={again} onCheckedChange={(v) => setAgain(!!v)} />
              Send again the ones already posted
            </label>
          )}
          {sendError && <p className="jbk-error" role="alert">{sendError}</p>}
          <Button disabled={busy || (mode === 'later' && !at)} onClick={() => void sendNow()} className="jbt-bar-go">
            {mode === 'later' ? <CalendarClock aria-hidden="true" /> : <Send aria-hidden="true" />}
            {busy ? 'Adding…' : mode === 'later' ? `Schedule ${picked.size} ${picked.size === 1 ? 'job' : 'jobs'}` : `Send ${picked.size} to Telegram`}
          </Button>
        </div>
      )}
      <PostPreview id={preview} onClose={() => setPreview(null)} />
    </section>
  )
}

/* ── Queue and posted ────────────────────────────────────────────────────── */

function QueueView({ s, act, busy }: { s: TgStatus; act: (key: string, body: object, note?: string) => Promise<boolean>; busy: string | null }) {
  const waiting = s.queue.filter((x) => x.state === 'waiting')
  const failed = s.queue.filter((x) => x.state === 'failed')
  const [del, setDel] = useState<TgStatus['recent'][number] | null>(null)
  const [now] = useState(() => Date.now())
  return (
    <>
      <section className="jbk-part" aria-labelledby="jbt-q-h">
        <div className="jbk-part-head">
          <div>
            <h2 id="jbt-q-h">Waiting to send</h2>
            <p>Sent in order, a few seconds apart (Telegram allows about 20 posts a minute in a channel). Cancel any before it goes.</p>
          </div>
        </div>
        {waiting.length === 0 ? (
          <p className="jbt-empty">Nothing waiting. Choose jobs in Send jobs.</p>
        ) : (
          <ul className="jbt-rows">
            {waiting.map((x) => (
              <li key={x.id}>
                <div className="jbt-row-main">
                  <span className="jbt-row-title">{x.title || `Job ${x.opening_id}`}</span>
                  <span className="jbk-sub">{[x.company, Date.parse(x.send_at) <= now ? 'sending now' : when(x.send_at), x.added_by ? `by ${x.added_by}` : ''].filter(Boolean).join(' · ')}</span>
                </div>
                <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => void act(`cancel:${x.id}`, { action: 'cancel', id: x.id }, 'Cancelled.')}>
                  Cancel
                </Button>
              </li>
            ))}
          </ul>
        )}
        {failed.length > 0 && (
          <>
            <h3 className="jbt-h3">Not sent (last 2 days)</h3>
            <ul className="jbt-rows">
              {failed.map((x) => (
                <li key={x.id}>
                  <div className="jbt-row-main">
                    <span className="jbt-row-title">{x.title || `Job ${x.opening_id}`}</span>
                    <span className="jbk-sub" data-warn>{x.error || 'Not sent.'}</span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="jbk-part" aria-labelledby="jbt-p-h">
        <div className="jbk-part-head">
          <div>
            <h2 id="jbt-p-h">Posted lately</h2>
            <p>Each job once. When a job closes, its post is edited to say so.</p>
          </div>
          {s.channel && (
            <Button size="sm" variant="outline" render={<a href={s.channel} target="_blank" rel="noreferrer" />}>
              Open channel <ExternalLink aria-hidden="true" />
            </Button>
          )}
        </div>
        {s.recent.length === 0 ? (
          <p className="jbt-empty">Nothing posted yet.</p>
        ) : (
          <ul className="jbt-rows">
            {s.recent.map((r) => (
              <li key={`${r.opening_id}-${r.at}`}>
                <div className="jbt-row-main">
                  {r.title ? (
                    <a className="jbt-row-title" href={jobHref(r.opening_id, r.title)} target="_blank" rel="noreferrer">{r.title}</a>
                  ) : (
                    <span className="jbt-row-title">Job {r.opening_id}</span>
                  )}
                  <span className="jbk-sub">
                    {[r.company, r.kind === 'digest' ? 'in a round-up' : r.kind === 'manual' ? `sent by ${r.by_user || 'staff'}` : 'automatic', ago(r.at)].filter(Boolean).join(' · ')}
                  </span>
                </div>
                <span className="jbt-chips">
                  {r.deleted_at ? <span className="jbt-chip">Deleted</span> : r.closed_at ? <span className="jbt-chip" data-state="closed">Marked closed</span> : r.kind !== 'digest' && <span className="jbt-chip" data-state="posted">{r.mode === 'photo' ? 'Card' : 'Text'}</span>}
                </span>
                {r.message_id && !r.deleted_at && r.kind !== 'digest' && (
                  <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => setDel(r)} aria-label={`Delete the post for ${r.title || 'this job'} from the channel`}>
                    <Trash2 aria-hidden="true" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        <ConfirmDialog
          open={del != null}
          onOpenChange={(o) => !o && setDel(null)}
          title="Delete this post from the channel?"
          description={`“${del?.title || 'This job'}” is removed from the channel for everyone. You can send it again later.`}
          actionLabel="Delete post"
          onConfirm={async () => {
            if (del) await act(`delete:${del.opening_id}`, { action: 'delete', openingId: del.opening_id }, 'Deleted from the channel.')
            setDel(null)
          }}
        />
      </section>
    </>
  )
}

/* ── Automatic ───────────────────────────────────────────────────────────── */

/** Words typed with commas, saved on Enter or Save. */
function WordsField({ id, label, hint, value, onSave, busy }: { id: string; label: string; hint: string; value: string[]; onSave: (v: string) => void; busy: boolean }) {
  const [text, setText] = useState<string | null>(null)
  const shown = text ?? value.join(', ')
  const dirty = text != null && text !== value.join(', ')
  return (
    <div className="jbf-field">
      <label htmlFor={id}>{label}</label>
      <div className="jbt-words">
        <Input
          id={id}
          value={shown}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && dirty) {
              e.preventDefault()
              onSave(shown)
              setText(null)
            }
          }}
          placeholder={hint}
          aria-describedby={`${id}-h`}
          autoComplete="off"
        />
        <Button size="sm" variant="outline" disabled={!dirty || busy} onClick={() => { onSave(shown); setText(null) }}>Save</Button>
      </div>
      <small id={`${id}-h`} className="jbk-sub">Separate with commas. Empty means any.</small>
    </div>
  )
}

/** What automatic posting did, run by run, and what it posts next. */
function Activity({ s }: { s: TgStatus }) {
  const line = (r: TgStatus['runs'][number]) => {
    const did = [
      r.posted ? `posted ${r.posted}` : '',
      r.digest ? `round-up of ${r.digest}` : '',
      r.closed ? `${r.closed} marked closed` : '',
    ].filter(Boolean).join(' · ')
    return did || r.note || 'Nothing to post.'
  }
  return (
    <section className="jbk-part" aria-labelledby="jbt-act-h">
      <div className="jbk-part-head">
        <div>
          <h2 id="jbt-act-h">Activity</h2>
          <p>
            {s.enabled
              ? `Checks for new jobs every 10 minutes. ${s.lastAutoAt ? `Last check ${ago(s.lastAutoAt)}` : 'First check within 10 minutes'}${s.nextAutoAt && Date.parse(s.nextAutoAt) > Date.now() ? `, next at ${when(s.nextAutoAt)}` : ''}.`
              : 'Automatic posting is off. Turn it on below to post new jobs by themselves.'}
          </p>
        </div>
      </div>
      <div className="jbt-act">
        <div className="jbt-act-col">
          <h3 className="jbt-h3">Next to post <span className="jbk-sub jbt-inline">{nf.format(s.waiting)} new {s.waiting === 1 ? 'job matches' : 'jobs match'} your filters{s.newAll > s.waiting ? ` (${nf.format(s.newAll - s.waiting)} more left out by them)` : ''}</span></h3>
          {s.next.length === 0 ? (
            <p className="jbt-empty">Nothing new yet. New jobs appear here as the fetcher finds them, about every hour per company.</p>
          ) : (
            <ul className="jbt-rows">
              {s.next.map((x) => (
                <li key={x.id}>
                  <div className="jbt-row-main">
                    <a className="jbt-row-title" href={jobHref(x.id, x.title)} target="_blank" rel="noreferrer">{x.title}</a>
                    <span className="jbk-sub">{[x.company, x.exp, x.pay, x.place].filter(Boolean).join(' · ')}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="jbt-act-col">
          <h3 className="jbt-h3">Recent runs</h3>
          {s.runs.length === 0 ? (
            <p className="jbt-empty">No runs yet.</p>
          ) : (
            <ol className="jbt-runs">
              {s.runs.map((r) => (
                <li key={r.id} data-did={r.posted || r.digest ? '' : undefined}>
                  <span className="jbt-run-time">{when(r.at)}</span>
                  <span className="jbt-run-what">
                    {line(r)}
                    {r.trigger === 'now' && <span className="jbt-chip">Post now</span>}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  )
}

function AutoView({ s, save, busy }: { s: TgStatus; save: (key: string, body: object) => Promise<boolean>; busy: string | null }) {
  const toggleList = (list: string[], all: string[]) => (list.length === 0 || list.length === all.length ? [] : list)
  return (
    <>
      <Activity s={s} />
      <section className="jbk-part" aria-labelledby="jbt-auto-h">
        <div className="jbk-part-head">
          <div>
            <h2 id="jbt-auto-h">Automatic posting and its filters</h2>
            <p>Every 10 minutes, new jobs the site shows that match these filters are posted by themselves. Nothing older than when you switch it on, and never one job twice.</p>
          </div>
        </div>
        <SwitchField
          className="jbt-switch"
          label="Post new jobs automatically"
          description={s.enabled ? 'On.' : 'Off. You can still send jobs by hand.'}
          checked={s.enabled}
          disabled={!!busy}
          onCheckedChange={(v: boolean) => void save('enabled', { enabled: v })}
        />
        <SwitchField
          className="jbt-switch"
          label="Jobs in India only"
          description="Off posts jobs from every country."
          checked={s.india}
          disabled={!!busy}
          onCheckedChange={(v: boolean) => void save('india', { india: v })}
        />
        <div className="jbt-row">
          <span id="jbt-fam" className="jbt-label">Kinds of role <small>(none chosen means all)</small></span>
          <ToggleGroup multiple aria-labelledby="jbt-fam" value={s.families} onValueChange={(v: string[]) => void save('families', { families: toggleList(v, s.options.families.map((f) => f.id)) })} className="jbt-toggles">
            {s.options.families.map((f) => (
              <ToggleGroupItem key={f.id} value={f.id} variant="outline" size="sm">{f.label}</ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="jbt-row">
          <span id="jbt-lvl" className="jbt-label">Levels <small>(none chosen means all)</small></span>
          <ToggleGroup multiple aria-labelledby="jbt-lvl" value={s.levels} onValueChange={(v: string[]) => void save('levels', { levels: toggleList(v, s.options.levels) })} className="jbt-toggles">
            {s.options.levels.map((l) => (
              <ToggleGroupItem key={l} value={l} variant="outline" size="sm">{LEVEL_LABEL[l] ?? l}</ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="jbt-row">
          <span id="jbt-exp" className="jbt-label">Experience <small>(none chosen means all)</small></span>
          <ToggleGroup multiple aria-labelledby="jbt-exp" value={s.exp} onValueChange={(v: string[]) => void save('exp', { exp: v.length === s.options.exp.length ? [] : v })} className="jbt-toggles">
            {s.options.exp.map((b) => (
              <ToggleGroupItem key={b} value={b} variant="outline" size="sm">{EXP_LABEL[b] ?? b}</ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <div className="jbt-row">
          <span id="jbt-wp" className="jbt-label">Work mode <small>(none chosen means all)</small></span>
          <ToggleGroup multiple aria-labelledby="jbt-wp" value={s.workplaces} onValueChange={(v: string[]) => void save('workplaces', { workplaces: v.length === s.options.workplaces.length ? [] : v })} className="jbt-toggles">
            {s.options.workplaces.map((w) => (
              <ToggleGroupItem key={w} value={w} variant="outline" size="sm">{WORK_LABEL[w] ?? w}</ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        <SwitchField className="jbt-switch" label="Only jobs that state pay" description="Leaves out jobs whose company gives no CTC or stipend." checked={s.payOnly} disabled={!!busy} onCheckedChange={(v: boolean) => void save('payOnly', { payOnly: v })} />
        <div className="jbt-three">
          <label className="jbf-field">
            <span>Minimum CTC</span>
            <Dropdown value={String(s.ctcMin)} onChange={(e) => void save('ctcMin', { ctcMin: Number(e.target.value) })} aria-label="Minimum CTC">
              {CTC_MIN.map((n) => (
                <option key={n} value={String(n)}>{n ? `${n}+ LPA (stated in rupees)` : 'Any CTC'}</option>
              ))}
            </Dropdown>
          </label>
        </div>
        <div className="jbk-form-two">
          <WordsField id="jbt-cities" label="Cities" hint="Bengaluru, Hyderabad, Pune" value={s.cities} busy={!!busy} onSave={(v) => void save('cities', { cities: v })} />
          <WordsField id="jbt-inc" label="Must mention one of" hint="python, react, data" value={s.include} busy={!!busy} onSave={(v) => void save('include', { include: v })} />
          <WordsField id="jbt-exc" label="Leave out titles with" hint="senior, principal, director" value={s.exclude} busy={!!busy} onSave={(v) => void save('exclude', { exclude: v })} />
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

      <section className="jbk-part" aria-labelledby="jbt-look-h">
        <div className="jbk-part-head">
          <div>
            <h2 id="jbt-look-h">How a post looks</h2>
            <p>For automatic and hand-sent posts alike.</p>
          </div>
        </div>
        <div className="jbt-row">
          <span className="jbt-label">Style</span>
          <Segmented
            label="Post style"
            size="sm"
            value={s.style}
            onValueChange={(v) => void save('style', { style: v })}
            options={[
              { value: 'card', label: 'Picture card and details' },
              { value: 'text', label: 'Details only' },
            ]}
          />
        </div>
        <SwitchField className="jbt-switch" label="Hashtags" description="#Fresher #Bengaluru #Software #Company, so readers can search the channel." checked={s.hashtags} disabled={!!busy} onCheckedChange={(v: boolean) => void save('hashtags', { hashtags: v })} />
        <SwitchField className="jbt-switch" label="Mark closed jobs" description="When a job closes, its post is edited to say Closed and its Apply button goes." checked={s.markClosed} disabled={!!busy} onCheckedChange={(v: boolean) => void save('markClosed', { markClosed: v })} />
      </section>
    </>
  )
}

/* ── Bot and channel ─────────────────────────────────────────────────────── */

function BotView({ s, save, busy, setNote }: { s: TgStatus; save: (key: string, body: object) => Promise<boolean>; busy: string | null; setNote: (n: string) => void }) {
  const [token, setToken] = useState('')
  const [chatEdit, setChat] = useState<string | null>(null)
  const chat = chatEdit ?? s.chat
  return (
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
          <li>Make a channel (New channel → Public, for example <code>@nexoraguru_jobs</code>).</li>
          <li>In the channel: Settings → Administrators → Add admin → search your bot → keep “Post messages”, “Edit messages” and “Delete messages” on → Save.</li>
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
              setNote('Connected. Send a test post, then choose jobs in Send jobs or turn on automatic posting.')
            }
          })
        }}
      >
        <div className="jbf-field">
          <label htmlFor="jbt-token">Bot token</label>
          <Input id="jbt-token" type="password" autoComplete="off" value={token} onChange={(e) => setToken(e.target.value)} placeholder={s.tokenLast4 ? `Saved, ends in ${s.tokenLast4}` : '123456789:AA…'} aria-describedby="jbt-token-note" />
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
  )
}

/* ── The tab ─────────────────────────────────────────────────────────────── */

export function TelegramTab() {
  const st = useApi(() => api.get<TgStatus>('/api/jobs/admin/telegram'), [], { cacheKey: 'admin:jobs:telegram' })
  const s = st.data
  const [params, setParams] = useSearchParams()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [opened] = useState(() => Date.now())

  // While posts wait to go out, keep the counts fresh.
  const sending = !!s?.queue.some((x) => x.state === 'waiting' && Date.parse(x.send_at) <= opened + 60e3)
  useEffect(() => {
    if (!sending) return
    const t = setInterval(() => st.refetch(), 4000)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sending])

  const act = async (key: string, body: object, done?: string | ((r: { result?: { posted?: number; digest?: number; closed?: number } }) => string | null)) => {
    setBusy(key)
    setError(null)
    setNote(null)
    try {
      const r = await api.post<{ status: TgStatus; result?: { posted?: number; digest?: number; closed?: number } }>('/api/jobs/admin/telegram', body)
      st.setData(r.status)
      if (done) setNote(typeof done === 'string' ? done : done(r))
      return true
    } catch (e) {
      setError((e as Error).message || 'Something went wrong. Try again.')
      return false
    } finally {
      setBusy(null)
    }
  }
  const save = (key: string, body: object) => act(key, { action: 'save', ...body })

  if (st.error && !s) return <p className="jbk-error" role="alert">Couldn't load Telegram: {st.error}</p>
  if (!s) return <div className="jbk-skel" />

  const raw = params.get('tg') as View | null
  const view: View = !s.connected ? 'bot' : raw && ['send', 'queue', 'auto', 'bot'].includes(raw) ? raw : 'send'
  const setView = (v: View) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p)
        if (v === 'send') n.delete('tg')
        else n.set('tg', v)
        n.set('manual', '1')
        return n
      },
      { replace: true },
    )
  const waiting = s.queue.filter((x) => x.state === 'waiting').length
  // The manual tools open when asked (or when a link names one of them).
  const manual = !s.connected || params.get('manual') === '1' || !!raw
  const setManual = (on: boolean) =>
    setParams(
      (p) => {
        const n = new URLSearchParams(p)
        if (on) n.set('manual', '1')
        else {
          n.delete('manual')
          n.delete('tg')
        }
        return n
      },
      { replace: true },
    )
  const fetchAll = async () => {
    setBusy('fetch')
    setError(null)
    try {
      await api.post('/api/jobs/admin/fetch', { action: 'all' })
      setNote('Fetching every company now. New jobs show up within a few minutes; see the progress in Fetching.')
    } catch (e) {
      setError((e as Error).message || 'Could not start fetching.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <section className="jbt-top" aria-labelledby="jbt-now">
        <div className="jbt-top-main">
          <h2 id="jbt-now">Telegram channel</h2>
          {s.connected ? (
            <p className="jbt-top-line">
              <span className="jbk-dot" aria-hidden="true" data-live={s.enabled || undefined} />
              {s.chatTitle || s.chat} · {s.enabled ? 'automatic posting on' : 'automatic posting off'} · {nf.format(s.today)} posted today{waiting ? ` · ${nf.format(waiting)} waiting to send` : ''}
            </p>
          ) : (
            <p className="jbt-top-line">Connect your bot and channel to start. It takes about two minutes.</p>
          )}
        </div>
        {s.connected && (
          <div className="jbk-acts">
            {s.channel && (
              <Button size="sm" variant="ghost" render={<a href={s.channel} target="_blank" rel="noreferrer" />}>
                Open channel <ExternalLink aria-hidden="true" />
              </Button>
            )}
            <Button size="sm" variant={manual ? 'secondary' : 'outline'} aria-expanded={manual} aria-controls="jbt-manual" onClick={() => setManual(!manual)}>
              <SlidersHorizontal aria-hidden="true" /> {manual ? 'Hide manual tools' : 'Manual tools'}
            </Button>
          </div>
        )}
      </section>
      {s.lastError && (
        <p className="jbk-error" role="alert">
          Telegram refused a post {s.lastErrorAt ? ago(s.lastErrorAt) : ''}: {s.lastError}
          {!s.enabled && /bot|token|Unauthorized|Forbidden/i.test(s.lastError) && ' Fix the bot or channel in Manual tools → Bot and channel, then try again.'}
        </p>
      )}

      {s.connected && <AssistantPanel onChanged={() => st.refetch()} />}

      {manual && (
        <div id="jbt-manual" className="jbt-manual">
          {s.connected && (
            <section className="jbk-part" aria-labelledby="jbt-man-h">
              <div className="jbk-part-head">
                <div>
                  <h2 id="jbt-man-h">Manual tools</h2>
                  <p>Everything the assistant does, by hand.</p>
                </div>
                <div className="jbk-acts">
                  <Button size="sm" variant="ghost" disabled={!!busy} onClick={() => void fetchAll()}>
                    <RefreshCw aria-hidden="true" /> {busy === 'fetch' ? 'Starting…' : 'Fetch all jobs now'}
                  </Button>
                  <Button size="sm" variant="outline" disabled={!!busy} onClick={() => void act('test', { action: 'test' }, 'Test post sent. Check the channel.')}>
                    {busy === 'test' ? 'Sending…' : 'Send a test post'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!!busy}
                    onClick={() =>
                      void act('post', { action: 'post' }, (r) => {
                        const p = r.result?.posted ?? 0
                        const d = r.result?.digest ?? 0
                        if (p + d > 0) return `Posted ${p} new ${p === 1 ? 'job' : 'jobs'}${d ? ` and a round-up of ${d}` : ''}.`
                        return 'No new jobs since automatic posting started. To post jobs that were already on the site, choose them in Send jobs.'
                      })
                    }
                  >
                    <Send aria-hidden="true" /> {busy === 'post' ? 'Posting…' : 'Post new jobs now'}
                  </Button>
                </div>
              </div>
              {error && <p className="jbk-error" role="alert">{error}</p>}
              {note && <p className="jbt-note" role="status">{note}</p>}
              <dl className="jbk-stats">
                <div><dt>Posted today</dt><dd>{nf.format(s.today)}</dd></div>
                <div><dt>Waiting to send</dt><dd>{nf.format(waiting)}</dd></div>
                <div><dt>New, for automatic</dt><dd>{nf.format(s.waiting)}</dd></div>
                <div><dt>Automatic</dt><dd className="jbf-small">{s.enabled ? (s.lastAutoAt ? `On · checked ${ago(s.lastAutoAt)}` : 'On · first check soon') : 'Off'}</dd></div>
              </dl>
              <div className="jbt-views">
                <Segmented
                  label="Manual tools"
                  value={view}
                  onValueChange={setView}
                  options={[
                    { value: 'send', label: 'Send jobs' },
                    { value: 'queue', label: waiting ? `Queue and posted (${waiting})` : 'Queue and posted' },
                    { value: 'auto', label: 'Automatic' },
                    { value: 'bot', label: 'Bot and channel' },
                  ]}
                />
              </div>
            </section>
          )}
          {!s.connected && error && <p className="jbk-error" role="alert">{error}</p>}
          {!s.connected && note && <p className="jbt-note" role="status">{note}</p>}
          {view === 'send' ? (
            <SendView
              s={s}
              onSent={(next, n) => {
                st.setData(next)
                setError(null)
                setNote(n)
              }}
            />
          ) : view === 'queue' ? (
            <QueueView s={s} act={act} busy={busy} />
          ) : view === 'auto' ? (
            <AutoView s={s} save={save} busy={busy} />
          ) : (
            <BotView s={s} save={save} busy={busy} setNote={setNote} />
          )}
        </div>
      )}
    </>
  )
}
