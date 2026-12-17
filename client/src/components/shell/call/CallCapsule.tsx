/*
  The ongoing-call capsule (docs/redesign/02-shell.md §12; Apple's Live
  Activities rules): while you are in a Live call and look at another page,
  the top bar's centre shows it in one glance — a green dot (in a call is a
  state), the room, the time, and one control, mute. The capsule itself is a
  link back to the room. The ⌄ opens the rest: who is talking, camera,
  Return and Leave.

  Reads the live session (live/activeCall.ts, live/session.ts) without
  changing it. The old call bar (components/live/OngoingCall.tsx) stays
  mounted under Ink but hidden, because it keeps everyone's voice playing.
*/
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/sc/popover'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { ChevronDown, Mic, MicOff, PhoneOff, Video, VideoOff } from '@/components/icon/lucide'
import { setActiveCall, useActiveCall } from '@/live/activeCall'
import { useLive, type LiveSession } from '@/live/session'

function clock(ms: number): string {
  const t = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(t / 3600)
  const m = Math.floor((t % 3600) / 60)
  const s = String(t % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

function minutes(ms: number): string {
  const m = Math.max(0, Math.round(ms / 60_000))
  return m === 1 ? '1 minute' : `${m} minutes`
}

export function CallCapsule({ phone = false }: { phone?: boolean }) {
  const call = useActiveCall()
  const { pathname } = useLocation()
  if (!call || pathname === `/live/${call.code}`) return null
  return <Capsule key={call.code} session={call.session} code={call.code} title={call.title} phone={phone} />
}

function Capsule({ session, code, title, phone }: { session: LiveSession; code: string; title: string; phone: boolean }) {
  const s = useLive(session)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])
  const reconnecting = s.phase === 'reconnecting'
  const elapsed = s.joinedAt ? now - s.joinedAt : 0
  const short = title.length > 20 ? `${title.slice(0, 19)}…` : title
  const talking = Object.keys(s.speaking)
    .map((id) => (id === s.self?.peerId ? 'You' : s.peers[id]?.name))
    .filter(Boolean)
  const sharing = s.screens.length > 0
  const to = `/live/${code}`
  const mute = (
    <button type="button" className="cc-mute" onClick={() => session.setMic(!s.mic)} aria-pressed={!s.mic} aria-label={s.mic ? 'Mute' : 'Unmute'} aria-keyshortcuts="Meta+D Control+D" title={s.mic ? 'Mute (⌘D)' : 'Unmute (⌘D)'}>
      <Icon icon={s.mic ? Mic : MicOff} size={16} />
    </button>
  )
  return (
    <div className="cc" role="group" aria-label={`Ongoing call: ${title}`} data-phone={phone || undefined} data-warn={reconnecting || undefined}>
      <Link to={to} className="cc-main" title={`Return to ${title}, ${minutes(elapsed)}`}>
        <span className="cc-dot" aria-hidden="true" />
        <span className="sr-only">Return to </span>
        <span className="cc-title">{short}</span>
        <span className="cc-time">{reconnecting ? 'Reconnecting…' : sharing ? `Sharing · ${clock(elapsed)}` : clock(elapsed)}</span>
      </Link>
      {mute}
      <Popover>
        <PopoverTrigger className="cc-more" aria-label="More call controls">
          <Icon icon={ChevronDown} size={16} />
        </PopoverTrigger>
        <PopoverContent align="center" className="cc-card">
          <div className="cc-card-head">
            <strong>{title}</strong>
            <span className="cc-time">{clock(elapsed)}</span>
          </div>
          <p className="cc-card-line">{talking.length ? `${talking.slice(0, 2).join(' and ')} ${talking.length === 1 && talking[0] !== 'You' ? 'is' : 'are'} speaking` : `${Object.keys(s.peers).length + 1} in the call`}</p>
          <div className="cc-card-acts">
            <Button variant="outline" size="sm" onClick={() => session.setMic(!s.mic)} aria-pressed={!s.mic}>
              <Icon icon={s.mic ? Mic : MicOff} size={16} />
              {s.mic ? 'Mute' : 'Unmute'}
            </Button>
            <Button variant="outline" size="sm" onClick={() => void session.setCam(!s.cam)} aria-pressed={s.cam}>
              <Icon icon={s.cam ? Video : VideoOff} size={16} />
              {s.cam ? 'Camera off' : 'Camera on'}
            </Button>
            <Button size="sm" render={<Link to={to} />} autoFocus>
              Return
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="cc-leave"
              onClick={() => {
                session.leave()
                setActiveCall(null)
              }}
            >
              <Icon icon={PhoneOff} size={16} />
              Leave
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
