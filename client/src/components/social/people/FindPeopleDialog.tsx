/*
  Find people (docs/redesign/05 §4): a kit dialog with one search field
  (GET /api/user/search, from 2 letters, 300 ms after typing stops) and,
  before anything is typed, suggestions from GET /api/social/suggestions.
  Each row says where you stand with that person: You, Friends, Sent, Asked
  you (a link to Requests), or an
  Add button (POST /api/friends/request; the server pins `from` to you).
*/
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Socket } from 'socket.io-client'
import { Button } from '@/components/sc/button'
import { PersonAvatar } from '@/components/sc/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { TextField } from '@/components/sc/text-field'
import { api, ApiError } from '@/lib/api'
import type { Friend, FriendRequest, SearchResultUser } from '../types'
import { avatarSrc } from '../types'
import './people-ink.css'

type Person = SearchResultUser & { reason?: string }

export function FindPeopleDialog({ me, socket, open, onOpenChange }: { me: string; socket: Socket | null; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [q, setQ] = useState('')
  const [debounced, setDebounced] = useState('')
  const [found, setFound] = useState<{ q: string; users: Person[] } | null>(null)
  const [suggested, setSuggested] = useState<Person[]>([])
  const [friends, setFriends] = useState<Set<string>>(() => new Set())
  const [sent, setSent] = useState<Set<string>>(() => new Set())
  const [asked, setAsked] = useState<Set<string>>(() => new Set())
  const [error, setError] = useState<Record<string, string>>({})

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q.trim()), 300)
    return () => clearTimeout(t)
  }, [q])

  useEffect(() => {
    if (!open) return
    let live = true
    Promise.all([
      api.get<{ friends: Friend[] }>(`/api/friends/${encodeURIComponent(me)}`).catch(() => ({ friends: [] as Friend[] })),
      api.get<{ incoming: FriendRequest[]; outgoing: FriendRequest[] }>(`/api/friends/${encodeURIComponent(me)}/requests`).catch(() => ({ incoming: [] as FriendRequest[], outgoing: [] as FriendRequest[] })),
      api.get<{ users: Person[] }>('/api/social/suggestions').catch(() => ({ users: [] as Person[] })),
    ]).then(([f, r, s]) => {
      if (!live) return
      setFriends(new Set(f.friends.map((x) => x.username)))
      setSent(new Set((r.outgoing ?? []).map((x) => x.username)))
      setAsked(new Set((r.incoming ?? []).map((x) => x.username)))
      setSuggested((s.users ?? []).slice(0, 6))
    })
    return () => {
      live = false
    }
  }, [open, me])

  useEffect(() => {
    if (debounced.length < 2) return
    let live = true
    api
      .get<{ users: Person[] }>('/api/user/search', { query: { q: debounced } })
      .then((d) => live && setFound({ q: debounced, users: d.users ?? [] }))
      .catch(() => live && setFound({ q: debounced, users: [] }))
    return () => {
      live = false
    }
  }, [debounced])

  const add = async (u: string) => {
    setSent((s) => new Set(s).add(u))
    setError((e) => ({ ...e, [u]: '' }))
    try {
      const r = await api.post<{ ok: boolean; error?: string }>('/api/friends/request', { from: me, to: u })
      if (r.ok === false) setError((e) => ({ ...e, [u]: r.error ?? 'Not sent' }))
      else socket?.emit('notify-friend-request', { to: u })
    } catch (e) {
      setSent((s) => {
        const next = new Set(s)
        next.delete(u)
        return next
      })
      setError((x) => ({ ...x, [u]: e instanceof ApiError ? e.message : 'Not sent · try again' }))
    }
  }

  const searching = debounced.length >= 2
  const list: Person[] = searching ? (found?.q === debounced ? found.users : []) : suggested
  const pending = searching && found?.q !== debounced

  return (
    <Dialog open={open} onOpenChange={onOpenChange} guard={false}>
      <DialogContent size="sm">
        <DialogHeader>
          <DialogTitle>Find people</DialogTitle>
        </DialogHeader>
        <TextField label="Name or username" type="search" value={q} onValueChange={setQ} autoComplete="off" trimPaste />
        <div className="ppl-find" aria-live="polite" aria-busy={pending || undefined}>
          {!searching && list.length > 0 && <p className="ppl-find-h">Suggested</p>}
          {searching && !pending && list.length === 0 && <p className="ppl-find-none">No one called ‘{debounced}’. Try their username.</p>}
          {list.length > 0 && (
            <ul className="ppl-list">
              {list.map((u) => {
                const name = u.display_name || u.username
                const state = u.username === me ? 'You' : friends.has(u.username) ? 'Friends' : sent.has(u.username) ? 'Sent' : asked.has(u.username) ? 'Asked you' : null
                return (
                  <li key={u.username} className="ppl-row ppl-row-dense">
                    <span className="ppl-av">
                      <PersonAvatar name={name} src={avatarSrc(u)} id={u.username} decorative />
                    </span>
                    <span className="ppl-text">
                      <Link to={`/profile/${encodeURIComponent(u.username)}`} className="ppl-name" onClick={() => onOpenChange(false)}>
                        {name}
                      </Link>
                      <span className="ppl-sub">{error[u.username] || u.reason || `@${u.username}`}</span>
                    </span>
                    <span className="ppl-acts ppl-acts-on">
                      {state === 'Asked you' ? (
                        <Link to="/social?tab=friends&view=requests" className="ppl-state-link" onClick={() => onOpenChange(false)}>
                          Asked you
                        </Link>
                      ) : state ? (
                        <span className="ppl-state">{state}</span>
                      ) : (
                        <Button variant="secondary" size="sm" aria-label={`Add ${name}`} onClick={() => void add(u.username)}>
                          Add
                        </Button>
                      )}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
