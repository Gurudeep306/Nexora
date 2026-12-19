/*
  A topic under Nexora Ink (docs/redesign/05 §3.4): "#graphs", one fact
  ("128 posts · 34 people"), Follow topic (its posts join your Following
  feed: POST/DELETE /api/social/tags/:tag/follow), one line to the lesson
  when the tag names a subject or lesson exactly, then the posts as flat
  rows, newest first. No posts: one sentence and New post.
*/
import { BackLink } from '@/components/social/BackLink'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { Button } from '@/components/sc/button'
import { PostList, usePostList } from '@/components/social/feed/PostList'
import { errorText } from '@/components/social/feed/lib'
import { lessonFor, tagFacts } from '@/components/social/feed/threadData'
import type { FeedPage } from '@/components/social/feed/types'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { useLessonSearch } from '@/lib/lessonSearch'
import '@/components/social/feed/social.css'
import '@/components/social/feed/feed-ink.css'
import './post-tag-ink.css'

type TagPage = FeedPage & { stats: { posts: number; people: number }; following?: boolean }

export default function HashtagPageInk() {
  const tag = (useParams().tag ?? '').toLowerCase()
  const { user } = useAuth()
  const [stats, setStats] = useState<TagPage['stats'] | null>(null)
  const [following, setFollowing] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const list = usePostList(async (cursor) => {
    const r = await api.get<TagPage>(`/api/social/tags/${encodeURIComponent(tag)}`, { query: { cursor } })
    setStats(r.stats)
    if (!cursor) setFollowing(!!r.following)
    return r
  }, [tag])
  const search = useLessonSearch(tag.replace(/_/g, ' '), { limit: 8 })
  const lesson = lessonFor(tag, search.hits ?? [])

  const follow = async () => {
    const next = !following
    setBusy(true)
    setProblem(null)
    try {
      if (next) await api.post(`/api/social/tags/${encodeURIComponent(tag)}/follow`)
      else await api.delete(`/api/social/tags/${encodeURIComponent(tag)}/follow`)
      setFollowing(next)
    } catch (e) {
      setProblem(errorText(e, 'That didn’t work. Try again.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fdi pti">
      <div className="fdi-col">
        <BackLink />
        <PageHeader
          title={`#${tag}`}
          fact={tagFacts(stats) || undefined}
          secondary={
            user && following !== null ? (
              <Button variant="secondary" size="sm" loading={busy} aria-pressed={following} onClick={() => void follow()}>
                {following ? 'Following topic' : 'Follow topic'}
              </Button>
            ) : undefined
          }
        />
        {problem && (
          <p className="pti-problem" role="alert">
            {problem}
          </p>
        )}
        {following && <p className="pti-muted pti-tagline">Posts with #{tag} show in your Following feed.</p>}
        {lesson && (
          <p className="pti-tagline">
            Open the lesson:{' '}
            <Link className="pti-link" to={lesson.to}>
              {lesson.hint ? `${lesson.hint} → ${lesson.label}` : lesson.label}
            </Link>
          </p>
        )}
        <div role={list.items.length ? 'feed' : undefined} aria-label={list.items.length ? `Posts with #${tag}` : undefined} aria-busy={list.items.length ? list.loading : undefined}>
          <PostList
            list={list}
            empty={
              <div className="fdi-empty">
                <p>No posts with #{tag} yet.</p>
                <Button render={<Link to={`/social?tab=feed&compose=${encodeURIComponent(`#${tag} `)}`} />}>New post</Button>
              </div>
            }
          />
        </div>
      </div>
    </div>
  )
}
