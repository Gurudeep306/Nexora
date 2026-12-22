/*
  Nexora Ink: Problem sets (/problems/sets), docs/redesign/04-practice-gate.md §2.2.

  A tab of Problems (same header, "Sets" current) with a second underline row:
  Famous lists · Companies · Shared · Yours. Lists are the kit's DataTable
  (name and curator, problems, your progress as "12 / 150" over a 2px rule,
  updated). Companies is an A–Z jump row over a dense index. "New set" is the
  one primary, only on Yours. No cards, no "Series" eyebrow.
*/
import { PageLoading } from '@/components/page/Loading'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { Button } from '@/components/sc/button'
import { DataTable, dataColumns } from '@/components/sc/data-table'
import { EmptyState } from '@/components/sc/empty-state'
import { ErrorRow } from '@/components/page/ErrorRow'
import { SearchInput } from '@/components/ui'
import { CountLine } from '@/components/ink/CountLine'
import { NewSetDialog } from '@/components/problems/sets/SetDialogs'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { setPath, type SetCard, type SetList } from '@/lib/problemSets'
import { SET_TABS, byLetter, monthYear, setProgress, setTab } from './problemsLogic'
import './problems-ink.css'

const col = dataColumns<SetCard>()

function Progress({ solved, count }: { solved: number; count: number }) {
  const p = setProgress(solved, count)
  const pct = Math.round(p.share * 100)
  return (
    <span className="ips-prog" data-started={solved > 0 ? '' : undefined} data-done={count > 0 && solved >= count ? '' : undefined}>
      <span>
        {p.text}
        <span className="sr-only"> solved</span>
      </span>
      <span className="ips-rule" aria-hidden="true">
        <span style={{ width: `${pct}%` }} />
      </span>
      <span className="ips-pct" aria-hidden="true">{solved > 0 ? `${pct}%` : ''}</span>
    </span>
  )
}

/** A quiet tile with the set's initial (and its number, as in "B75"), so a long list scans by shape. */
function monogram(s: SetCard): string {
  const words = s.title.replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/)
  const num = words.slice(1).find((w) => /^\d{1,3}$/.test(w)) ?? ''
  const second = !num && words[1] && /^\p{L}/u.test(words[1]) ? words[1][0] : ''
  return ((words[0]?.[0] ?? '?') + (num || second)).toUpperCase()
}

function curator(s: SetCard): string {
  if (s.kind === 'company') return s.builtIn ? 'Contest problems and reports' : 'Reported by people here'
  if (s.owner) return s.visibility === 'private' ? 'Only you' : `@${s.owner}`
  if (s.sourceUrl) {
    try {
      return new URL(s.sourceUrl).hostname.replace(/^www\./, '')
    } catch {
      return ''
    }
  }
  return ''
}

