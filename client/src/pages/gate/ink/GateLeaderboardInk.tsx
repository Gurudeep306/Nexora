/*
  Leaderboard under Nexora Ink (docs/redesign/04-practice-gate.md §3.13): a
  calm ranking by GATE marks, or by the most active days over 90 days. The
  rule (the server's minimum answers) is in the caption and under the
  table; your row is pinned when it is off the list or not yet eligible.
  Data: GET /api/gate/leaderboard?period=&board=&scope= (src/gate/leaderboard.js).
*/
import { Link, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Segmented } from '@/components/sc/segmented'
import { ErrorRow } from '@/components/page/ErrorRow'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { GATE_ROUTES, gateApi, type LeaderboardRow } from '@/gate/api'
import { GateFrame } from '@/gate/ink/GateFrame'
import './leaderboard-ink.css'

type Board = 'marks' | 'consistent'
type Period = 'week' | 'month' | 'all'
type Scope = 'everyone' | 'friends' | 'college'
const PERIOD_WORDS: Record<Period, string> = { week: 'this week', month: 'this month', all: 'so far' }
const score = (n: number) => (Math.round(n * 100) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const initials = (s: string) =>
  s
    .split(/[\s_.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('') || '?'

function Who({ row, me }: { row: Pick<LeaderboardRow, 'username' | 'displayName' | 'avatar'>; me?: boolean }) {
  const name = row.displayName || row.username
  const photo = row.avatar && /^(https?:|\/uploads\/)/.test(row.avatar) ? row.avatar : null
  return (
    <span className="lbi-who">
      <span className="lbi-av" aria-hidden="true">
        {photo ? <img src={photo} alt="" /> : initials(name)}
      </span>
      {me ? (
        <span>You</span>
      ) : (
        <Link to={`/u/${encodeURIComponent(row.username)}`} className="lbi-name">
          {name}
        </Link>
      )}
    </span>
  )
}

export default function GateLeaderboardInk() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const board: Board = params.get('board') === 'consistent' ? 'consistent' : 'marks'
  const p = params.get('period')
  const period: Period = p === 'month' || p === 'all' ? p : 'week'
  const s = params.get('scope')
  const scope: Scope = s === 'friends' || s === 'college' ? s : 'everyone'
  const res = useApi(() => gateApi.leaderboard(period, { board, scope }), [period, board, scope], { cacheKey: `gate:lb:${board}:${period}:${scope}` })
  const d = res.data
  const set = (k: string, v: string, def: string) =>
    setParams(
      (prev) => {
        const n = new URLSearchParams(prev)
        if (v === def) n.delete(k)
        else n.set(k, v)
        return n
      },
      { replace: true },
    )

  const min = d?.rule.minAnswers ?? 20
  const rule =
    board === 'consistent'
      ? `Ranked by days with a graded answer over the last ${d?.rule.days ?? 90} days. Members appear with at least ${min} graded answers in that time.`
      : `Ranked by GATE marks (negative marking included) ${PERIOD_WORDS[period]}. Members appear with at least ${min} graded answers ${period === 'all' ? 'in all' : PERIOD_WORDS[period]}.`
  const rows = d?.rows ?? []
  const you = d?.you
  const youListed = !!you && rows.some((r) => r.username === user?.username)

  return (
    <GateFrame title="Leaderboard" fact={d ? `${d.eligible.toLocaleString('en-IN')} ${d.eligible === 1 ? 'member' : 'members'} on this board.` : undefined}>
      <div className="lbi">
        <div className="lbi-tools">
          <Segmented
            label="Board"
            value={board}
            onValueChange={(v) => set('board', v, 'marks')}
            options={[
              { value: 'marks', label: 'Marks' },
              { value: 'consistent', label: 'Most consistent (90 days)' },
            ]}
            size="sm"
          />
          {board === 'marks' && (
            <Segmented
              label="Period"
              value={period}
              onValueChange={(v) => set('period', v, 'week')}
              options={[
                { value: 'week', label: 'This week' },
                { value: 'month', label: 'This month' },
                { value: 'all', label: 'All time' },
              ]}
              size="sm"
            />
          )}
          <Segmented
            label="Who"
            value={scope}
            onValueChange={(v) => set('scope', v, 'everyone')}
            options={[
              { value: 'everyone', label: 'Everyone' },
              { value: 'friends', label: 'Friends' },
              { value: 'college', label: 'My college' },
            ]}
            size="sm"
          />
        </div>
        {scope === 'college' && d && d.collegeSet === false && <p className="lbi-quiet">College boards start once profiles carry a college. Until then this board is empty.</p>}
        {res.error && !d ? (
          <ErrorRow message="The leaderboard couldn't load." onRetry={res.refetch} />
        ) : !d ? (
          <p className="lbi-quiet">Loading the board…</p>
        ) : rows.length === 0 ? (
          <div className="lbi-empty">
            <p>
              No one has {min} graded answers {board === 'consistent' ? 'in the last 90 days' : PERIOD_WORDS[period]} yet.
              {board === 'marks' && period === 'week' ? ' Answers from Monday count.' : ''}
            </p>
            <Button variant="outline" render={<Link to={GATE_ROUTES.pyqs} />}>
              Practise
            </Button>
          </div>
        ) : (
          <table className="lbi-table">
            <caption className="sr-only">{rule}</caption>
            <thead>
              <tr>
                <th scope="col" className="lbi-num">
                  Rank
                </th>
                <th scope="col">Name</th>
                <th scope="col" className="lbi-num">
                  {board === 'consistent' ? 'Active days' : 'Marks'}
                </th>
                <th scope="col" className="lbi-num lbi-wide">
                  Answered
                </th>
                <th scope="col" className="lbi-num lbi-wide">
                  Right
                </th>
                {board === 'marks' && (
                  <th scope="col" className="lbi-num lbi-wide">
                    Active days
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const mine = r.username === user?.username
                return (
                  <tr key={r.username} aria-current={mine ? 'true' : undefined} className={mine ? 'lbi-me' : undefined}>
                    <td className="lbi-num">{r.rank}</td>
                    <td>
                      <Who row={r} me={mine} />
                    </td>
                    <td className="lbi-num lbi-main">{board === 'consistent' ? (r.activeDays ?? 0) : score(r.score)}</td>
                    <td className="lbi-num lbi-wide">{r.attempted}</td>
                    <td className="lbi-num lbi-wide">{Math.round(r.accuracy)}%</td>
                    {board === 'marks' && <td className="lbi-num lbi-wide">{r.activeDays ?? '–'}</td>}
                  </tr>
                )
              })}
            </tbody>
            {you && !youListed && (
              <tfoot>
                <tr className="lbi-me">
                  <td className="lbi-num">{you.rank ?? '–'}</td>
                  <td>
                    <Who row={{ username: user?.username ?? '', displayName: user?.username }} me />
                    {!you.eligible && you.needed != null && <span className="lbi-need">You need {you.needed} more answers to appear</span>}
                  </td>
                  <td className="lbi-num lbi-main">{board === 'consistent' ? (you.activeDays ?? 0) : score(you.score)}</td>
                  <td className="lbi-num lbi-wide">{you.attempted}</td>
                  <td className="lbi-num lbi-wide">{you.attempted ? `${Math.round(you.accuracy)}%` : '–'}</td>
                  {board === 'marks' && <td className="lbi-num lbi-wide">{you.activeDays ?? '–'}</td>}
                </tr>
              </tfoot>
            )}
          </table>
        )}
        <p className="lbi-quiet lbi-rule">{rule}</p>
      </div>
    </GateFrame>
  )
}
