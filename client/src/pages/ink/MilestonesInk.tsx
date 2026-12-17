/*
  Milestones under Nexora Ink (docs/redesign/04-practice-gate.md §4.1): a
  typeset record of what you've done and the next few within reach. Plain
  names, "3 / 5" progress, the date earned and "% of members" as rarity. No
  XP, no lock tiles, no game names, no zero tiles (D26). Hidden milestones
  are only counted until earned. Data: GET /api/profile/:me/milestones
  (src/milestones.js).
*/
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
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

function Row({ it }: { it: Item }) {
  const share = pct(it.share)
  return (
    <li className="msi-row">
      <span className="msi-glyph" data-earned={it.earnedAt ? '' : undefined} aria-hidden="true" />
      <span className="msi-name">{it.name}</span>
      <span className="msi-progress tnum">
        {it.earnedAt ? (
          <>earned {date(it.earnedAt)}</>
        ) : (
          <span aria-label={`${it.progress} of ${it.target}`}>
            {it.progress.toLocaleString('en-IN')} / {it.target.toLocaleString('en-IN')}
          </span>
        )}
      </span>
      <span className="msi-share tnum">{share ?? ''}</span>
    </li>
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
            {groupName(g)}
          </h2>
          <ul className="msi-list">
            {list.map((it) => (
              <Row key={it.id} it={it} />
            ))}
          </ul>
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
      variant="narrow"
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
        <p className="msi-quiet" aria-busy="true">
          Loading…
        </p>
      ) : !list?.length ? (
        <div className="msi-empty">
          <p className="msi-quiet">{tab === 'earned' ? 'Your first milestone is one solve away.' : 'Nothing here yet.'}</p>
          <Link to="/problems" className="msi-link">
            Open a problem
          </Link>
        </div>
      ) : tab === 'next' ? (
        <ul className="msi-list">
          {list.map((it) => (
            <Row key={it.id} it={it} />
          ))}
        </ul>
      ) : (
        <Grouped items={list} />
      )}
      {d?.counts.hidden ? (
        <p className="msi-quiet msi-hidden">
          {d.counts.hidden} hidden {d.counts.hidden === 1 ? 'milestone' : 'milestones'}, described once earned.
        </p>
      ) : null}
    </IndexTemplate>
  )
}
