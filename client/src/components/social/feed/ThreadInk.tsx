/*
  A post's replies under Nexora Ink (docs/redesign/05 §3.3).

    Replies · 14                                  Top | Newest
    (B) Ravi · 2 h   Nice, but what about…
     │  (A) Asha · 1 h   Good point…               one indent, a 1px line
    ───────────────────────────────────────────────────────────
    [ Reply to Asha…                                ] [Reply]   sticky

  Flat rows; a reply to a reply sits under its top-level reply with one thin
  line from the parent's avatar, drawn only while there is a run. Like,
  Reply, and ⋯ (Edit, Delete with Undo, Report, moderator Remove/Restore).
  `?reply=<id>` scrolls to that reply and marks it for 1.5 s; `?sort=` keeps
  Top or Newest in the address. The words come from ./threadData.ts (tested).
  Same API as the older thread: /api/social/posts/:id/comments (?sort=top|new),
  /api/social/comments/:id (PATCH, DELETE, like).
*/
import { personPicture } from '@/lib/avatar'
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CircleCheck, Ellipsis, Heart } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { PersonAvatar } from '@/components/sc/avatar'
import { Button } from '@/components/sc/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Segmented } from '@/components/sc/segmented'
import { toast } from '@/components/shell/feedback/toast'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/lib/api'
import { timeAgo } from '@/lib/utils'
import { ReportDialog } from './ReportDialog'
import { RichText } from './RichText'
import { errorText, useSocialPerms } from './lib'
import { liveCount, replyPrefix, replyTarget, repliesHeading, sortFrom, threads, type Sort } from './threadData'
import type { Comment } from './types'
import { displayName, profilePath } from './types'

export type ThreadHandle = { focusBox: () => void }

type Props = {
  postId: number
  postAuthor: string
  locked?: boolean
  onCount?: (delta: number) => void
  /** A doubt's answer: the reply its asker marked (shown first, with an Answer mark). */
  solvedId?: number | null
  /** Given only to the doubt's asker: mark a reply as the answer, or clear it (null). */
  onSolve?: (commentId: number | null) => void
}

