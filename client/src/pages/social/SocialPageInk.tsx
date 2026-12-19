/*
  Community under Nexora Ink (docs/redesign/05 §2): no second side menu. The
  page header (title, one fact, one primary) and a row of section links under
  it — Feed · Inbox · Messages · Friends · Rooms · Leaderboard — each its own
  address and history step. On a phone the sections are four segments that
  fit 360px (Feed · Inbox · Messages · People); People holds Friends, Rooms and
  the Leaderboard as a second row. Inbox is its own page (/inbox), so its
  section is a link there, and ?tab=notifications goes there too.

  The sections themselves are the existing tabs (their data hooks are
  shared); later pull requests (11-2…11-7) redraw each one.
*/
import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { Button } from '@/components/sc/button'
import { Icon } from '@/components/icon/Icon'
import { PenSquare, WifiOff } from '@/components/icon/lucide'
import { useViewport } from '@/components/shell/useViewport'
import { useAuth } from '@/context/AuthContext'
import { useSite } from '@/context/SiteContext'
import { useSocket } from '@/lib/socket'
import { api } from '@/lib/api'
import { FriendsTabInk } from '@/components/social/people/FriendsTabInk'
import { RoomsTabInk } from '@/components/social/people/RoomsTabInk'
import { useRooms } from '@/components/social/people/useRooms'
import { LeaderboardTabInk } from '@/components/social/people/LeaderboardTabInk'
import { FindPeopleDialog } from '@/components/social/people/FindPeopleDialog'
import { roomsFact } from '@/components/social/people/people'
import { FeedTabInk } from '@/components/social/FeedTabInk'
import { useSocialUnread } from '@/components/social/feed/notifications'
import { FeedEmpty, PostList, usePostList } from '@/components/social/feed/PostList'
import { FollowButton, SocialSearch, UserRow } from '@/components/social/feed/People'
import type { FeedPage, SocialUser } from '@/components/social/feed/types'
import { useChatUnread } from '@/components/social/useChatUnread'
import { MessagesTab } from '@/components/social/MessagesTab'
import { SECTIONS, PEOPLE, LAST_KEY, sectionHref, pickSection, phoneSegment } from './sections'
import './social-ink.css'

function readLast(): string | null {
  try {
    return localStorage.getItem(LAST_KEY)
  } catch {
    return null
  }
}

