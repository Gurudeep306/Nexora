/*
  D5 Leaderboard tab under Nexora Ink: the subject's board as a plain table
  (rank, name, mastery), your own row marked in words, no rank glyphs. Data:
  GET /api/nexus/leaderboard?scope=subject (unchanged).
*/
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/sc/table'
import { Empty } from '@/components/page/Empty'
import { ErrorRow } from '@/components/page/ErrorRow'
import { IndexRowSkeleton } from '@/components/learn-kit'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import type { WebBoardResponse } from '@/components/nexus/types'

export function BoardTab({ subject }: { subject: string }) {
  const { user } = useAuth()
  const { data, loading, error, refetch } = useApi<WebBoardResponse>(() => api.get<WebBoardResponse>('/api/nexus/leaderboard', { query: { scope: 'subject', subject } }), [subject], {
    cacheKey: `nexus:board:subject:${subject}`,
  })
  if (loading && !data)
    return (
      <ol className="lk-index" aria-busy="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <IndexRowSkeleton key={i} />
        ))}
      </ol>
    )
  if (error && !data) return <ErrorRow message="Couldn't load the leaderboard." onRetry={refetch} />
  if (!data?.rows.length) return <Empty title="No one ranked yet" description="Finish a lesson in this subject to appear here." />
  const meOff = data.me && !data.rows.some((r) => r.username === data.me!.username) ? data.me : null
  return (
    <div className="sj-board">
      <Table className="sj-table">
        <TableHeader>
          <TableRow>
            <TableHead className="sj-num">Rank</TableHead>
            <TableHead>Name</TableHead>
            <TableHead className="sj-num">Mastery</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.rows.map((r) => {
            const me = r.username === user?.username
            return (
              <TableRow key={r.username} data-me={me || undefined} aria-current={me ? 'true' : undefined}>
                <TableCell className="sj-num t-num">{r.rank}</TableCell>
                <TableCell>
                  {r.displayName}
                  {me && <span className="sj-muted"> · you</span>}
                </TableCell>
                <TableCell className="sj-num t-num">{Math.round(r.score)}%</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
      {meOff && (
        <p className="sj-note t-num">
          You: rank {meOff.rank} · {Math.round(meOff.score)}% mastery
        </p>
      )}
    </div>
  )
}
