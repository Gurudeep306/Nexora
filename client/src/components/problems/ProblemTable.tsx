/*
  The problem list (redesigned 2026-12 after shadcn/ui's "Tasks" data table,
  MIT, and LeetCode's problem list): one solid box of rows. Each row: your
  status, the title with its judge, id and topics underneath, the difficulty
  as a coloured dot, word and rating, and the row's tools (bookmark, open on
  the judge) at the end. The whole row opens the problem. On a phone the
  columns fold into the title block.
*/
import { useNavigate } from 'react-router-dom'
import { Bookmark, BookmarkCheck, CheckCircle2, CircleDot, ExternalLink, XCircle } from 'lucide-react'
import { Tooltip } from '@/components/ui'
import { useSources } from '@/lib/sources'
import { cn } from '@/lib/utils'
import { parseTags, type Problem } from './types'
import { TopicChips } from '@/components/topics/TopicChips'
import { topicIds } from '@/lib/topics'
import './problems.css'

interface Props {
  problems: Problem[]
  bookmarkedIds: Set<number>
  onToggleBookmark: (problem: Problem) => void
  busyBookmarkId: number | null
  /** Filter by a topic (a click on a row's topic chip). */
  onPickTopic?: (id: string) => void
}

function StatusCell({ problem }: { problem: Problem }) {
  if (problem.solve_status === 'solved') {
    return (
      <Tooltip label={`Solved${problem.xp_earned ? ` · +${problem.xp_earned} XP` : ''}`}>
        <CheckCircle2 className="pp-status is-solved" aria-label="Solved" />
      </Tooltip>
    )
  }
  if (problem.solve_status === 'examples') {
    return (
      <Tooltip label={`Passed the examples (not the judge's full tests)${problem.xp_earned ? ` · +${problem.xp_earned} XP` : ''}`}>
        <CircleDot className="pp-status is-solved" aria-label="Passed the examples" />
      </Tooltip>
    )
  }
  if (problem.solve_status === 'attempted') {
    return (
      <Tooltip label={`Attempted${problem.attempts ? ` · ${problem.attempts} tries` : ''}`}>
        <XCircle className="pp-status is-tried" aria-label="Attempted" />
      </Tooltip>
    )
  }
  return (
    <span className="pp-status is-todo" aria-hidden="true">
      <span className="sr-only">Unsolved</span>
    </span>
  )
}

/** Easy below 1200, medium below 1600, hard from 1600 (the badge's own bands). */
function band(rating: number): 'easy' | 'medium' | 'hard' | null {
  if (!(rating > 0)) return null
  return rating < 1200 ? 'easy' : rating < 1600 ? 'medium' : 'hard'
}

export function ProblemTable({ problems, bookmarkedIds, onToggleBookmark, busyBookmarkId, onPickTopic }: Props) {
  const navigate = useNavigate()
  const sources = useSources()
  const judge = (id: string) => sources.find((s) => s.id === id)?.label ?? id

  return (
    <div className="pp-list ui-solid">
      <table aria-label="Problems">
        <thead>
          <tr>
            <th className="pp-c-status">
              <span className="sr-only">Status</span>
            </th>
            <th>Problem</th>
            <th className="pp-c-diff">Difficulty</th>
            <th className="pp-c-tools">
              <span className="sr-only">Tools</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {problems.map((p) => {
            const bookmarked = bookmarkedIds.has(p.id)
            // Topics when the pipeline found some; the judge's raw tags otherwise.
            const hasTopics = topicIds(p.topics).length > 0
            const tags = hasTopics ? [] : parseTags(p.tags).slice(0, 2)
            const b = band(p.rating)
            const open = () => navigate(`/solve/${p.id}`)
            return (
              <tr
                key={p.id}
                onClick={open}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') open()
                }}
                tabIndex={0}
                role="link"
                aria-label={`${p.title}, ${judge(p.platform)}${p.rating > 0 ? `, rated ${p.rating}` : ''}`}
                className={cn('pp-row', p.solve_status === 'solved' && 'is-solved')}
              >
                <td className="pp-c-status">
                  <StatusCell problem={p} />
                </td>
                <td className="pp-c-main">
                  <span className="pp-title">{p.title}</span>
                  <span className="pp-meta">
                    <span className="pp-judge" data-judge={p.platform}>
                      {judge(p.platform)}
                    </span>
                    <span className="pp-id">{p.problem_id}</span>
                    {tags.map((t) => (
                      <span key={t} className="pp-tag" title={t}>
                        {t}
                      </span>
                    ))}
                    {/* On a phone the difficulty joins the meta line. */}
                    {b && (
                      <span className="pp-diff pp-diff--inline" data-band={b}>
                        <i aria-hidden="true" />
                        {p.rating}
                      </span>
                    )}
                  </span>
                  {hasTopics && (
                    <span onClick={(e) => e.stopPropagation()} className="pp-topics-row">
                      <TopicChips topics={p.topics} max={4} onPick={onPickTopic} />
                    </span>
                  )}
                </td>
                <td className="pp-c-diff">
                  {b ? (
                    <span className="pp-diff" data-band={b}>
                      <i aria-hidden="true" />
                      <span className="pp-diff-word">{b === 'easy' ? 'Easy' : b === 'medium' ? 'Medium' : 'Hard'}</span>
                      <span className="pp-diff-num">{p.rating}</span>
                    </span>
                  ) : (
                    <span className="pp-diff pp-diff--none">Unrated</span>
                  )}
                </td>
                <td className="pp-c-tools" onClick={(e) => e.stopPropagation()}>
                  <span className="pp-tools">
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(p)}
                      disabled={busyBookmarkId === p.id}
                      aria-label={bookmarked ? `Remove bookmark for ${p.title}` : `Bookmark ${p.title}`}
                      aria-pressed={bookmarked}
                      className={cn('pp-tool', bookmarked && 'is-on')}
                    >
                      {bookmarked ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
                    </button>
                    {p.url && (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${p.title} on ${judge(p.platform)}`}
                        className="pp-tool"
                      >
                        <ExternalLink className="size-4" />
                      </a>
                    )}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
