/*
  Milestones (lane P-B; research: docs/redesign/polish/research/progress.md):
  what you've earned and the next few within reach, as cards. Next: a
  progress bar and "3 more to go"; Earned: a grid of badges with the date and
  "% of members" as rarity (Duolingo's shelf, Apple Fitness awards); All:
  grouped, the ones not earned yet dimmed with their progress. Plain names,
  no XP, no lock tiles (D26); hidden milestones are only counted until
  earned. Data: GET /api/profile/:me/milestones (src/milestones.js).
*/
import { PageLoading } from '@/components/page/Loading'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { Illustrated } from '@/components/page/Illustrated'
import { Award } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import './milestones-ink.css'

interface Item {
  id: string
  name: string
  category: string
  group: string
  target: number
  progress: number
  remaining: number
  earnedAt: string | null
  share: number | null
}
interface Answer {
  own: boolean
  counts: { earned: number; total?: number; hidden?: number }
  latest: Item | null
  defaultTab?: 'next' | 'earned'
  next?: Item[]
  earned: Item[]
  all?: Item[]
  membersActive: number | null
}

const GROUP_NAME: Record<string, string> = {
  solving: 'Solving',
  streaks: 'Regular practice',
  difficulty: 'Harder problems',
  speed: 'Speed',
  platforms: 'Elsewhere',
  elsewhere: 'Elsewhere',
  general: 'General',
}
const groupName = (g: string) => GROUP_NAME[g] ?? g.charAt(0).toUpperCase() + g.slice(1)
const date = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const pct = (s: number | null) => (s == null ? null : s < 0.01 && s > 0 ? 'under 1% of members' : `${Math.round(s * 100)}% of members`)

const nf = (v: number) => v.toLocaleString('en-IN')

/** One milestone as a card: earned (a medal, the date) or on its way (a bar, what's left). */
function Card({ it }: { it: Item }) {
  const share = pct(it.share)
  const earned = !!it.earnedAt
  const p = Math.round((it.progress / Math.max(1, it.target)) * 100)
  return (
    <li className="msi-card" data-earned={earned || undefined}>
      <span className="msi-medal" aria-hidden="true">
        <Icon icon={Award} size={24} />
      </span>
      <span className="msi-card-text">
        <span className="msi-group-word">{groupName(it.group)}</span>
        <span className="msi-name">{it.name}</span>
        {earned ? (
          <span className="msi-meta tnum">Earned {date(it.earnedAt!)}</span>
        ) : (
          <>
            <span className="msi-bar" role="progressbar" aria-valuemin={0} aria-valuemax={it.target} aria-valuenow={it.progress} aria-label={`${it.name}: ${nf(it.progress)} of ${nf(it.target)}`}>
              <span style={{ inlineSize: `${Math.max(p ? 3 : 0, p)}%` }} />
            </span>
            <span className="msi-meta tnum">
              {it.progress > 0 ? `${nf(it.progress)} of ${nf(it.target)} · ${nf(it.remaining)} more to go` : it.target === 1 ? 'Not started' : `${nf(it.target)} to go`}
            </span>
          </>
        )}
        {share && <span className="msi-share tnum">{share}</span>}
      </span>
    </li>
  )
}

function Cards({ items }: { items: Item[] }) {
  return (
    <ul className="msi-cards">
      {items.map((it) => (
        <Card key={it.id} it={it} />
      ))}
    </ul>
  )
}

function Grouped({ items }: { items: Item[] }) {
  const groups = useMemo(() => {
    const m = new Map<string, Item[]>()
    for (const it of items) m.set(it.group, [...(m.get(it.group) ?? []), it])
    return [...m.entries()]
  }, [items])
  return (
    <>
      {groups.map(([g, list]) => (
        <section key={g} className="msi-group" aria-labelledby={`msi-g-${g}`}>
          <h2 id={`msi-g-${g}`} className="msi-h">
            {groupName(g)} <span className="msi-h-count tnum">{list.filter((x) => x.earnedAt).length} of {list.length}</span>
          </h2>
          <Cards items={list} />
        </section>
      ))}
    </>
  )
}

export default function MilestonesInk() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const name = user?.username ?? ''
  const res = useApi(() => (name ? api.get<{ ok: true } & Answer>(`/api/profile/${encodeURIComponent(name)}/milestones`) : Promise.resolve(null)), [name], { cacheKey: `milestones:${name}` })
  const d = res.data
  const tab = (params.get('tab') as 'next' | 'earned' | 'all' | null) ?? d?.defaultTab ?? 'next'
  const total = d?.counts.total ?? d?.all?.length ?? 0
  const fact = d ? (d.latest ? `${d.counts.earned} of ${total} · latest: ${d.latest.name}, ${date(d.latest.earnedAt!)}` : `${d.counts.earned} of ${total}`) : undefined
  const list = tab === 'earned' ? d?.earned : tab === 'all' ? d?.all : d?.next
  return (
    <IndexTemplate
      header={
        <PageHeader
          title="Milestones"
          fact={fact}
          tabs={[
            { label: `Next ${d?.next?.length ?? ''}`.trim(), to: '?tab=next', current: tab === 'next' },
            { label: `Earned ${d?.counts.earned ?? ''}`.trim(), to: '?tab=earned', current: tab === 'earned' },
            { label: `All ${total || ''}`.trim(), to: '?tab=all', current: tab === 'all' },
          ]}
        />
      }
    >
      {!user ? (
        <p className="msi-quiet">
          <Link to="/auth" className="msi-link">
            Sign in
          </Link>{' '}
          to see your milestones.
        </p>
      ) : res.error && !d ? (
        <p className="msi-quiet" role="alert">
          Milestones couldn't be loaded.{' '}
          <button type="button" className="msi-link" onClick={res.refetch}>
            Try again
          </button>
        </p>
      ) : !d ? (
        <PageLoading label="Loading milestones" />
      ) : !list?.length ? (
        <Illustrated
          scene="badge"
          title={tab === 'earned' ? 'Your first badge is one solve away' : 'Nothing here yet'}
          text="Milestones come from what you do: solving problems, coming back day after day, harder problems and other judges."
          steps={[
            { label: 'Open a problem', to: '/problems' },
            { label: 'See what is next', to: '?tab=next' },
          ]}
        />
      ) : (
        <>
          {tab !== 'all' && total > 0 && (
            <div className="msi-summary">
              <span className="msi-summary-bar" aria-hidden="true">
                <span style={{ inlineSize: `${Math.round((d.counts.earned / total) * 100)}%` }} />
              </span>
              <span className="msi-quiet tnum">
                {nf(d.counts.earned)} of {nf(total)} earned · {Math.round((d.counts.earned / total) * 100)}%
              </span>
            </div>
          )}
          {tab === 'all' ? <Grouped items={list} /> : <Cards items={list} />}
        </>
      )}
      {d?.counts.hidden ? (
        <p className="msi-quiet msi-hidden">
          {d.counts.hidden} hidden {d.counts.hidden === 1 ? 'milestone' : 'milestones'}, described once earned.
        </p>
      ) : null}
    </IndexTemplate>
  )
}
