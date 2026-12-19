/*
  The chat list's parts under Nexora Ink (docs/redesign/05 §8.1): the header
  row (Messages, New chat, the ⋯ menu that now holds sound, notifications,
  starred messages and who can message you), the one-line alerts notice that
  replaces the old "Notifications blocked" pill, and row R1 with its menu.
*/
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BellOff, MoreHorizontal, PenSquare, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Avatar } from '@/components/ui'
import { Button } from '@/components/sc/button'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { cn } from '@/lib/utils'
import { alertSoundOn, setAlertSound } from './sound'
import type { usePush } from './usePush'
import type { RowPreview } from './chatList'
import { listTime, nameOf, otherOf, titleOf, type Conversation, type People } from './types'

const ALERTS_HIDDEN = 'nexora:chat-alerts-hidden'
const hiddenAlerts = () => {
  try {
    return localStorage.getItem(ALERTS_HIDDEN) === '1'
  } catch {
    return false
  }
}

export function ListHead({ onNew, onSettings, push }: { onNew: () => void; onSettings: () => void; push: ReturnType<typeof usePush> }) {
  const [sound, setSound] = useState(alertSoundOn)
  return (
    <div className="chat-side-head">
      <h2 className="chat-ink-title">Messages</h2>
      <span className="chat-ink-head-acts">
        <Button variant="ghost" size="icon-sm" aria-label="New chat" title="New chat (Alt+N)" onClick={onNew}>
          <Icon icon={PenSquare} size={16} />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Message settings" />}>
            <Icon icon={MoreHorizontal} size={16} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuCheckboxItem
              checked={sound}
              onCheckedChange={(on) => {
                setSound(on)
                setAlertSound(on)
              }}
            >
              Sound for new messages
            </DropdownMenuCheckboxItem>
            {push.push && push.push !== 'unsupported' && (
              <DropdownMenuCheckboxItem checked={push.push === 'on'} disabled={push.busy || push.push === 'denied'} onCheckedChange={() => void push.toggle()}>
                {push.push === 'denied' ? 'Notifications blocked in this browser' : 'Notifications on this device'}
              </DropdownMenuCheckboxItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link to="/saved?tab=messages" />}>Starred messages</DropdownMenuItem>
            <DropdownMenuItem onClick={onSettings}>Who can message you</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </span>
    </div>
  )
}

/** "Alerts are off in this browser. Turn on" — one line, dismissible (05 §8.1). */
export function AlertsRow({ push }: { push: ReturnType<typeof usePush> }) {
  const [hidden, setHidden] = useState(hiddenAlerts)
  if (hidden || !push.push || push.push === 'on' || push.push === 'unsupported') return null
  const hide = () => {
    setHidden(true)
    try {
      localStorage.setItem(ALERTS_HIDDEN, '1')
    } catch {
      /* private window */
    }
  }
  return (
    <p className="chat-alerts" role="status">
      <Icon icon={BellOff} size={16} />
      <span className="min-w-0 flex-1">
        {push.push === 'denied' ? (
          'Alerts are blocked in this browser. Allow them from the address bar.'
        ) : (
          <>
            Alerts are off in this browser.{' '}
            <button type="button" className="chat-link-btn" disabled={push.busy} onClick={() => void push.toggle()}>
              Turn on
            </button>
          </>
        )}
      </span>
      <button type="button" className="chat-alerts-x" aria-label="Hide this notice" onClick={hide}>
        <Icon icon={X} size={16} />
      </button>
    </p>
  )
}

export function ChatRow({
  c,
  me,
  people,
  open,
  preview,
  onOpen,
  onMarkRead,
  onMute,
  onArchive,
}: {
  c: Conversation
  me: string
  people: People
  open: boolean
  preview: RowPreview
  onOpen: () => void
  onMarkRead: () => void
  onMute: (muted: boolean) => void
  onArchive: (archived: boolean) => void
}) {
  const other = otherOf(c, me)
  const p = other ? people[other] : null
  const title = titleOf(c, me, people)
  const unread = c.unread ?? 0
  return (
    <li className={cn('chat-row', open && 'is-open', unread > 0 && 'is-unread')}>
      <button
        type="button"
        aria-current={open ? 'true' : undefined}
        className="chat-row-main"
        onClick={onOpen}
      >
        {other ? (
          <Avatar size="md" seed={other} avatar={p?.avatar} src={p?.avatar_url} name={nameOf(people, other)} online={p?.status === 'online'} />
        ) : (
          <span className="chat-group-badge is-lg" aria-hidden="true">
            {(c.title || 'G').slice(0, 1).toLocaleUpperCase()}
          </span>
        )}
        {/* The visible words are the button's name (WCAG 2.5.3); the icons' meaning is added for screen readers. */}
        <span className="chat-row-text">
          <span className="chat-row-top">
            <span className="chat-row-name">{title}</span>
            <span className="sr-only">, </span>
            <span className="chat-row-time tnum">{listTime(c.last?.createdAt ?? c.lastMessageAt)}</span>
            <span className="sr-only">: </span>
          </span>
          <span className="chat-row-bottom">
            <span className={cn('chat-row-preview', `is-${preview.tone}`)}>{preview.text}</span>
            {c.muted && (
              <>
                <Icon icon={BellOff} size={16} className="chat-row-muted" />
                <span className="sr-only">, muted</span>
              </>
            )}
            {unread > 0 && (
              <>
                <span className="sr-only">, </span>
                <span className="chat-row-count tnum">{unread > 99 ? '99+' : unread}</span>
                <span className="sr-only"> unread</span>
              </>
            )}
          </span>
        </span>
      </button>
      {!c.request && (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" className="chat-row-more" aria-label={`More for ${title}`} />}>
            <Icon icon={MoreHorizontal} size={16} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {unread > 0 && <DropdownMenuItem onClick={onMarkRead}>Mark as read</DropdownMenuItem>}
            <DropdownMenuItem onClick={() => onMute(!c.muted)}>{c.muted ? 'Unmute' : 'Mute'}</DropdownMenuItem>
            <DropdownMenuItem onClick={() => onArchive(!c.archived)}>{c.archived ? 'Move back to chats' : 'Archive'}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </li>
  )
}

export function ListSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <ul className="chat-skel" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="chat-skel-row">
          <span className="chat-skel-av" />
          <span className="chat-skel-lines">
            <span style={{ inlineSize: `${50 + ((i * 17) % 35)}%` }} />
            <span style={{ inlineSize: `${70 + ((i * 11) % 25)}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}
