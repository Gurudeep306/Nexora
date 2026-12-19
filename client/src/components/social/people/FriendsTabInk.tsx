/*
  Friends under Nexora Ink (docs/redesign/05 §4): one list of rows instead of
  four boxes. Text tabs Friends · Requests · Sent (?view=), online friends
  first, then by name. A row's actions are Message (the quick chat beside the
  page, or Messages on a phone), Call (rings them through Live) and ⋯
  (profile, unfriend). Accept, decline, cancel and unfriend happen at once on
  screen and reach the server when their Undo toast ends (lib/undo.ts).
  "Find people" is the page header's one primary (FindPeopleDialog).
*/
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import type { Socket } from 'socket.io-client'
import { Ellipsis, MessageSquare, Phone, UserRound, Users } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { PersonAvatar } from '@/components/sc/avatar'
import { Illustrated } from '@/components/page/Illustrated'
import { SuggestedPeople } from './SuggestedPeople'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Delayed } from '@/components/page/Delayed'
import { api } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import { toastUndo } from '@/lib/undo'
import { timeAgo } from '@/lib/utils'
import { liveApi } from '@/live/api'
import { quickChat, quickChatFits } from '../chat/quick'
import type { Friend, FriendRequest } from '../types'
import { avatarSrc } from '../types'
import { sortFriends, friendsFact, type FriendsView } from './people'
import './people-ink.css'

const VIEWS: { id: FriendsView; label: string }[] = [
  { id: 'friends', label: 'Friends' },
  { id: 'requests', label: 'Requests' },
  { id: 'sent', label: 'Sent' },
]

const nameOf = (u: { display_name?: string | null; username: string }) => u.display_name || u.username

export function RowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <ul className="ppl-list" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="ppl-row ppl-skel">
          <span className="ppl-skel-av" />
          <span className="ppl-skel-line" />
        </li>
      ))}
    </ul>
  )
}

export function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <p className="ppl-error" role="alert">
      Couldn't load.{' '}
      <Button variant="ghost" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </p>
  )
}

export function Empty({ icon, text, children }: { icon: typeof Users; text: string; children?: React.ReactNode }) {
  return (
    <div className="ppl-empty">
      <Icon icon={icon} size={16} />
      <p>{text}</p>
      {children}
    </div>
  )
}

