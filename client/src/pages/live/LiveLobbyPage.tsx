/*
  /live — study together. Laid out after Google Meet's start page (research:
  docs/redesign/polish/research/live.md): start in one tap, or join with a
  code beside it; then the rooms that are live now, rooms you were invited to
  and your recent rooms. Built with the Ink kit (PageHeader, pm-card, the Live
  area colour); the room engine is unchanged.
*/
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Link2, Mic, Presentation, Radio, SlidersHorizontal, Users, Video, type LucideIcon } from 'lucide-react'
import { PageHeader } from '@/components/page/PageHeader'
import { Illustrated } from '@/components/page/Illustrated'
import { Section } from '@/components/ink/premium'
import { Button } from '@/components/sc/button'
import { PersonAvatar } from '@/components/sc/avatar'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { useApi } from '@/hooks/useApi'
import { codeFrom, liveApi, type LiveMode, type LiveRoom, type Visibility } from '@/live/api'
import './lobby-ink.css'

const VIS: { id: Visibility; label: string; hint: string }[] = [
  { id: 'link', label: 'Anyone with the link', hint: 'Share the link with your group.' },
  { id: 'public', label: 'Listed on Live', hint: 'Any member can find it and join.' },
  { id: 'invite', label: 'Ask to join', hint: 'People wait until you let them in.' },
]

type Kind = 'room' | 'lecture'
interface Start {
  mode: LiveMode
  kind: Kind
  visibility: Visibility
  title?: string
}

/** The rooms a tap starts, with sensible defaults (Meet's "instant meeting"); "More options" opens the form. */
const QUICK: { id: string; icon: LucideIcon; title: string; line: string; start: Start }[] = [
  { id: 'video', icon: Video, title: 'Study room', line: 'Cameras on. Talk a problem through and share screens.', start: { mode: 'video', kind: 'room', visibility: 'link' } },
  { id: 'voice', icon: Mic, title: 'Voice room', line: 'Just voices, for a quick doubt session.', start: { mode: 'voice', kind: 'room', visibility: 'link' } },
  { id: 'lecture', icon: Presentation, title: 'Live lecture', line: 'You teach, others watch, chat and raise a hand.', start: { mode: 'video', kind: 'lecture', visibility: 'public' } },
]

/** Start a room and open it; a lecture opens with the tablet QR ready (scan it and the board is live). */
function useStart() {
  const navigate = useNavigate()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const start = async (id: string, s: Start) => {
    setBusy(id)
    setError(null)
    try {
      const room = await liveApi.create({ title: s.title ?? '', mode: s.mode, visibility: s.visibility, kind: s.kind })
      navigate(s.kind === 'lecture' ? `/live/${room.code}?teach=1` : `/live/${room.code}`)
    } catch (e) {
      setError(`Couldn't start the room. ${(e as Error).message}`)
      setBusy(null)
    }
  }
  return { start, busy, error }
}