function useOnline(): boolean {
  const [on, setOn] = useState(() => typeof navigator === 'undefined' || navigator.onLine)
  useEffect(() => {
    const up = () => setOn(true)
    const down = () => setOn(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])
  return on
}

const count = (n: number) => (n > 99 ? '99+' : String(n))

export default function SocialPageInk() {
  const { user } = useAuth()
  const socket = useSocket()
  const { search, hash } = useLocation()
  const [params] = useSearchParams()
  const { pathOn } = useSite()
  const phone = useViewport() === 'phone'
  const online = useOnline()
  const me = user?.username ?? ''
  const { unread } = useSocialUnread(!!me)
  const chatUnread = useChatUnread(me, socket)

  const on = (id: string) => id === 'feed' || id === 'search' || pathOn(`/social?tab=${id}`)
  const requested = params.get('tab')
  const tab = pickSection(requested, readLast(), on)

  useEffect(() => {
    if (tab === 'search' || requested === 'notifications') return
    try {
      localStorage.setItem(LAST_KEY, tab)
    } catch {
      /* a private window: the section just isn't remembered */
    }
  }, [tab, requested])

  const [finding, setFinding] = useState(false)
  const [creatingRoom, setCreatingRoom] = useState(false)
  const rooms = useRooms(tab !== 'rooms')
  const inRoom = tab === 'rooms' && !!params.get('room')

  const newPost = useCallback(() => {
    document.getElementById('composer-text')?.focus()
  }, [])

  // The notifications list is the Inbox page now (05 §7); old links follow it.
  if (requested === 'notifications') {
    const rest = new URLSearchParams(search)
    rest.delete('tab')
    const q = rest.toString()
    return <Navigate to={`/inbox${q ? `?${q}` : ''}${hash}`} replace />
  }

  const badge: Record<string, number> = { inbox: unread, messages: chatUnread }
  const openRooms = rooms.data?.rooms.length ?? 0
  const facts = tab === 'rooms' ? [roomsFact(openRooms) ?? null] : [unread > 0 ? `${count(unread)} unread` : null, chatUnread > 0 ? `${count(chatUnread)} ${chatUnread === 1 ? 'chat' : 'chats'} waiting` : null].filter(Boolean)
  const primary =
    tab === 'feed' ? (
      <Button variant="primary" onClick={newPost}>
        <Icon icon={PenSquare} size={16} />
        New post
      </Button>
    ) : tab === 'friends' ? (
      <Button variant="primary" onClick={() => setFinding(true)}>
        Find people
      </Button>
    ) : tab === 'rooms' && !inRoom ? (
      <Button variant="primary" onClick={() => setCreatingRoom(true)}>
        New room
      </Button>
    ) : undefined
  const visible = SECTIONS.filter((s) => s.id === 'inbox' || on(s.id))
  const segment = phoneSegment(tab)
  const chatting = tab === 'messages' && !!params.get('c')

  return (
    <div className="soi" data-section={tab} data-chatting={chatting || undefined}>
      {/* Messages has no page header: the chat is the app (05 §8). */}
      {!(phone && chatting) && tab !== 'messages' && (
        <PageHeader title="Community" fact={facts.length ? facts.join(' · ') : undefined} primary={phone ? undefined : primary} large={phone} />
      )}
      {/* Without the header the page still needs its one main heading. */}
      {tab === 'messages' && <h1 className="sr-only">Messages</h1>}
      {!(phone && chatting) &&
        (phone ? (
          <>
            <nav className="soi-seg" aria-label="Community sections">
              {(
                [
                  ['feed', 'Feed', '/social?tab=feed', 0],
                  ['inbox', 'Inbox', '/inbox', unread],
                  ['messages', 'Messages', '/social?tab=messages', chatUnread],
                  ['people', 'People', `/social?tab=${PEOPLE.find((p) => on(p.id))?.id ?? 'friends'}`, 0],
                ] as const
              ).map(([id, label, to, n]) => (
                <Link key={id} to={to} className="soi-seg-item" aria-current={segment === id ? 'page' : undefined}>
                  {label}
                  {/* The count is read with its word (the name holds the visible text: axe label-content-name-mismatch). */}
                  {n > 0 && (
                    <>
                      {' '}
                      <span className="soi-seg-n tnum">{count(n)}</span>
                      <span className="sr-only"> unread</span>
                    </>
                  )}
                </Link>
              ))}
            </nav>
            {segment === 'people' && (
              <nav className="ph-tabs soi-sub" aria-label="People">
                {PEOPLE.filter((p) => on(p.id)).map((p) => (
                  <Link key={p.id} to={sectionHref(p.id)} className="ph-tab" aria-current={tab === p.id ? 'page' : undefined}>
                    {p.label}
                  </Link>
                ))}
              </nav>
            )}
          </>
        ) : (
          <nav className="ph-tabs soi-nav" aria-label="Community sections">
            {visible.map((s) => {
              const n = badge[s.id] ?? 0
              return (
                <Link key={s.id} to={sectionHref(s.id)} className="ph-tab" aria-current={tab === s.id ? 'page' : undefined}>
                  {s.label}
                  {n > 0 && (
                    <>
                      {' '}
                      <span className="soi-n tnum">{count(n)}</span>
                      <span className="sr-only"> unread</span>
                    </>
                  )}
                </Link>
              )
            })}
          </nav>
        ))}
      {!online && (
        <p className="soi-offline" role="status">
          <Icon icon={WifiOff} size={16} />
          Offline · changes will send when you're back
        </p>
      )}
      {phone && primary && <div className="soi-actionbar">{primary}</div>}

      <div className="soi-body">
        {tab === 'feed' && (params.get('view') === 'saved' ? <Navigate to="/saved?tab=posts" replace /> : <FeedTabInk me={me} />)}
        {tab === 'search' && <SearchResults q={params.get('q') ?? ''} />}
        {tab === 'messages' && (
          <MessagesTab me={me} socket={socket} ink />
        )}
        {tab === 'friends' && <FriendsTabInk me={me} socket={socket} onFind={() => setFinding(true)} />}
        {tab === 'rooms' && (
          <>
            {!inRoom && (
              <p className="soi-line">
                Solve one problem together, live. For calls and lectures, use <Link to="/live">Live</Link>.
              </p>
            )}
            <RoomsTabInk me={me} socket={socket} rooms={rooms} creating={creatingRoom} onCreating={setCreatingRoom} />
          </>
        )}
        {tab === 'leaderboard' && <LeaderboardTabInk me={me} onFind={() => setFinding(true)} />}
      </div>
      <FindPeopleDialog me={me} socket={socket} open={finding} onOpenChange={setFinding} />
    </div>
  )
}

function SearchResults({ q }: { q: string }) {
  const [users, setUsers] = useState<(SocialUser & { followers?: number })[]>([])
  const fetchPage = useCallback(async (): Promise<FeedPage> => {
    const r = await api.get<{ users: SocialUser[]; items: FeedPage['items'] }>('/api/social/search', { query: { q } })
    setUsers(r.users)
    return { items: r.items, next: null }
  }, [q])
  const list = usePostList(fetchPage, [q])
  return (
    <div className="soi-column">
      <SocialSearch key={q} initial={q} />
      {users.length > 0 && (
        <section className="soi-people" aria-label="People">
          <h2 className="soi-h2">People</h2>
          {users.map((u) => (
            <UserRow key={u.username} u={u} right={<FollowButton username={u.username} state={null} />} />
          ))}
        </section>
      )}
      <PostList list={list} empty={<FeedEmpty title={`No posts match “${q}”`} description="Try another word, a #hashtag or someone's @handle." />} />
    </div>
  )
}
