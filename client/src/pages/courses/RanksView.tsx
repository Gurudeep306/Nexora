/*
  Courses → Ranks under Nexora Ink (docs/redesign/03-learn.md §C3): standing
  among other learners as plain facts, in a real table. No XP number, dial,
  padlock or crown: the board's order is the fact. The member's own row is
  marked with the ink line and pinned under the top 50 when it is further down.

  The board API (/api/nexus/leaderboard) gives rank and name today; the
  Lessons, Questions and Rating columns wait for the server to report them
  (the practice plan adds rating), so they are left out rather than guessed.
*/
import { Link, useSearchParams } from 'react-router-dom'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { Segmented } from '@/components/sc/segmented'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/sc/table'
import { PersonAvatar } from '@/components/sc/avatar'
import { Skeleton } from '@/components/sc/skeleton'
import { ErrorRow } from '@/components/page/ErrorRow'
import type { WebBoardResponse, WebBoardRow } from '@/components/nexus/types'
import { BOARDS, boardFrom, rankRows, type Board } from './coursesData'

export default function RanksView() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const board = boardFrom(params.get('board'))
  const setBoard = (b: Board) =>
    setParams(
      (p) => {
        if (b === 'all') p.delete('board')
        else p.set('board', b)
        return p
      },
      { replace: true },
    )
  const res = useApi<WebBoardResponse>(() => api.get<WebBoardResponse>('/api/nexus/leaderboard', { query: { scope: board } }), [board], {
    cacheKey: `nexus:board:${board}:`,
  })
  const label = BOARDS.find((b) => b.value === board)!.label
  const { rows, pinned } = rankRows(res.data?.rows ?? [], res.data?.me)

  return (
    <section className="cr" aria-labelledby="cr-h">
      <div className="cr-head">
        <h2 id="cr-h" className="cx-h2">
          Leaderboard
        </h2>
        <Segmented label="Leaderboard" size="sm" value={board} onValueChange={setBoard} options={BOARDS} />
      </div>
      {!user && (
        <p className="cr-note">
          <Link to="/auth">Sign in</Link> to see where you stand.
        </p>
      )}
      {res.loading && !res.data ? (
        <div className="cr-sk" aria-hidden>
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="cr-sk-row" />
          ))}
        </div>
      ) : res.error && !res.data ? (
        <ErrorRow message="Couldn't load the leaderboard." onRetry={res.refetch} />
      ) : !rows.length ? (
        <p className="cr-note">{board === 'friends' ? 'No friends on the board yet. Add friends from Community.' : 'No one on the board yet. Finish a lesson or solve a problem to be the first.'}</p>
      ) : (
        <>
          <Table className="cr-table">
            <TableCaption className="sr-only">Leaderboard, {label.toLowerCase()}</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead numeric className="cr-rank">
                  #
                </TableHead>
                <TableHead>Name</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <RankLine key={r.username} r={r} me={r.username === user?.username} />
              ))}
              {pinned && (
                <>
                  <TableRow className="cr-gap" aria-hidden>
                    <TableCell colSpan={2}>⋯</TableCell>
                  </TableRow>
                  <RankLine r={pinned} me />
                </>
              )}
            </TableBody>
          </Table>
          {rows.length === 1 && rows[0].username === user?.username && <p className="cr-note">Only you so far. Invite a friend from Community.</p>}
        </>
      )}
    </section>
  )
}

function RankLine({ r, me }: { r: WebBoardRow; me: boolean }) {
  const name = r.displayName || r.username
  return (
    <TableRow className="cx-rank-row" data-me={me || undefined} aria-current={me ? 'true' : undefined}>
      <TableCell numeric className="cr-rank">
        {r.rank}
      </TableCell>
      <TableCell>
        <Link to={`/u/${encodeURIComponent(r.username)}`} className="cr-name">
          <PersonAvatar name={name} src={r.avatar} id={r.username} size="sm" decorative />
          <span>{me ? `${name} (you)` : name}</span>
        </Link>
      </TableCell>
    </TableRow>
  )
}
