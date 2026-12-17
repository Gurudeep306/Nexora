/*
  The Feed under Nexora Ink (docs/redesign/05 §3.1): one 640px column of
  flat, hairline-separated posts and a 300px rail on wide screens. A
  segmented Following | Explore | Saved control sits above the composer
  row (Saved opens the Saved page's Posts tab, 05 §12). Rail blocks with nothing to
  show are not drawn. New posts from people you follow raise one ink pill
  instead of moving what you're reading.

  The data hooks are the old Feed's (usePostList, the socket's
  social:post); the posts themselves are PostCard, flattened by
  feed-ink.css until PostRowInk replaces it.
*/
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowUp, Compass, UserPlus } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { api } from '@/lib/api'
import { useSocket } from '@/lib/socket'
import { useViewport } from '@/components/shell/useViewport'
import { Composer } from './feed/Composer'
import { PostList, usePostList } from './feed/PostList'
import { FollowButton, SocialSearch, UserRow } from './feed/People'
import type { FeedPage, SocialUser } from './feed/types'
import { tagPath } from './feed/types'
import './feed/social.css'
import './feed/feed-ink.css'

type View = 'following' | 'explore' | 'saved'
const VIEWS: { id: View; label: string }[] = [
  { id: 'following', label: 'Following' },
  { id: 'explore', label: 'Explore' },
  { id: 'saved', label: 'Saved' },
]
const API_TAB: Record<View, string> = { following: 'home', explore: 'explore', saved: 'saved' }

function Empty({ text, action }: { text: string; action?: React.ReactNode }) {
  return (
    <div className="fdi-empty">
      <p>{text}</p>
      {action}
    </div>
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
    <section className="fdi-rail-block" aria-labelledby="fdi-topics">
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

/** People to follow (Explore only), three rows; not drawn when empty. */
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
    <section className="fdi-rail-block" aria-labelledby="fdi-people">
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
  const navigate = useNavigate()
  const viewport = useViewport()
  const wide = viewport === 'wide' || viewport === 'desktop'
  const asked = params.get('view')
  const view: View = asked === 'explore' || asked === 'saved' ? asked : 'following'
  const setView = (v: View) => {
    const next = new URLSearchParams(params)
    next.set('tab', 'feed')
    if (v === 'following') next.delete('view')
    else next.set('view', v)
    setParams(next, { replace: true })
  }

  const list = usePostList(
    (cursor) => (view === 'saved' ? api.get<FeedPage>('/api/social/bookmarks') : api.get<FeedPage>('/api/social/feed', { query: { tab: API_TAB[view], cursor } })),
    [view, me],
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

  const empty =
    view === 'following' ? (
      <Empty
        text="Follow people or topics to fill this."
        action={
          <Button variant="outline" size="sm" onClick={() => setView('explore')}>
            <Icon icon={Compass} size={16} />
            See Explore
          </Button>
        }
      />
    ) : view === 'explore' ? (
      <Empty text="Nothing new this week. Be the first to share what you learned." />
    ) : (
      <Empty text="Nothing saved yet. Save a post with its bookmark to keep it here." />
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
        {view !== 'saved' && (
          <div className="fdi-composer">
            <Composer
              compact
              placeholder="Share what you learned…"
              onPosted={(p) => {
                if (view === 'following') list.prepend(p)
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
        <div role="feed" aria-busy={list.loading} aria-label={VIEWS.find((v) => v.id === view)?.label}>
          <PostList list={list} empty={empty} />
        </div>
      </div>
      {wide && (
        <aside className="fdi-rail" aria-label="Discover">
          <SocialSearch />
          <TopicsRail />
          {view === 'explore' && <PeopleToFollow />}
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
