/*
  The Community leaderboard under Nexora Ink (docs/redesign/05 §6): a calm
  table of facts, not rewards (D26). Metric tabs Solved · Lessons done ·
  Active days, a period select and an Everyone | Friends switch, all kept in
  the address. No prizes and no yellow (05 §6); ranks are plain
  numbers. Your row carries the vermilion stop ("you are here", D3) and,
  when you are ranked below the rows shown, is pinned under the table.
  Data: GET /api/leaderboard?metric=&period=&scope= (src/leaderboard.js).
*/
import { Link, useSearchParams } from 'react-router-dom'
import { PersonAvatar } from '@/components/sc/avatar'
import { NativeSelect, NativeSelectOption } from '@/components/sc/native-select'
import { Delayed } from '@/components/page/Delayed'
import { api } from '@/lib/api'
import { useApi } from '@/hooks/useApi'
import { avatarSrc } from '../types'
import { LoadError, RowsSkeleton } from './FriendsTabInk'
import { Illustrated } from '@/components/page/Illustrated'
import { Button } from '@/components/sc/button'
import { SuggestedPeople } from './SuggestedPeople'
import { METRICS, PERIODS, SCOPES, boardEmpty, boardQuery, pinYou, type Metric, type Period, type Scope } from './people'
import './people-ink.css'

interface BoardRow {
  username: string
  value: number
  rank: number
  display_name?: string | null
  avatar_url?: string | null
}
interface Board {
  rows: BoardRow[]
  you: BoardRow | null
  total: number
}

export function LeaderboardTabInk({ me, onFind }: { me: string; onFind: () => void }) {
  const [params, setParams] = useSearchParams()
  const { metric, period, scope } = boardQuery((k) => params.get(k))
  const board = useApi<Board>(
    () => api.get('/api/leaderboard', { query: { metric, period, scope, limit: 50 } }),
    [metric, period, scope],
    { cacheKey: `lb:${metric}:${period}:${scope}` },
  )

  const set = (k: 'metric' | 'period' | 'scope', v: Metric | Period | Scope) => {
    const next = new URLSearchParams(params)
    next.set(k, v)
    setParams(next, { replace: true })
  }

  const rows = board.data?.rows ?? []
  const you = board.data?.you ?? null
  const unit = METRICS.find((m) => m.id === metric)!.unit
  const empty = board.data ? boardEmpty(rows, me, scope, period) : null

  return (
    <div className="ppl lbi">
      <div className="ppl-head lbi-head">
        <nav className="ph-tabs ppl-tabs" aria-label="Measure">
          {METRICS.map((m) => (
            <a
              key={m.id}
              href={`/social?tab=leaderboard&metric=${m.id}`}
              className="ph-tab"
              aria-current={metric === m.id ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault()
                set('metric', m.id)
              }}
            >
              {m.label}
            </a>
          ))}
        </nav>
        <div className="lbi-controls">
          <NativeSelect aria-label="Period" value={period} onChange={(e) => set('period', e.target.value as Period)} size="sm">
            {PERIODS.map((p) => (
              <NativeSelectOption key={p.id} value={p.id}>
                {p.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <div className="lbi-scope" role="radiogroup" aria-label="Who">
            {SCOPES.map((s) => (
              <button key={s.id} type="button" role="radio" aria-checked={scope === s.id} className="lbi-scope-item" onClick={() => set('scope', s.id)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {board.error ? (
        <LoadError onRetry={board.refetch} />
      ) : (
        <Delayed loading={board.loading && !board.data} fallback={<RowsSkeleton rows={10} />}>
          {empty && (
            <>
              <Illustrated scene="badge" title={empty} text="The board counts problems solved, lessons done and active days. Bring friends along, or solve a problem to move up.">
                <Button variant="primary" render={<Link to="/problems" />}>
                  Solve a problem
                </Button>
                <Button variant="secondary" onClick={onFind}>
                  Find people
                </Button>
              </Illustrated>
              <SuggestedPeople title="People to compete with" />
            </>
          )}
          {!empty && (
            <table className="lbi-table">
              <caption className="sr-only">
                {METRICS.find((m) => m.id === metric)!.label}, {PERIODS.find((p) => p.id === period)!.label.toLowerCase()}, {scope}
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="lbi-rank">
                    Rank
                  </th>
                  <th scope="col">Person</th>
                  <th scope="col" className="lbi-num">
                    {unit}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <Line key={r.username} r={r} mine={r.username === me} />
                ))}
              </tbody>
              {pinYou(rows, you) && you && (
                <tfoot>
                  <Line r={you} mine pinned />
                </tfoot>
              )}
            </table>
          )}
        </Delayed>
      )}
    </div>
  )
}

function Line({ r, mine, pinned }: { r: BoardRow; mine: boolean; pinned?: boolean }) {
  const name = r.display_name || r.username
  return (
    <tr className="lbi-row" data-mine={mine || undefined} data-pinned={pinned || undefined} aria-current={mine ? 'true' : undefined}>
      <td className="lbi-rank tnum" data-top={r.rank <= 3 || undefined}>
        {mine && <span className="lbi-stop" aria-hidden="true" />}
        {r.rank}
      </td>
      <td>
        <Link to={`/profile/${encodeURIComponent(r.username)}`} className="lbi-person">
          <PersonAvatar name={name} src={avatarSrc(r)} id={r.username} size="sm" decorative />
          <span className="lbi-name">{mine ? `${name} (you)` : name}</span>
          <span className="lbi-handle">@{r.username}</span>
        </Link>
      </td>
      <td className="lbi-num tnum">{r.value.toLocaleString('en-IN')}</td>
    </tr>
  )
}
