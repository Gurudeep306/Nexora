/*
  The Inbox in the right panel, its bell, and the /inbox page (docs/redesign/
  02-shell.md §9). Priority and All are tabs; Snoozed and Done are filters in
  "⋯" with Mark all read and the density switch. Unread messages and
  friend requests, which live elsewhere, show as one line each at the top.
  The bell is a quiet icon button: a 6px ink dot when something in Priority
  is unread, the count only in its name ("Inbox, 3 new"). No red bubble.
*/
import { useEffect, useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { DropdownMenuCheckboxItem, DropdownMenuItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator } from '@/components/sc/dropdown-menu'
import { Skeleton } from '@/components/sc/skeleton'
import { Icon } from '@/components/icon/Icon'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { useSocket } from '@/lib/socket'
import { useChatUnread } from '@/components/social/useChatUnread'
import { RightPanel } from '../panels/RightPanel'
import { setDevice, useShell } from '../shellStore'
import { InboxList } from './InboxList'
import { useInbox, type InboxView } from './useInbox'

const DENSE_KEY = 'nexora:inbox-dense'
const readDense = () => {
  try {
    return localStorage.getItem(DENSE_KEY) === '1'
  } catch {
    return false
  }
}

/** Friend requests waiting on you (they are answered on the Friends tab). */
function useFriendRequests(username: string | undefined) {
  const socket = useSocket()
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!username) return
    let live = true
    const load = () =>
      api
        .get<{ incoming?: unknown[] }>(`/api/friends/${encodeURIComponent(username)}/requests`)
        .then((r) => live && setN(r.incoming?.length ?? 0))
        .catch(() => {})
    load()
    socket?.on('friend-request-received', load)
    return () => {
      live = false
      socket?.off('friend-request-received', load)
    }
  }, [username, socket])
  return n
}

/** The Inbox's content and its ⋯ menu, for the panel and the /inbox page. */
export function useInboxBody({ onNavigate, page = false }: { onNavigate?: () => void; page?: boolean }) {
  const { user } = useAuth()
  const socket = useSocket()
  const [tab, setTab] = useState<'priority' | 'all'>('priority')
  const [filter, setFilter] = useState<'none' | 'snoozed' | 'cleared'>('none')
  const [dense, setDense] = useState(readDense)
  const view: InboxView = filter === 'none' ? tab : filter
  const inbox = useInbox(view, true)
  const chats = useChatUnread(user?.username ?? '', socket)
  const friends = useFriendRequests(user?.username)
  const tabsId = useId()

  const menu = (
    <>
      <DropdownMenuItem onClick={() => void inbox.readAll()}>Mark all read</DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuRadioGroup value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <DropdownMenuRadioItem value="none" closeOnClick>Inbox</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="snoozed" closeOnClick>Snoozed</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="cleared" closeOnClick>Done (kept 30 days)</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSeparator />
      <DropdownMenuCheckboxItem
        checked={dense}
        onCheckedChange={(on) => {
          setDense(!!on)
          try {
            localStorage.setItem(DENSE_KEY, on ? '1' : '0')
          } catch {
            /* this visit only */
          }
        }}
      >
        Dense rows
      </DropdownMenuCheckboxItem>
      <DropdownMenuItem render={<Link to="/settings" onClick={onNavigate} />}>Notification settings</DropdownMenuItem>
    </>
  )

  const body = (
    <div className="ib" data-page={page || undefined}>
      {filter === 'none' ? (
        <div className="ib-tabs" role="tablist" aria-label="Inbox">
          {(['priority', 'all'] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              id={`${tabsId}-${t}`}
              aria-selected={tab === t}
              aria-controls={`${tabsId}-panel`}
              className="ib-tab"
              onClick={() => setTab(t)}
            >
              {t === 'priority' ? 'Priority' : 'All'}
              {t === 'priority' && inbox.priorityUnread > 0 && <span className="ib-count">{inbox.priorityUnread}</span>}
            </button>
          ))}
        </div>
      ) : (
        <div className="ib-filter">
          {filter === 'snoozed' ? 'Snoozed' : 'Done, kept 30 days'}
          <button type="button" className="ib-filter-back" onClick={() => setFilter('none')}>
            Back to the Inbox
          </button>
        </div>
      )}
      <div id={`${tabsId}-panel`} role={filter === 'none' ? 'tabpanel' : undefined} aria-labelledby={filter === 'none' ? `${tabsId}-${tab}` : undefined} className="ib-scroll" data-scroll="panel">
        {filter === 'none' && (chats > 0 || friends > 0) && (
          <ul className="ib-waiting" aria-label="Also waiting">
            {chats > 0 && (
              <li>
                <Link to="/social?tab=messages" className="ib-wait" onClick={onNavigate}>
                  <Icon line="messages" size={16} />
                  {chats} unread {chats === 1 ? 'message' : 'messages'}
                </Link>
              </li>
            )}
            {friends > 0 && (
              <li>
                <Link to="/social?tab=friends" className="ib-wait" onClick={onNavigate}>
                  <Icon line="community" size={16} />
                  {friends} friend {friends === 1 ? 'request' : 'requests'}
                </Link>
              </li>
            )}
          </ul>
        )}
        {inbox.error && (
          <p className="ib-error" role="alert">
            {inbox.error}{' '}
            <button type="button" className="ib-retry" onClick={() => void inbox.reload()}>
              Retry
            </button>
          </p>
        )}
        {inbox.groups === null ? (
          <div className="ib-skel" role="status" aria-label="Loading your inbox">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="ib-skel-row" />
            ))}
          </div>
        ) : inbox.groups.length === 0 ? (
          <p className="ib-empty">
            {filter === 'snoozed' ? 'Nothing snoozed.' : filter === 'cleared' ? 'Nothing done in the last 30 days.' : tab === 'priority' ? "You're all caught up." : 'Replies, mentions and invites will show here.'}
          </p>
        ) : (
          <InboxList groups={inbox.groups} view={view} dense={dense} onNavigate={onNavigate} onTriage={(rows, action, until) => inbox.triage(rows, action, { until })} />
        )}
      </div>
    </div>
  )
  return { body, menu, inbox }
}

/** The Inbox in the shared right panel. */
export function InboxPanel() {
  const { device } = useShell()
  const open = device.rightPanel === 'inbox'
  const close = () => setDevice({ rightPanel: null })
  if (!open) return null
  return <InboxPanelOpen onClose={close} />
}

function InboxPanelOpen({ onClose }: { onClose: () => void }) {
  const { body, menu } = useInboxBody({})
  return (
    <RightPanel open onClose={onClose} title="Inbox" menu={menu}>
      {body}
    </RightPanel>
  )
}

/** The top bar's bell: opens (or closes) the Inbox panel. */
export function InboxBell({ touch = false }: { touch?: boolean }) {
  const { device } = useShell()
  const { priorityUnread } = useInbox('priority', false)
  const open = device.rightPanel === 'inbox'
  const name = priorityUnread > 0 ? `Inbox, ${priorityUnread} new` : 'Inbox'
  return (
    <button
      type="button"
      className={touch ? 'tb-icon tb-touch ib-bell' : 'tb-icon ib-bell'}
      aria-label={name}
      aria-expanded={open}
      aria-keyshortcuts="G I"
      onClick={() => setDevice({ rightPanel: open ? null : 'inbox' })}
    >
      <Icon line="inbox" current={open} size={touch ? 20 : 16} />
      {priorityUnread > 0 && <span className="ib-bell-dot" aria-hidden="true" />}
    </button>
  )
}