export function FriendsTabInk({ me, socket, onFind }: { me: string; socket: Socket | null; onFind: () => void }) {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const view: FriendsView = VIEWS.some((v) => v.id === params.get('view')) ? (params.get('view') as FriendsView) : 'friends'
  const [presence, setPresence] = useState<Record<string, boolean>>({})
  const [gone, setGone] = useState<Set<string>>(() => new Set())
  const [calling, setCalling] = useState<string | null>(null)

  const friendsApi = useApi<{ friends: Friend[] }>(() => api.get('/api/friends/' + encodeURIComponent(me)), [me], { cacheKey: `friends:${me}` })
  const requestsApi = useApi<{ incoming: FriendRequest[]; outgoing: FriendRequest[] }>(
    () => api.get(`/api/friends/${encodeURIComponent(me)}/requests`),
    [me],
    { cacheKey: `friend-requests:${me}` },
  )
  const { refetch: refetchFriends } = friendsApi
  const { refetch: refetchRequests } = requestsApi

  useEffect(() => {
    if (!socket) return
    const onOnline = ({ username }: { username: string }) => setPresence((p) => ({ ...p, [username]: true }))
    const onOffline = ({ username }: { username: string }) => setPresence((p) => ({ ...p, [username]: false }))
    const onRequest = () => refetchRequests()
    socket.on('user-online', onOnline)
    socket.on('user-offline', onOffline)
    socket.on('friend-request-received', onRequest)
    return () => {
      socket.off('user-online', onOnline)
      socket.off('user-offline', onOffline)
      socket.off('friend-request-received', onRequest)
    }
  }, [socket, refetchRequests])

  const online = useCallback((f: Friend) => presence[f.username] ?? f.status === 'online', [presence])
  const friends = useMemo(() => sortFriends((friendsApi.data?.friends ?? []).filter((f) => !gone.has(`f${f.username}`)), online), [friendsApi.data, gone, online])
  const incoming = (requestsApi.data?.incoming ?? []).filter((r) => !gone.has(`r${r.id}`))
  const outgoing = (requestsApi.data?.outgoing ?? []).filter((r) => !gone.has(`r${r.id}`))

  /** Hide a row now; do the server call when the Undo toast ends. */
  const deferred = (key: string, label: string, commit: () => Promise<unknown>) => {
    setGone((g) => new Set(g).add(key))
    toastUndo(
      label,
      () =>
        setGone((g) => {
          const next = new Set(g)
          next.delete(key)
          return next
        }),
      {
        commit: () =>
          commit()
            .catch(() => {
              setGone((g) => {
                const next = new Set(g)
                next.delete(key)
                return next
              })
            })
            .finally(() => {
              refetchFriends()
              refetchRequests()
            }),
      },
    )
  }

  const message = (username: string) => {
    if (quickChatFits()) quickChat.openPeer(username)
    else navigate(`/social?tab=messages&peer=${encodeURIComponent(username)}`)
  }
  const call = async (username: string) => {
    setCalling(username)
    try {
      const room = await liveApi.call([username], 'video')
      navigate(`/live/${room.code}?call=1`)
    } catch {
      setCalling(null)
    }
  }

  const setView = (v: FriendsView) => {
    const next = new URLSearchParams(params)
    if (v === 'friends') next.delete('view')
    else next.set('view', v)
    setParams(next, { replace: true })
  }

  const loading = view === 'friends' ? friendsApi.loading && !friendsApi.data : requestsApi.loading && !requestsApi.data
  const error = view === 'friends' ? friendsApi.error : requestsApi.error

  return (
    <div className="ppl" data-view={view}>
      <div className="ppl-head">
        <nav className="ph-tabs ppl-tabs" aria-label="Friends">
          {VIEWS.map((v) => {
            const n = v.id === 'requests' ? incoming.length : 0
            return (
              <a
                key={v.id}
                href={`/social?tab=friends${v.id === 'friends' ? '' : `&view=${v.id}`}`}
                className="ph-tab"
                aria-current={view === v.id ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  setView(v.id)
                }}
              >
                {v.label}
                {n > 0 && <span className="soi-n tnum">{n}</span>}
              </a>
            )
          })}
        </nav>
        {view === 'friends' && friends.length > 0 && <p className="ppl-fact tnum">{friendsFact(friends.length, friends.filter(online).length)}</p>}
      </div>

      {error ? (
        <LoadError onRetry={view === 'friends' ? refetchFriends : refetchRequests} />
      ) : (
        <Delayed loading={loading} fallback={<RowsSkeleton />}>
          {view === 'friends' &&
            (friends.length === 0 ? (
              <>
                <Illustrated scene="people" title="Study with friends" text="Friends see when you're online, can message you and join your rooms. Find classmates by name, or follow someone below.">
                  <Button variant="primary" onClick={onFind}>
                    Find people
                  </Button>
                </Illustrated>
                <SuggestedPeople />
              </>
            ) : (
              <ul className="ppl-list">
                {friends.map((f) => {
                  const on = online(f)
                  const name = nameOf(f)
                  return (
                    <li key={f.username} className="ppl-row">
                      <span className="ppl-av">
                        <PersonAvatar name={name} src={avatarSrc(f)} id={f.username} size="lg" decorative />
                        {on && <span className="ppl-dot" role="img" aria-label="online" />}
                      </span>
                      <span className="ppl-text">
                        <Link to={`/profile/${encodeURIComponent(f.username)}`} className="ppl-name">
                          {name}
                        </Link>
                        <span className="ppl-sub">{on ? 'Online' : f.last_seen ? `Last seen ${timeAgo(f.last_seen)}` : `@${f.username}`}</span>
                      </span>
                      <span className="ppl-acts">
                        <Button variant="ghost" size="icon-sm" aria-label={`Message ${name}`} title="Message" onClick={() => message(f.username)}>
                          <Icon icon={MessageSquare} size={16} />
                        </Button>
                        <Button variant="ghost" size="icon-sm" aria-label={`Call ${name} (video)`} title="Call" disabled={calling === f.username} onClick={() => void call(f.username)}>
                          <Icon icon={Phone} size={16} />
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for ${name}`} />}>
                            <Icon icon={Ellipsis} size={16} />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem render={<Link to={`/profile/${encodeURIComponent(f.username)}`} />}>
                              <Icon icon={UserRound} size={16} />
                              View profile
                            </DropdownMenuItem>
                            {f.friendship_id != null && (
                              <DropdownMenuItem
                                variant="destructive"
                                onClick={() => deferred(`f${f.username}`, `Unfriended ${name}`, () => api.delete(`/api/friends/${f.friendship_id}`))}
                              >
                                Unfriend
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </span>
                    </li>
                  )
                })}
              </ul>
            ))}

          {view === 'requests' &&
            (incoming.length === 0 ? (
              <Empty icon={Users} text="No requests." />
            ) : (
              <ul className="ppl-list">
                {incoming.map((r) => {
                  const name = nameOf(r)
                  return (
                    <li key={r.id} className="ppl-row">
                      <span className="ppl-av">
                        <PersonAvatar name={name} src={avatarSrc(r)} id={r.username} size="lg" decorative />
                      </span>
                      <span className="ppl-text">
                        <Link to={`/profile/${encodeURIComponent(r.username)}`} className="ppl-name">
                          {name}
                        </Link>
                        <span className="ppl-sub">
                          @{r.username}
                          {r.created_at ? ` · ${timeAgo(r.created_at)}` : ''}
                        </span>
                      </span>
                      <span className="ppl-acts ppl-acts-on">
                        <Button variant="secondary" size="sm" onClick={() => deferred(`r${r.id}`, `${name} added`, () => api.post('/api/friends/accept', { id: r.id }))}>
                          Accept
                        </Button>
                        <Button variant="ghost" size="sm" aria-label={`Decline ${name}`} onClick={() => deferred(`r${r.id}`, 'Request declined', () => api.post('/api/friends/reject', { id: r.id }))}>
                          Decline
                        </Button>
                      </span>
                    </li>
                  )
                })}
              </ul>
            ))}

          {view === 'sent' &&
            (outgoing.length === 0 ? (
              <Empty icon={Users} text="No requests waiting.">
                <Button variant="secondary" size="sm" onClick={onFind}>
                  Find people
                </Button>
              </Empty>
            ) : (
              <ul className="ppl-list">
                {outgoing.map((r) => {
                  const name = nameOf(r)
                  return (
                    <li key={r.id} className="ppl-row">
                      <span className="ppl-av">
                        <PersonAvatar name={name} src={avatarSrc(r)} id={r.username} size="lg" decorative />
                      </span>
                      <span className="ppl-text">
                        <Link to={`/profile/${encodeURIComponent(r.username)}`} className="ppl-name">
                          {name}
                        </Link>
                        <span className="ppl-sub">Sent {r.created_at ? timeAgo(r.created_at) : ''}</span>
                      </span>
                      <span className="ppl-acts ppl-acts-on">
                        <Button variant="ghost" size="sm" aria-label={`Cancel request to ${name}`} onClick={() => deferred(`r${r.id}`, 'Request cancelled', () => api.delete(`/api/friends/${r.id}`))}>
                          Cancel
                        </Button>
                      </span>
                    </li>
                  )
                })}
              </ul>
            ))}
        </Delayed>
      )}
    </div>
  )
}