export default function ProblemSetsInk() {
  const [params, setParams] = useSearchParams()
  const tab = setTab(params.get('tab'))
  const q = params.get('q') ?? ''
  const [typed, setTyped] = useState(q)
  const [seen, setSeen] = useState(q)
  if (q !== seen) {
    setSeen(q)
    setTyped(q)
  }
  const navigate = useNavigate()
  const { user } = useAuth()
  const [making, setMaking] = useState(false)

  const setQuery = (v: string) => {
    setTyped(v)
    setParams((p) => (v.trim() ? p.set('q', v.trim()) : p.delete('q'), p), { replace: true })
  }
  const list = useApi<SetList>(() => api.get<SetList>('/api/problem-sets', { query: { tab, q: q || undefined } }), [tab, q], { skip: tab === 'mine' && !user, cacheKey: `sets:${tab}:${q}` })
  const sets = useMemo(() => list.data?.sets ?? [], [list.data])

  const columns = useMemo(
    () => [
      col.accessor('title', {
        header: 'Set',
        size: 340,
        enableSorting: false,
        cell: (c) => (
          <span className="ips-set">
            <span className="ips-mono" aria-hidden="true">
              {monogram(c.row.original)}
            </span>
            <span className="ips-name">
              <span className="ips-title">{c.getValue()}</span>
              {curator(c.row.original) && <span className="ips-by">{curator(c.row.original)}</span>}
            </span>
          </span>
        ),
      }),
      col.accessor('count', { header: 'Problems', size: 110, enableSorting: false, cell: (c) => <span className="t-num">{c.getValue().toLocaleString('en-IN')}</span> }),
      col.accessor((s) => (s.count ? s.solved / s.count : 0), { id: 'progress', header: 'Your progress', size: 200, enableSorting: false, cell: (c) => <Progress solved={c.row.original.solved} count={c.row.original.count} /> }),
      // Built-in lists carry no date: the column only shows when some row has one.
      ...(sets.some((s) => monthYear(s.updatedAt))
        ? [col.accessor((s) => monthYear(s.updatedAt), { id: 'updated', header: 'Updated', size: 120, enableSorting: false, cell: (c) => <span className="ipb-quiet">{c.getValue() || '—'}</span> })]
        : []),
    ],
    [sets],
  )

  const header = (
    <PageHeader
      title="Problems"
      fact="Lists of problems to work through, with your progress on each."
      tabs={[
        { label: 'All problems', to: '/problems' },
        { label: 'Sets', to: '/problems/sets', current: true },
      ]}
      primary={
        tab === 'mine' && user ? (
          <Button variant="primary" onClick={() => setMaking(true)}>
            New set
          </Button>
        ) : undefined
      }
    />
  )

  const toolbar = (
    <div className="ips-bar">
      <nav aria-label="Kinds of set">
        <ul className="ips-sub">
          {SET_TABS.map((t) => (
            <li key={t.id}>
              <Link to={t.id === 'series' ? '/problems/sets' : `/problems/sets?tab=${t.id}`} aria-current={t.id === tab ? 'page' : undefined}>
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <SearchInput role="searchbox" value={typed} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')} placeholder="Search sets" aria-label="Search sets" containerClassName="ipb-search" />
    </div>
  )

  let body
  if (tab === 'mine' && !user) {
    body = <EmptyState kind="signed-out" align="start" glyphSize={20} title="Sign in to keep your own sets" action={<Button variant="secondary" render={<Link to="/auth?next=/problems/sets?tab=mine" />}>Sign in</Button>} />
  } else if (list.error && !list.data) {
    body = <ErrorRow message="Couldn't load the sets." onRetry={list.refetch} />
  } else if (list.data && !sets.length && !(list.data.reported?.length)) {
    body = q ? (
      <EmptyState kind="no-results" align="start" glyphSize={20} query={q} onClear={() => setQuery('')} />
    ) : tab === 'mine' ? (
      <EmptyState align="start" glyphSize={20} title="Make a list of problems to work through" description="Add problems from any judge, in your own order. Private until you share it." action={<Button variant="secondary" onClick={() => setMaking(true)}>New set</Button>} />
    ) : (
      <EmptyState align="start" glyphSize={20} title={tab === 'public' ? 'No shared sets yet' : 'Nothing here yet'} description={tab === 'public' ? 'Sets people make public appear here, most followed first.' : 'Lists appear once their problems are in the catalogue.'} />
    )
  } else if (tab === 'company') {
    body = <Companies sets={sets} reported={list.data?.reported ?? []} loading={!list.data} />
  } else {
    body = (
      <DataTable
        id={`sets-${tab}`}
        label={SET_TABS.find((t) => t.id === tab)!.label}
        columns={columns}
        data={sets}
        getRowId={(s) => s.id}
        titleColumn="title"
        phoneMeta={['progress']}
        numeric={['count']}
        loading={!list.data && list.loading}
        stale={list.loading && !!list.data}
        onOpen={(s) => navigate(setPath(s.id))}
        count={<CountLine text={`${sets.length.toLocaleString('en-IN')} ${sets.length === 1 ? 'set' : 'sets'}`} />}
      />
    )
  }

  return (
    <IndexTemplate header={header} toolbar={toolbar} className="ips">
      {body}
      {making && <NewSetDialog onClose={() => setMaking(false)} onMade={() => list.refetch()} />}
    </IndexTemplate>
  )
}

/** Companies: an A–Z jump row over a dense alphabetical index (name and count). */
function Companies({ sets, reported, loading }: { sets: SetCard[]; reported: { company: string; count: number }[]; loading: boolean }) {
  const all = useMemo(
    () => [
      ...sets.map((s) => ({ title: s.title, count: s.count, href: setPath(s.id) })),
      ...reported.map((r) => ({ title: r.company, count: r.count, href: `/problems/sets/company/${encodeURIComponent(r.company)}` })),
    ],
    [sets, reported],
  )
  const letters = byLetter(all)
  if (loading) return <PageLoading label="Loading companies" />
  return (
    <div>
      <nav aria-label="Jump to a letter">
        <ul className="ips-az">
          {letters.map((l) => (
            <li key={l.letter}>
              <a href={`#co-${l.letter}`}>{l.letter}</a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="ips-letters">
        {letters.map((l) => (
          <section key={l.letter} id={`co-${l.letter}`} className="ips-letter" aria-labelledby={`co-h-${l.letter}`}>
            <h2 id={`co-h-${l.letter}`}>{l.letter}</h2>
            <ul className="ips-co">
              {l.items.map((c) => (
                <li key={c.href}>
                  <Link to={c.href}>
                    <span>{c.title}</span>
                    <span>
                      {c.count.toLocaleString('en-IN')}
                      <span className="sr-only"> problems</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