export default function LiveLobbyPage() {
  const rooms = useApi(() => liveApi.list(), [], { cacheKey: 'live:rooms' })
  const cfg = useApi(() => liveApi.config(), [], { cacheKey: 'live:config' })
  const [more, setMore] = useState(false)
  const { start, busy, error } = useStart()
  // Live now changes by the minute.
  const { refetch } = rooms
  useEffect(() => {
    const id = window.setInterval(refetch, 20_000)
    return () => window.clearInterval(id)
  }, [refetch])

  const live = rooms.data?.live ?? []
  const invited = rooms.data?.invited ?? []
  const mine = (rooms.data?.mine ?? []).filter((r) => !live.some((l) => l.code === r.code)).slice(0, 6)
  const fact = rooms.loading ? undefined : live.length ? `${live.length} ${live.length === 1 ? 'room' : 'rooms'} live now` : 'Study together: video, voice or a lecture'

  return (
    <div className="lvx">
      <PageHeader title="Live" fact={fact} primary={<Button onClick={() => void start('video', QUICK[0].start)} disabled={!!busy}>{busy === 'video' ? 'Starting…' : 'Start a room'}</Button>} />

      <section className="lvx-start" aria-labelledby="lvx-start-h">
        <h2 id="lvx-start-h" className="sr-only">
          Start or join
        </h2>
        <ul className="lvx-quick">
          {QUICK.map((q) => (
            <li key={q.id}>
              <button type="button" className="pm-card lvx-tile" onClick={() => void start(q.id, q.start)} disabled={!!busy} aria-describedby={`lvx-q-${q.id}`}>
                <span className="pm-tile" data-size="sm" aria-hidden="true">
                  <q.icon className="size-4" />
                </span>
                <span className="lvx-tile-title">{busy === q.id ? 'Starting…' : q.title}</span>
                <span className="lvx-tile-line" id={`lvx-q-${q.id}`}>
                  {q.line}
                </span>
              </button>
            </li>
          ))}
          <li>
            <button type="button" className="pm-card lvx-tile lvx-tile-more" onClick={() => setMore(true)} disabled={!!busy}>
              <span className="pm-tile" data-size="sm" aria-hidden="true">
                <SlidersHorizontal className="size-4" />
              </span>
              <span className="lvx-tile-title">More options</span>
              <span className="lvx-tile-line">Name it, and choose who can join.</span>
            </button>
          </li>
        </ul>
        {error && (
          <p className="lvx-error" role="alert">
            {error}
          </p>
        )}
        <JoinWithCode />
      </section>

      {invited.length > 0 && (
        <Section title="Invited" line="Rooms friends asked you to join.">
          <ul className="pm-grid lvx-rooms" data-cols="3">
            {invited.map((r) => (
              <RoomCard key={r.code} r={r} live />
            ))}
          </ul>
        </Section>
      )}

      <Section title="Live now" line={live.length ? 'Public rooms you can walk into.' : undefined}>
        {rooms.loading && !rooms.data ? (
          <ul className="pm-grid lvx-rooms" data-cols="3" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <li key={i} className="pm-card lvx-room-wait" aria-hidden="true" />
            ))}
          </ul>
        ) : live.length ? (
          <ul className="pm-grid lvx-rooms" data-cols="3">
            {live.map((r) => (
              <RoomCard key={r.code} r={r} live />
            ))}
          </ul>
        ) : (
          <div className="pm-card lvx-empty">
            <Illustrated scene="live" as="h3" title="No public rooms right now" text="Start one and choose “Listed on Live” so others can find it, or share the link with your group." />
          </div>
        )}
      </Section>

      {mine.length > 0 && (
        <Section title="Your recent rooms" line="Open one again with the same link.">
          <ul className="pm-grid lvx-rooms" data-cols="3">
            {mine.map((r) => (
              <RoomCard key={r.code} r={r} />
            ))}
          </ul>
        </Section>
      )}

      {cfg.data && (
        <p className="lvx-foot">
          {cfg.data.transport !== 'mesh'
            ? `Rooms go through the NexoraGuru video server and hold up to ${cfg.data.maxDevices} devices.`
            : `Rooms connect devices to each other directly and hold up to ${cfg.data.maxDevices} devices.`}
        </p>
      )}

      <CreateDialog open={more} onClose={() => setMore(false)} />
    </div>
  )
}

function JoinWithCode() {
  const [code, setCode] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const navigate = useNavigate()
  return (
    <form
      className="lvx-join"
      onSubmit={(e) => {
        e.preventDefault()
        const c = codeFrom(code)
        if (!c) return setErr('Type a code like abc-defg-hij, or paste the link.')
        navigate(`/live/${c}`)
      }}
    >
      <label className="lvx-join-field" htmlFor="lvx-code">
        <Link2 className="size-4" aria-hidden="true" />
        <span className="sr-only">Room code or link</span>
        <input
          id="lvx-code"
          value={code}
          onChange={(e) => {
            setCode(e.target.value)
            setErr(null)
          }}
          placeholder="Have a code? Type it or paste the link"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={!!err}
          aria-describedby={err ? 'lvx-code-err' : undefined}
        />
      </label>
      <Button type="submit" variant="outline" disabled={!code.trim()}>
        Join
      </Button>
      {err && (
        <p id="lvx-code-err" className="lvx-error" role="alert">
          {err}
        </p>
      )}
    </form>
  )
}

function kindOf(r: LiveRoom): { icon: LucideIcon; label: string } {
  if (r.kind === 'lecture') return { icon: Presentation, label: 'Lecture' }
  if (r.isCall) return { icon: Users, label: 'Call' }
  return r.mode === 'voice' ? { icon: Radio, label: 'Voice' } : { icon: Video, label: 'Video' }
}

