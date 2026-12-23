/*
  Telegram posts, shared by Admin → Jobs → Telegram and a job's own page
  (staff only): the post as the channel will show it (the picture card, the
  caption, the buttons), and the dialog that sends one job now or at a time.
  The server writes the caption (src/jobs/telegram.js) with every value
  escaped; TgText draws only its b, s, i and a tags.
  Built from the site's kit (shadcn/ui on Base UI, MIT): Button, Checkbox,
  Dialog, Input, Segmented.
*/
import { Fragment, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, ExternalLink, Send } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { Checkbox } from '@/components/sc/checkbox'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { Input } from '@/components/sc/input'
import { Segmented } from '@/components/sc/segmented'
import { useApi } from '@/hooks/useApi'
import { api, apiUrl } from '@/lib/api'
import './jobs-admin-ink.css'

export interface TgPreview {
  id: number
  title: string
  company: string
  style: 'card' | 'text'
  caption: string
  buttons: { text: string; url: string }[][]
  visible: boolean
  connected: boolean
  channel: string | null
  posted: string | null
  queued: string | null
}

export const when = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })

/** A local date-time for <input type="datetime-local">, an hour from now, on the quarter hour. */
export function soon(): string {
  const d = new Date(Date.now() + 3600e3)
  d.setMinutes(Math.ceil(d.getMinutes() / 15) * 15, 0, 0)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}

