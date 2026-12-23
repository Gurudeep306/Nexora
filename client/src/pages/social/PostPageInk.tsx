/*
  One post and its replies under Nexora Ink (docs/redesign/05 §3.3): Back,
  the post at full width (PostCard, flat), then ThreadInk with the reply box
  held at the bottom of the column. `r` writes a reply (when single-key
  shortcuts are on); Esc goes back. Not found: one sentence and Back to Feed.
*/
import { PageWait } from '@/components/page/Loading'
import { useAuth } from '@/context/AuthContext'
import { BackLink } from '@/components/social/BackLink'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { getShell } from '@/components/shell/shellStore'
import { PostCard } from '@/components/social/feed/PostCard'
import { ThreadInk, type ThreadHandle } from '@/components/social/feed/ThreadInk'
import { isTyping } from '@/components/social/feed/feedInk'
import { errorText } from '@/components/social/feed/lib'
import { displayName, type Post } from '@/components/social/feed/types'
import { api } from '@/lib/api'
import '@/components/social/feed/feed-ink.css'
import './post-tag-ink.css'

export default function PostPageInk() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState<Post | null>(null)
  const { user } = useAuth()
  const [solveError, setSolveError] = useState<string | null>(null)
  // The doubt's asker marks (or clears) the reply that solved it.
  const solve = async (commentId: number | null) => {
    if (!post) return
    setSolveError(null)
    try {
      const r = await api.post<{ post: Post }>(`/api/social/posts/${post.id}/solved`, { comment_id: commentId })
      setPost(r.post)
    } catch (e) {
      setSolveError(e instanceof Error ? e.message : "Couldn't mark the answer")
    }
  }
  const [error, setError] = useState<string | null>(null)
  const thread = useRef<ThreadHandle>(null)

  useEffect(() => {
    setPost(null)
    setError(null)
    api
      .get<{ post: Post }>(`/api/social/posts/${encodeURIComponent(id ?? '')}`)
      .then((r) => setPost(r.post))
      .catch((e) => setError(errorText(e, 'Post not found')))
  }, [id])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target as Element | null)) return
      if (document.querySelector('[role="dialog"], [role="menu"]')) return
      if (e.key === 'r' && getShell().account.singleKeys) {
        e.preventDefault()
        thread.current?.focusBox()
      } else if (e.key === 'Escape') {
        navigate(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  return (
    <div className="fdi pti">
      <div className="fdi-col">
        <BackLink />
        {error ? (
          <div className="pti-missing" role="status">
            <h1>This post was deleted or never existed.</h1>
            <p>It may also be private to its author&rsquo;s followers.</p>
            <Button variant="secondary" render={<Link to="/social" />}>
              Back to Feed
            </Button>
          </div>
        ) : !post ? (
          <div className="pti-skel pti-skel-post" aria-busy="true">
            <PageWait label="Loading the post" />
            <span />
            <span />
            <span />
          </div>
        ) : (
          <>
            <h1 className="sr-only">Post by {displayName(post.author)}</h1>
            <PostCard post={post} expanded bare onChange={setPost} onRemove={() => navigate('/social')} onReply={() => thread.current?.focusBox()} />
            {solveError && (
              <p className="pti-problem" role="alert">
                {solveError}
              </p>
            )}
            <ThreadInk
              ref={thread}
              postId={post.id}
              postAuthor={displayName(post.author)}
              onCount={(d) => setPost((p) => (p ? { ...p, counts: { ...p.counts, comments: Math.max(0, p.counts.comments + d) } } : p))}
              solvedId={post.doubt ? (post.solved_comment_id ?? null) : null}
              onSolve={post.doubt && user?.username === post.author.username ? (commentId) => void solve(commentId) : undefined}
            />
          </>
        )}
      </div>
    </div>
  )
}