function RoomCard({ r, live = false }: { r: LiveRoom; live?: boolean }) {
  const ended = !!r.endedAt
  const k = kindOf(r)
  const people = r.people ?? 0
  const faces = r.faces ?? []
  return (
    <li>
      <Link to={`/live/${r.code}`} className="pm-card lvx-room" data-ended={ended || undefined}>
        <span className="lvx-room-top">
          <span className="lvx-room-kind">
            <k.icon className="size-3.5" aria-hidden="true" /> {k.label}
          </span>
          {live && people > 0 ? (
            <span className="lvx-room-live">
              <span className="lvx-dot" aria-hidden="true" /> {people} {r.kind === 'lecture' ? 'watching' : 'in the room'}
            </span>
          ) : (
            <span className="lvx-room-when">{ended ? 'Ended' : new Date(r.createdAt).toLocaleDateString([], { day: 'numeric', month: 'short' })}</span>
          )}
        </span>
        <span className="lvx-room-title">{r.title}</span>
        {r.about && <span className="lvx-room-about">{r.about.title}</span>}
        <span className="lvx-room-foot">
          {faces.length > 0 ? (
            <span className="lvx-faces" aria-label={`In the room: ${faces.map((f) => f.name).join(', ')}`}>
              {faces.slice(0, 5).map((f) => (
                <PersonAvatar key={f.username} name={f.name} src={f.avatarUrl || f.avatar} id={f.username} size="sm" decorative />
              ))}
            </span>
          ) : (
            <span />
          )}
          <span className="lvx-room-go">
            {live ? 'Join' : 'Open'} <ArrowRight className="size-3.5" aria-hidden="true" />
          </span>
        </span>
      </Link>
    </li>
  )
}

function CreateDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState('')
  const [mode, setMode] = useState<LiveMode>('video')
  const [vis, setVis] = useState<Visibility>('link')
  const [kind, setKind] = useState<Kind>('room')
  const { start, busy, error } = useStart()
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()} guard={false}>
      <DialogContent className="lvx-dialog">
        <DialogHeader>
          <DialogTitle>Start a room</DialogTitle>
          <DialogDescription>You are the host: you can mute, spotlight, lock the room and let people in.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <form
            className="lvx-form"
            onSubmit={(e) => {
              e.preventDefault()
              void start('form', { title, mode, visibility: vis, kind })
            }}
          >
            <label className="lvx-field">
              <span className="lvx-label">Name</span>
              <input className="lvx-input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="Graphs revision, DP doubts…" autoFocus />
            </label>
            <Choices
              legend="What"
              value={kind}
              onChange={(v) => {
                setKind(v)
                if (v === 'lecture') setVis('public')
              }}
              options={[
                { id: 'room', label: 'Study room', hint: 'Everyone can talk, share and write.', icon: Users },
                { id: 'lecture', label: 'Live lecture', hint: 'You teach, from this computer or your tablet’s board; everyone else watches, chats and raises a hand.', icon: Presentation },
              ]}
            />
            <Choices
              legend="Kind"
              row
              value={mode}
              onChange={setMode}
              options={[
                { id: 'video', label: 'Video', icon: Video },
                { id: 'voice', label: 'Voice only', icon: Radio },
              ]}
            />
            <Choices legend="Who can join" value={vis} onChange={setVis} options={VIS.map((v) => ({ id: v.id, label: v.label, hint: v.hint, icon: Users }))} />
            {error && (
              <p className="lvx-error" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" disabled={!!busy} className="lvx-submit">
              {busy ? 'Starting…' : kind === 'lecture' ? 'Start the lecture' : 'Start the room'}
            </Button>
          </form>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

function Choices<T extends string>({ legend, value, onChange, options, row = false }: { legend: string; value: T; onChange: (v: T) => void; options: { id: T; label: string; hint?: string; icon: LucideIcon }[]; row?: boolean }) {
  const name = `lvx-${legend.toLowerCase().replace(/\s+/g, '-')}`
  return (
    <fieldset className="lvx-field">
      <legend className="lvx-label">{legend}</legend>
      <div className="lvx-choices" data-row={row || undefined}>
        {options.map((o) => (
          <label key={o.id} className="lvx-choice" data-on={value === o.id || undefined}>
            <input type="radio" name={name} value={o.id} checked={value === o.id} onChange={() => onChange(o.id)} className="sr-only" />
            <o.icon className="size-4 shrink-0" aria-hidden="true" />
            <span>
              <span className="lvx-choice-label">{o.label}</span>
              {o.hint && <span className="lvx-choice-hint">{o.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
