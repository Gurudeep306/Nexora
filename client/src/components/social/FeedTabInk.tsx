/*
  The Feed under Nexora Ink (docs/redesign/05 §3.1): one 640px column of
  flat, hairline-separated posts and a 300px rail on wide screens. A
  segmented Following | Explore | Saved control sits above the composer
  row (Saved opens the Saved page's Posts tab, 05 §12). Rail blocks with nothing to
  show are not drawn. New posts from people you follow raise one ink pill
  instead of moving what you're reading.

  The data hooks are the old Feed's (usePostList, the socket's
  social:post); the posts themselves are PostCard, which draws its Ink
  row (action order, hover cards, "Show fewer like this") under useInk()
  and is flattened by feed-ink.css. Keys: feed/feedInk.ts.
*/
import { Illustrated } from '@/components/page/Illustrated'
import type { LiveRoom } from '@/live/api'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowUp, Compass, UserPlus } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { api } from '@/lib/api'
import { useSocket } from '@/lib/socket'
import { useViewport } from '@/components/shell/useViewport'
import { getShell } from '@/components/shell/shellStore'
import { feedKey, isTyping, stepPost } from './feed/feedInk'
import { Composer } from './feed/Composer'
import { PostList, usePostList } from './feed/PostList'
import { FollowButton, SocialSearch, UserRow } from './feed/People'
import type { FeedPage, SocialUser } from './feed/types'
import { postPath, tagPath } from './feed/types'
import './feed/social.css'
import './feed/feed-ink.css'

type View = 'following' | 'explore' | 'doubts' | 'saved'
const VIEWS: { id: View; label: string }[] = [
  { id: 'following', label: 'Following' },
  { id: 'explore', label: 'Explore' },
  { id: 'doubts', label: 'Doubts' },
  { id: 'saved', label: 'Saved' },
]
const API_TAB: Record<View, string> = { following: 'home', explore: 'explore', doubts: 'doubts', saved: 'saved' }

/** An empty feed: the site's illustrated empty state (Saved, Analytics, Live use the same). */
function Empty({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <Illustrated scene="people" as="h3" title={title} text={text}>
      {action}
    </Illustrated>
  )
}