export const ThreadInk = forwardRef<ThreadHandle, Props>(function ThreadInk({ postId, postAuthor, locked, onCount, solvedId, onSolve }, ref) {
  const [params, setParams] = useSearchParams()
  const sort = sortFrom(params.get('sort'))
  const target = replyTarget(params.get('reply'))
  const [comments, setComments] = useState<Comment[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [hidden, setHidden] = useState<Set<number>>(new Set())
  const [replyTo, setReplyTo] = useState<Comment | null>(null)
  const [flash, setFlash] = useState<number | null>(null)
  const box = useRef<HTMLTextAreaElement>(null)
  const { me } = useSocialPerms()

  useImperativeHandle(ref, () => ({ focusBox: () => box.current?.focus() }), [])

  useEffect(() => {
    let live = true
    setError(null)
    api
      .get<{ comments: Comment[] }>(`/api/social/posts/${postId}/comments`, { query: { sort } })
      .then((r) => live && setComments(r.comments))
      .catch((e) => live && setError(errorText(e, 'Couldn’t load the replies.')))
    return () => {
      live = false
    }
  }, [postId, sort])

  // ?reply=<id>: scroll the list (not the page's other parts) to it and mark it for 1.5 s.
  useEffect(() => {
    if (!comments || target == null) return
    const el = document.getElementById(`reply-${target}`)
    if (!el) return
    el.scrollIntoView({ block: 'center' })
    setFlash(target)
    const t = window.setTimeout(() => setFlash(null), 1500)
    return () => window.clearTimeout(t)
  }, [comments, target])

  const shown = useMemo(() => (comments ?? []).filter((c) => !hidden.has(c.id)), [comments, hidden])
  const groups = useMemo(() => threads(shown), [shown])

  const add = async (body: string) => {
    const r = await api.post<{ comment: Comment }>(`/api/social/posts/${postId}/comments`, { body, parent_id: replyTo?.id })
    setComments((cur) => [...(cur ?? []), r.comment])
    onCount?.(1)
    setReplyTo(null)
  }
  const update = (c: Comment) => setComments((cur) => cur?.map((x) => (x.id === c.id ? c : x)) ?? cur)
  const remove = (c: Comment) => {
    setHidden((h) => new Set(h).add(c.id))
    onCount?.(-1)
    toast.undo('Reply deleted', {
      undo: () => {
        setHidden((h) => {
          const n = new Set(h)
          n.delete(c.id)
          return n
        })
        onCount?.(1)
      },
      commit: () =>
        api.delete(`/api/social/comments/${c.id}`).then(
          () => setComments((cur) => cur?.filter((x) => x.id !== c.id) ?? cur),
          () => {
            setHidden((h) => {
              const n = new Set(h)
              n.delete(c.id)
              return n
            })
            onCount?.(1)
            toast.event('That reply couldn’t be deleted', { description: 'It is back in the list.' })
          },
        ),
    })
  }
  const answer = (c: Comment) => {
    setReplyTo(c)
    window.requestAnimationFrame(() => box.current?.focus())
  }
  const setSort = (s: Sort) => {
    const next = new URLSearchParams(params)
    if (s === 'top') next.delete('sort')
    else next.set('sort', s)
    next.delete('reply')
    setParams(next, { replace: true })
  }

  const count = liveCount(shown)
  const rootAuthor = replyTo ? (groups.find((g) => g.root.id === replyTo.id || g.replies.some((r) => r.id === replyTo.id))?.root.author.username ?? null) : null

  return (
    <section className="pti-thread" aria-labelledby="pti-replies">
      <header className="pti-thread-head">
        <h2 id="pti-replies">{repliesHeading(count)}</h2>
        {count > 1 && (
          <Segmented<Sort>
            size="sm"
            label="Order of replies"
            value={sort}
            onValueChange={setSort}
            options={[
              { value: 'top', label: 'Top' },
              { value: 'new', label: 'Newest' },
            ]}
          />
        )}
      </header>
      {error ? (
        <p className="pti-muted" role="status">
          {error}
        </p>
      ) : !comments ? (
        <div className="pti-skel" aria-busy="true">
          <span />
          <span />
          <span />
        </div>
      ) : groups.length === 0 ? (
        <p className="pti-muted">{locked ? 'Replies are off.' : 'No replies yet. Say what you think.'}</p>
      ) : (
        <ul className="pti-list">
          {[...groups].sort((a, b) => Number(b.root.id === solvedId) - Number(a.root.id === solvedId)).map(({ root, replies }) => (
            <li key={root.id} className="pti-group" data-run={replies.length > 0 ? '' : undefined} data-answer={root.id === solvedId ? '' : undefined}>
              {root.id === solvedId && <p className="pti-answer">Answer · marked by the asker</p>}
              <Reply c={root} flash={flash === root.id} me={me} onReply={locked ? undefined : () => answer(root)} onChange={update} onDelete={() => remove(root)} solved={root.id === solvedId} onSolve={onSolve ? () => onSolve(root.id === solvedId ? null : root.id) : undefined} />
              {replies.length > 0 && (
                <ul className="pti-replies">
                  {replies.map((r) => (
                    <li key={r.id}>
                      <Reply c={r} small flash={flash === r.id} me={me} onReply={locked ? undefined : () => answer(r)} onChange={update} onDelete={() => remove(r)} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
      {!locked && (
        <ReplyBox
          ref={box}
          key={replyTo?.id ?? 'post'}
          label={replyTo ? `Reply to ${displayName(replyTo.author)}` : `Reply to ${postAuthor}`}
          initial={replyPrefix(replyTo?.author ?? null, rootAuthor, me)}
          replying={replyTo ? displayName(replyTo.author) : null}
          onCancel={() => setReplyTo(null)}
          onSend={add}
        />
      )}
    </section>
  )
})

function Reply({ c, small, flash, me, onReply, onChange, onDelete, solved, onSolve }: { c: Comment; small?: boolean; flash: boolean; me: string; onReply?: () => void; onChange: (c: Comment) => void; onDelete: () => void; solved?: boolean; onSolve?: () => void }) {
  const { canModerate } = useSocialPerms()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(c.body)
  const [reporting, setReporting] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const mine = c.author.username === me
  const name = displayName(c.author)

  if (c.tombstone && !canModerate) {
    return (
      <article id={`reply-${c.id}`} className="pti-reply pti-gone" data-small={small ? '' : undefined}>
        <span className="pti-avatar-gap" aria-hidden="true" />
        <p>{c.tombstone === 'removed' ? 'This reply was removed by a moderator.' : 'This reply was deleted.'}</p>
      </article>
    )
  }

  const like = async () => {
    const next = { ...c, liked: !c.liked, likes: c.likes + (c.liked ? -1 : 1) }
    onChange(next)
    setProblem(null)
    try {
      if (next.liked) await api.put(`/api/social/comments/${c.id}/like`)
      else await api.delete(`/api/social/comments/${c.id}/like`)
    } catch (e) {
      onChange(c)
      setProblem(errorText(e, 'Couldn’t like it. Try again.'))
    }
  }
  const save = async () => {
    setProblem(null)
    try {
      const r = await api.patch<{ body: string; edited_at: number }>(`/api/social/comments/${c.id}`, { body: draft })
      onChange({ ...c, body: r.body, edited_at: r.edited_at })
      setEditing(false)
    } catch (e) {
      setProblem(errorText(e, 'Couldn’t save it. Try again.'))
    }
  }
  const moderate = async (action: 'remove' | 'restore') => {
    setProblem(null)
    try {
      await api.post(`/api/admin/content/${action}`, { content_type: 'comment', content_id: String(c.id), reason: 'Removed from the feed' })
      onChange({ ...c, removed: action === 'remove' })
    } catch (e) {
      setProblem(errorText(e, 'That didn’t work. Try again.'))
    }
  }

  return (
    <article id={`reply-${c.id}`} className="pti-reply" data-small={small ? '' : undefined} data-flash={flash ? '' : undefined} aria-label={`Reply from ${name}`}>
      <Link to={profilePath(c.author.username)} className="pti-avatar" tabIndex={-1} aria-hidden="true">
        <PersonAvatar name={name} src={personPicture(c.author)} id={c.author.username} size={small ? 'xs' : 'sm'} decorative />
      </Link>
      <div className="pti-main">
        <p className="pti-line">
          <Link to={profilePath(c.author.username)} className="pti-name">
            {name}
          </Link>
          <span className="pti-meta">
            {' · '}
            <time dateTime={new Date(c.created_at).toISOString()}>{timeAgo(c.created_at)}</time>
            {c.edited_at && ' · edited'}
            {c.removed && ' · removed by a moderator'}
          </span>
        </p>
        {editing ? (
          <div className="pti-edit">
            <textarea aria-label="Edit your reply" value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={1000} rows={2} />
            <div className="pti-edit-foot">
              <Button size="sm" variant="ghost" onClick={() => (setEditing(false), setDraft(c.body))}>
                Cancel
              </Button>
              <Button size="sm" onClick={() => void save()} disabled={!draft.trim() || draft === c.body}>
                Save
              </Button>
            </div>
          </div>
        ) : (
          <RichText text={c.body || ''} className="pti-body" />
        )}
        {problem && (
          <p className="pti-problem" role="alert">
            {problem}
          </p>
        )}
        <div className="pti-acts">
          <button type="button" className="pti-act" aria-pressed={c.liked} onClick={() => void like()}>
            <Icon icon={Heart} size={16} />
            <span>{c.liked ? 'Liked' : 'Like'}</span>
            {c.likes > 0 && <span className="tnum">{c.likes}</span>}
          </button>
          {onReply && (
            <button type="button" className="pti-act" onClick={onReply}>
              Reply
            </button>
          )}
          {onSolve && (
            <button type="button" className="pti-act pti-solve" aria-pressed={!!solved} onClick={onSolve}>
              <Icon icon={CircleCheck} size={16} />
              <span>{solved ? 'Answer' : 'Mark as answer'}</span>
            </button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`Reply from ${name}: more`} />}>
              <Icon icon={Ellipsis} size={16} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {mine && !c.removed && <DropdownMenuItem onClick={() => setEditing(true)}>Edit</DropdownMenuItem>}
              {mine && (
                <DropdownMenuItem variant="destructive" onClick={onDelete}>
                  Delete
                </DropdownMenuItem>
              )}
              {!mine && <DropdownMenuItem onClick={() => setReporting(true)}>Report…</DropdownMenuItem>}
              {canModerate && (!mine || c.removed) && (
                <>
                  <DropdownMenuSeparator />
                  {c.removed ? (
                    <DropdownMenuItem onClick={() => void moderate('restore')}>Restore (moderator)</DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem variant="destructive" onClick={() => void moderate('remove')}>
                      Remove (moderator)
                    </DropdownMenuItem>
                  )}
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <ReportDialog open={reporting} onClose={() => setReporting(false)} contentType="comment" contentId={c.id} targetUser={c.author.username} />
    </article>
  )
}

const ReplyBox = forwardRef<HTMLTextAreaElement, { label: string; initial: string; replying: string | null; onCancel: () => void; onSend: (body: string) => Promise<void> }>(function ReplyBox(
  { label, initial, replying, onCancel, onSend },
  ref,
) {
  const { user } = useAuth()
  const [body, setBody] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)
  const send = async () => {
    if (busy) return
    if (!body.trim()) {
      setProblem('Write something first.')
      return
    }
    setBusy(true)
    setProblem(null)
    try {
      await onSend(body)
      setBody('')
    } catch (e) {
      // The text stays where it was: never lose what someone wrote.
      setProblem(errorText(e, 'Not sent. Try again.'))
    } finally {
      setBusy(false)
    }
  }
  return (
    <form
      className="pti-box"
      onSubmit={(e) => {
        e.preventDefault()
        void send()
      }}
    >
      {replying && (
        <p className="pti-box-to">
          Replying to {replying}.{' '}
          <button type="button" className="pti-link" onClick={onCancel}>
            Reply to the post instead
          </button>
        </p>
      )}
      <div className="pti-box-row">
        {user && <PersonAvatar name={String(user.display_name || user.username)} src={personPicture(user)} id={user.username} size="sm" decorative />}
        <textarea
          ref={ref}
          aria-label={label}
          placeholder={`${label}…`}
          value={body}
          rows={1}
          maxLength={1000}
          onChange={(e) => (setBody(e.target.value), problem && setProblem(null))}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              void send()
            }
            if (e.key === 'Escape' && replying) {
              e.stopPropagation()
              onCancel()
            }
          }}
        />
        <Button type="submit" size="sm" loading={busy}>
          Reply
        </Button>
      </div>
      {problem && (
        <p className="pti-problem" role="alert">
          {problem}
        </p>
      )}
    </form>
  )
})