/** Telegram's HTML (b, s, i, a only; written by our server with every value escaped) as React. */
export function TgText({ html }: { html: string }) {
  const decode = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  const parts: ReactNode[] = []
  const re = /<(b|s|i)>([\s\S]*?)<\/\1>|<a href="([^"]*)">([\s\S]*?)<\/a>/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(html))) {
    if (m.index > last) parts.push(decode(html.slice(last, m.index)))
    if (m[1] === 'b') parts.push(<strong key={k++}>{decode(m[2])}</strong>)
    else if (m[1] === 's') parts.push(<s key={k++}>{decode(m[2])}</s>)
    else if (m[1] === 'i') parts.push(<em key={k++}>{decode(m[2])}</em>)
    else parts.push(<a key={k++} href={decode(m[3])} target="_blank" rel="noreferrer">{decode(m[4])}</a>)
    last = m.index + m[0].length
  }
  if (last < html.length) parts.push(decode(html.slice(last)))
  return (
    <>
      {parts.map((p, i) =>
        typeof p === 'string' ? (
          <Fragment key={`t${i}`}>{p.split(/(#[A-Za-z][A-Za-z0-9_]*)/g).map((x, j) => (x.startsWith('#') ? <span key={j} className="jbt-tag">{x}</span> : x))}</Fragment>
        ) : (
          p
        ),
      )}
    </>
  )
}

/** The picture card, faded in once drawn (the server draws it on request). */
function CardImage({ id }: { id: number }) {
  const [loaded, setLoaded] = useState(false)
  return (
    <div className="jbt-bubble-img" data-loaded={loaded || undefined}>
      <img src={apiUrl(`/api/jobs/admin/telegram/card/${id}.png`)} alt="The job's picture card" width={1200} height={630} onLoad={() => setLoaded(true)} />
    </div>
  )
}

/** One post as the channel shows it. */
export function PostBubble({ pv }: { pv: TgPreview }) {
  return (
    <div className="jbt-bubble-wrap">
      <div className="jbt-bubble">
        {pv.style === 'card' && <CardImage key={pv.id} id={pv.id} />}
        <div className="jbt-bubble-text">
          <TgText html={pv.caption} />
        </div>
      </div>
      <div className="jbt-bubble-btns">
        {pv.buttons.map((row, i) => (
          <div key={i}>
            {row.map((b) => (
              <a key={b.text} href={b.url} target="_blank" rel="noreferrer">
                {b.text} <ExternalLink aria-hidden="true" />
              </a>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** The preview alone (Admin → Telegram → Send jobs → Preview). */
export function PostPreview({ id, onClose }: { id: number | null; onClose: () => void }) {
  const pv = useApi(() => (id ? api.get<TgPreview>(`/api/jobs/admin/telegram/preview/${id}`) : Promise.resolve(null)), [id])
  return (
    <Dialog open={id != null} onOpenChange={(o) => !o && onClose()} guard={false}>
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>Post preview</DialogTitle>
          <DialogDescription>What the channel will show for this job.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          {pv.error ? (
            <p className="jbk-error" role="alert">{pv.error}</p>
          ) : !pv.data ? (
            <div className="jbk-skel" />
          ) : (
            <>
              {!pv.data.visible && <p className="jbk-error">This job is no longer open on the site, so it won't be sent.</p>}
              <PostBubble pv={pv.data} />
            </>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Post one job to Telegram (a job's own page, staff only): the preview, then
 * Send now or Schedule. Tells plainly when it was posted or waits already.
 */
export function PostJobDialog({ id, open, onOpenChange }: { id: number; open: boolean; onOpenChange: (v: boolean) => void }) {
  const pv = useApi(() => (open ? api.get<TgPreview>(`/api/jobs/admin/telegram/preview/${id}`) : Promise.resolve(null)), [id, open])
  const [mode, setMode] = useState<'now' | 'later'>('now')
  const [at, setAt] = useState(soon)
  const [again, setAgain] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const d = pv.data

  const send = async () => {
    setBusy(true)
    setError(null)
    try {
      const at2 = mode === 'later' ? new Date(at).toISOString() : null
      const r = await api.post<{ result: { added: number; skipped: { why: string }[] } }>('/api/jobs/admin/telegram', { action: 'send', ids: [id], at: at2, again })
      if (r.result.added) setDone(mode === 'later' ? `Scheduled for ${when(at2!)}.` : 'Sending now. It appears in the channel in a few seconds.')
      else setError(`Not sent: ${r.result.skipped[0]?.why || 'try again'}.`)
      pv.refetch()
    } catch (e) {
      setError((e as Error).message || 'Could not send. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o)
        if (!o) {
          setDone(null)
          setError(null)
        }
      }}
      guard={false}
    >
      <DialogContent size="md">
        <DialogHeader>
          <DialogTitle>Post to Telegram</DialogTitle>
          <DialogDescription>{d?.channel ? `To ${d.channel}. ` : ''}This is how the post will look.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          {pv.error ? (
            <p className="jbk-error" role="alert">{pv.error}</p>
          ) : !d ? (
            <div className="jbk-skel" />
          ) : !d.connected ? (
            <p className="jbt-empty">
              Telegram isn't connected yet. <Link to="/admin/jobs?tab=telegram&tg=bot">Connect a bot and channel</Link> first.
            </p>
          ) : (
            <div className="jbt-post">
              {!d.visible && <p className="jbk-error">This job is closed or hidden on the site, so it can't be posted.</p>}
              {(d.posted || d.queued) && (
                <p className="jbt-post-state">
                  {d.queued ? `Waiting to send: ${when(d.queued)}.` : `Already posted ${when(d.posted!)}.`}
                </p>
              )}
              <PostBubble pv={d} />
              {done && <p className="jbt-note" role="status">{done}</p>}
              {error && <p className="jbk-error" role="alert">{error}</p>}
            </div>
          )}
        </DialogBody>
        {d?.connected && d.visible && !d.queued && !done && (
          <DialogFooter className="jbt-post-foot">
            <div className="jbt-post-opts">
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
              {mode === 'later' && <Input type="datetime-local" value={at} onChange={(e) => setAt(e.target.value)} aria-label="Send at" className="jbt-when" />}
              {d.posted && (
                <label className="jbt-check">
                  <Checkbox checked={again} onCheckedChange={(v) => setAgain(!!v)} />
                  Post it again
                </label>
              )}
            </div>
            <Button disabled={busy || (!!d.posted && !again) || (mode === 'later' && !at)} onClick={() => void send()}>
              {mode === 'later' ? <CalendarClock aria-hidden="true" /> : <Send aria-hidden="true" />}
              {busy ? 'Adding…' : mode === 'later' ? 'Schedule post' : 'Send to Telegram'}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