/** Topics this week: a plain list; not drawn when there are none. */
function TopicsRail() {
  const [tags, setTags] = useState<{ tag: string; posts: number }[] | null>(null)
  useEffect(() => {
    api
      .get<{ tags: { tag: string; posts: number }[] }>('/api/social/trending')
      .then((r) => setTags(r.tags))
      .catch(() => setTags([]))
  }, [])
  if (!tags?.length) return null
  return (
    <section className="fdi-rail-block fdi-card" aria-labelledby="fdi-topics">
      <h2 id="fdi-topics" className="fdi-rail-h">
        Topics this week
      </h2>
      <ul className="fdi-topics">
        {tags.slice(0, 8).map((t) => (
          <li key={t.tag}>
            <Link to={tagPath(t.tag)}>
              <span>#{t.tag}</span>
              <span className="tnum">{t.posts}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Rooms people are studying in right now, one tap to join; else a way to start one (2026-12-19). */
function LiveNowRail() {
  const [rooms, setRooms] = useState<LiveRoom[] | null>(null)
  useEffect(() => {
    api
      .get<{ live?: LiveRoom[] }>('/api/live/rooms')
      .then((r) => setRooms(r.live ?? []))
      .catch(() => setRooms([]))
  }, [])
  if (!rooms) return null
  return (
    <section className="fdi-rail-block fdi-card" aria-labelledby="fdi-live">
      <h2 id="fdi-live" className="fdi-rail-h">
        Live rooms now
      </h2>
      {rooms.length ? (
        <ul className="fdi-live">
          {rooms.slice(0, 3).map((r) => (
            <li key={r.code}>
              <Link to={`/live/${r.code}`}>
                <span className="fdi-live-dot" aria-hidden="true" />
                <span className="fdi-live-name">{r.title}</span>
                <span className="fdi-live-n tnum">{r.people ?? 0} in</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="fdi-rail-p">
          No open rooms right now. <Link to="/live">Start one</Link> and study together.
        </p>
      )}
    </section>
  )
}

/** People to follow, three rows; not drawn when empty. */
function PeopleToFollow() {
  const [users, setUsers] = useState<(SocialUser & { reason: string })[] | null>(null)
  useEffect(() => {
    api
      .get<{ users: (SocialUser & { reason: string })[] }>('/api/social/suggestions')
      .then((r) => setUsers(r.users))
      .catch(() => setUsers([]))
  }, [])
  if (!users?.length) return null
  return (
    <section className="fdi-rail-block fdi-card" aria-labelledby="fdi-people">
      <h2 id="fdi-people" className="fdi-rail-h">
        People to follow
      </h2>
      {users.slice(0, 3).map((u) => (
        <UserRow key={u.username} u={u} sub={u.reason} right={<FollowButton username={u.username} state={null} />} />
      ))}
    </section>
  )
}

export function FeedTabInk({ me }: { me: string }) {
  const [params, setParams] = useSearchParams()
  // ?compose=<text>: a topic's "New post" starts the composer with its tag (05 §3.4).
  const compose = (params.get('compose') ?? '').slice(0, 200) || undefined
  const navigate = useNavigate()
  const viewport = useViewport()
  const wide = viewport === 'wide' || viewport === 'desktop'
  const asked = params.get('view')
  const view: View = asked === 'explore' || asked === 'saved' || asked === 'doubts' ? asked : 'following'
  // Doubts: the open ones first (not solved yet); "All" shows solved ones too.
  const openOnly = params.get('open') !== '0'
  const setView = (v: View) => {
    const next = new URLSearchParams(params)
    next.set('tab', 'feed')
    if (v === 'following') next.delete('view')
    else next.set('view', v)
    setParams(next, { replace: true })
  }

  const list = usePostList(
    (cursor) =>
      view === 'saved'
        ? api.get<FeedPage>('/api/social/bookmarks')
        : view === 'doubts'
          ? api.get<FeedPage>('/api/social/doubts', { query: { open: openOnly ? '1' : undefined, cursor } })
          : api.get<FeedPage>('/api/social/feed', { query: { tab: API_TAB[view], cursor } }),
    [view, me, openOnly],
  )

  // Followers' new posts raise one pill; the list never moves under the reader.
  const socket = useSocket()
  const [fresh, setFresh] = useState<string[]>([])
  useEffect(() => {
    if (!socket) return
    const onPost = (p: { author: string }) => {
      if (p.author !== me) setFresh((cur) => (cur.includes(p.author) ? cur : [...cur, p.author]))
    }
    socket.on('social:post', onPost)
    return () => {
      socket.off('social:post', onPost)
    }
  }, [socket, me])
  const { refresh } = list
  const showFresh = useCallback(() => {
    setFresh([])
    void refresh()
    window.scrollTo({ top: 0 })
  }, [refresh])

  // j/k move between posts, l like, s save, r reply, o/Enter open, n new
  // post (05 §3.1). Single keys follow Settings → Keyboard.
  const feedRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || !getShell().account.singleKeys) return
      const act = feedKey(e, isTyping(document.activeElement))
      const root = feedRef.current
      if (!act || !root) return
      const posts = Array.from(root.querySelectorAll<HTMLElement>('article[data-post]'))
      const here = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('article[data-post]') ?? null
      const cur = here ? posts.indexOf(here) : -1
      if (act === 'new') {
        const box = document.querySelector<HTMLTextAreaElement>('.fdi-composer textarea')
        if (!box) return
        e.preventDefault()
        box.focus()
        return
      }
      if (act === 'next' || act === 'prev') {
        const i = stepPost(cur, posts.length, act === 'next' ? 1 : -1)
        if (i < 0) return
        e.preventDefault()
        posts[i].focus()
        posts[i].scrollIntoView({ block: 'nearest' })
        return
      }
      // The rest act on the post that has focus; Enter on a button inside it stays the button's.
      if (!here || (e.key === 'Enter' && document.activeElement !== here)) return
      e.preventDefault()
      if (act === 'open') navigate(postPath(Number(here.dataset.post)))
      else here.querySelector<HTMLButtonElement>(`[data-act="${act}"]`)?.click()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  const empty =
    view === 'following' ? (
      <Empty
        title="Your feed is quiet"
        text="Follow people or topics to fill this."
        action={
          <Button variant="outline" size="sm" onClick={() => setView('explore')}>
            <Icon icon={Compass} size={16} />
            See Explore
          </Button>
        }
      />
    ) : view === 'explore' ? (
      <Empty title="Nothing new this week" text="Be the first to share what you learned." />
    ) : view === 'doubts' ? (
      <Empty title={openOnly ? 'No open doubts' : 'No doubts yet'} text="Ask yours with the question mark in the box above; whoever answers helps everyone who wonders the same." />
    ) : (
      <Empty title="Nothing saved yet" text="Save a post with its bookmark to keep it here." />
    )

  return (
    <div className="fdi" data-rail={wide || undefined}>
      <div className="fdi-col">
        <div className="fdi-seg" role="group" aria-label="Which posts">
          {VIEWS.map((v) => (
            <button key={v.id} type="button" className="fdi-seg-item" aria-pressed={view === v.id} onClick={() => (v.id === 'saved' ? navigate('/saved?tab=posts') : view === v.id ? void refresh() : setView(v.id))}>
              {v.label}
            </button>
          ))}
        </div>
        {view === 'doubts' && (
          <div className="fdi-seg fdi-seg-sub" role="group" aria-label="Which doubts">
            {[
              ['1', 'Open'],
              ['0', 'All'],
            ].map(([v, label]) => (
              <button
                key={v}
                type="button"
                className="fdi-seg-item"
                aria-pressed={(v === '1') === openOnly}
                onClick={() => {
                  const next = new URLSearchParams(params)
                  if (v === '1') next.delete('open')
                  else next.set('open', '0')
                  setParams(next, { replace: true })
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        {view !== 'saved' && (
          <div className="fdi-composer">
            <Composer
              key={view === 'doubts' ? 'doubt' : 'post'}
              compact
              asDoubt={view === 'doubts'}
              initial={compose}
              autoFocus={!!compose}
              placeholder="Share what you learned…"
              onPosted={(p) => {
                if (view === 'following' || (view === 'doubts' && p.doubt)) list.prepend(p)
                else setView('following')
              }}
            />
          </div>
        )}
        {fresh.length > 0 && (
          <div className="fdi-fresh-anchor">
            <button type="button" className="fdi-fresh" onClick={showFresh} aria-live="polite">
              <Icon icon={ArrowUp} size={16} />
              {fresh.length === 1 ? `New post from ${fresh[0]}` : `${fresh.length} people posted`}
            </button>
          </div>
        )}
        <div ref={feedRef} role={list.items.length ? 'feed' : undefined} aria-busy={list.items.length ? list.loading : undefined} aria-label={list.items.length ? VIEWS.find((v) => v.id === view)?.label : undefined}>
          <PostList list={list} empty={empty} explore={view === 'explore'} />
        </div>
      </div>
      {wide && (
        <aside className="fdi-rail" aria-label="Discover">
          <SocialSearch />
          <LiveNowRail />
          <TopicsRail />
          <PeopleToFollow />
          {view === 'following' && !list.loading && list.items.length === 0 && (
            <Link to="/social?tab=search" className="fdi-find">
              <Icon icon={UserPlus} size={16} />
              Find people to follow
            </Link>
          )}
        </aside>
      )}
    </div>
  )
}
