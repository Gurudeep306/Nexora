/*
  Nexora Ink: Workshop (/workshop), docs/redesign/04-practice-gate.md §2.6.

  Template "Index": "New problem" is the one primary; tabs Yours · Everyone's
  · Contests as links (?tab=). Yours is a table of your problems with a status
  word, the number of tests, five check glyphs (statement · samples · tests ·
  limits · editorial, after Polygon's pipeline) with a text equivalent, and
  when it was last edited; a row opens its editor (/workshop/:id). Delete
  hides the row at once with Undo for a few seconds before it is sent. No
  zero tiles.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { IndexTemplate } from '@/components/page/templates'
import { Button } from '@/components/sc/button'
import { DataTable, dataColumns } from '@/components/sc/data-table'
import { DropdownMenuItem } from '@/components/sc/dropdown-menu'
import { EmptyState } from '@/components/sc/empty-state'
import { Illustrated } from '@/components/page/Illustrated'
import { CountLine } from '@/components/ink/CountLine'
import { useViewport } from '@/components/shell/useViewport'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { PHASE_LABEL, contestUrl, timingLine, type ContestSummary } from '@/components/contests/hosted/api'
import { CheckGlyphs } from './CheckGlyphs'
import { checksLine, checksOf, editedText, formOf, parseList, statusWord, type ProblemRow } from './workshopLogic'
import './workshop-ink.css'

type Tab = 'yours' | 'everyone' | 'contests'
const TABS: Tab[] = ['yours', 'everyone', 'contests']
const TAB_LABEL: Record<Tab, string> = { yours: 'Yours', everyone: "Everyone's", contests: 'Contests' }
const UNDO_MS = 6000

interface Row {
  id: number
  title: string
  creator: string
  rating: number
  tests: number
  status: 'Ready' | 'Draft'
  checks: ReturnType<typeof checksOf>
  edited: string
  editedAt: string
}
const col = dataColumns<Row>()

export default function WorkshopInk() {
  const { user } = useAuth()
  const me = user?.username ?? ''
  const navigate = useNavigate()
  const vp = useViewport()
  const [params] = useSearchParams()
  const [now] = useState(() => Date.now())
  const problems = useApi<{ problems: ProblemRow[] }>(() => api.get('/api/custom-problems'), [me])
  const hosted = useApi<{ hosting: ContestSummary[] }>(() => api.get('/api/hosted/mine'), [me], { skip: !me })
  // Deleted here, waiting out the Undo time.
  const [gone, setGone] = useState<{ row: Row; timer: ReturnType<typeof setTimeout> } | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const goneRef = useRef(gone)
  useEffect(() => {
    goneRef.current = gone
  }, [gone])

  const rows = useMemo<Row[]>(
    () =>
      (problems.data?.problems ?? []).map((p) => {
        const f = formOf(p)
        const mine = !!me && p.creator === me
        const checks = checksOf(f, mine ? undefined : (p.hidden_count ?? parseList(p.testcases).length))
        const at = p.updated_at || p.created_at || ''
        return {
          id: p.id,
          title: p.title || 'Untitled problem',
          creator: p.creator || '',
          rating: Number(p.difficulty) || 1000,
          tests: mine ? parseList(p.testcases).length : (p.hidden_count ?? parseList(p.testcases).length),
          status: statusWord(checks),
          checks,
          edited: editedText(at, now),
          editedAt: at,
        }
      }),
    [problems.data, me, now],
  )
  const yours = rows.filter((r) => me && r.creator === me && r.id !== gone?.row.id)
  const everyone = rows.filter((r) => r.creator !== me)
  const hosting = hosted.data?.hosting ?? []
  const counts: Record<Tab, number> = { yours: yours.length, everyone: everyone.length, contests: hosting.length }
  const param = params.get('tab') as Tab | null
  const tab: Tab = param && TABS.includes(param) ? param : me ? 'yours' : 'everyone'

  // Delete with Undo: the row hides now and the request goes after UNDO_MS.
  const remove = useCallback(
    (row: Row) => {
      const prev = goneRef.current
      if (prev) {
        clearTimeout(prev.timer)
        void api.delete(`/api/custom-problems/${prev.row.id}`).catch(() => {})
      }
      const timer = setTimeout(() => {
        api
          .delete(`/api/custom-problems/${row.id}`)
          .then(() => problems.refetch())
          .catch(() => setNote(`Couldn't delete “${row.title}”.`))
          .finally(() => setGone((g) => (g?.row.id === row.id ? null : g)))
      }, UNDO_MS)
      setGone({ row, timer })
      setNote(null)
    },
    [problems],
  )
  // Leaving the page sends a pending delete straight away.
  useEffect(
    () => () => {
      const g = goneRef.current
      if (g) {
        clearTimeout(g.timer)
        void api.delete(`/api/custom-problems/${g.row.id}`).catch(() => {})
      }
    },
    [],
  )
  const undo = () => {
    if (!gone) return
    clearTimeout(gone.timer)
    setGone(null)
    setNote(`“${gone.row.title}” is back.`)
  }

  const yourColumns = useMemo(
    () => [
      col.accessor('title', { header: 'Name', size: 260, enableSorting: true }),
      col.accessor('status', {
        header: 'Status',
        size: 90,
        enableSorting: true,
        cell: (c) => <span className="iws-status" data-ready={c.getValue() === 'Ready' || undefined}>{c.getValue()}</span>,
      }),
      col.accessor('tests', { header: 'Tests', size: 70, enableSorting: true, cell: (c) => <span className="t-num">{c.getValue()}</span> }),
      ...(vp !== 'tablet'
        ? [
            col.accessor((r) => checksLine(r.checks), {
              id: 'checks',
              header: 'Checks',
              size: 150,
              enableSorting: false,
              cell: (c) => <CheckGlyphs checks={c.row.original.checks} />,
            }),
          ]
        : []),
      col.accessor('editedAt', {
        id: 'edited',
        header: 'Edited',
        size: 110,
        enableSorting: true,
        cell: (c) => (
          <time className="iws-quiet" dateTime={c.getValue()}>
            {c.row.original.edited}
          </time>
        ),
      }),
    ],
    [vp],
  )
  const everyoneColumns = useMemo(
    () => [
      col.accessor('title', { header: 'Name', size: 280, enableSorting: true }),
      col.accessor('creator', { header: 'By', size: 140, enableSorting: true, cell: (c) => (c.getValue() ? `@${c.getValue()}` : '') }),
      col.accessor('rating', { header: 'Rating', size: 80, enableSorting: true, cell: (c) => <span className="t-num">{c.getValue()}</span> }),
      col.accessor('tests', { header: 'Tests', size: 70, enableSorting: true, cell: (c) => <span className="t-num">{c.getValue()}</span> }),
    ],
    [],
  )

  const newProblem = (
    <Button render={<Link to={me ? '/workshop/new' : '/auth?next=/workshop/new'} />}>New problem</Button>
  )
  const tabs = TABS.map((t) => ({ label: `${TAB_LABEL[t]} ${counts[t]}`, to: `/workshop?tab=${t}`, current: t === tab }))

  let body: React.ReactNode
  if (tab === 'contests') {
    body = !me ? (
      <EmptyState align="start" glyphSize={20} title="Sign in to host contests" description="Make a contest from your problems and GATE questions." action={<Button variant="secondary" render={<Link to="/auth?next=/workshop?tab=contests" />}>Sign in</Button>} />
    ) : hosted.loading && !hosted.data ? (
      <ul className="iws-list" aria-busy="true" aria-label="Loading your contests"><li className="iws-skel" /><li className="iws-skel" /></ul>
    ) : !hosting.length ? (
      <Illustrated scene="people" title="Host your first contest" text="Use your problems, judge problems and GATE questions in a contest for friends or a class, with a live scoreboard." steps={[{ label: 'New contest', to: '/contests/new' }]} />
    ) : (
      <ul className="iws-list">
        {hosting.map((c) => (
          <li key={c.id} className="iws-item">
            <Link className="iws-name" to={c.status === 'draft' ? `/contests/${c.id}/edit` : contestUrl(c.code)}>
              {c.title}
            </Link>
            <span className="iws-quiet">{[timingLine(c), `${c.items ?? 0} question${c.items === 1 ? '' : 's'}`, `${c.people ?? 0} joined`].join(' · ')}</span>
            <span className="iws-phase">{PHASE_LABEL[c.phase]}</span>
          </li>
        ))}
      </ul>
    )
  } else if (tab === 'yours') {
    body = !me ? (
      <EmptyState align="start" glyphSize={20} title="Sign in to write problems" description="Write a problem with a statement, samples and hidden tests, then use it in your contests." action={<Button variant="secondary" render={<Link to="/auth?next=/workshop" />}>Sign in</Button>} />
    ) : !problems.loading && !problems.error && !yours.length ? (
      <Illustrated
        quiet
        scene="code"
        title="Write your first problem"
        text="A statement, samples and hidden tests. It checks itself as you write (statement, samples, tests, limits, editorial), and you can use it in your contests."
        steps={[
          { label: 'New problem', to: '/workshop/new' },
          { label: "See everyone's problems", to: '/workshop?tab=everyone' },
        ]}
      />
    ) : (
      <DataTable
        id="workshop-yours"
        label="Your problems"
        columns={yourColumns}
        data={yours}
        getRowId={(r) => String(r.id)}
        titleColumn="title"
        phoneMeta={['status', 'tests', 'edited']}
        numeric={['tests']}
        truncate={['title']}
        loading={problems.loading && !problems.data}
        error={problems.error && !problems.data ? "Couldn't load your problems." : null}
        onRetry={problems.refetch}
        count={<CountLine text={`${yours.length} problem${yours.length === 1 ? '' : 's'} · ${yours.filter((r) => r.status === 'Ready').length} ready`} />}
        onOpen={(r) => navigate(`/workshop/${r.id}`)}
        rowActions={(r) => (
          <>
            <DropdownMenuItem onClick={() => navigate(`/workshop/${r.id}`)}>Edit</DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate(`/solve/custom/${r.id}`)}>Open in Solve</DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={() => remove(r)}>
              Delete
            </DropdownMenuItem>
          </>
        )}
      />
    )
  } else {
    body = !problems.loading && !everyone.length ? (
      <EmptyState align="start" glyphSize={20} title="No one else's problems yet" description="Problems other members write show here once they save them." />
    ) : (
      <DataTable
        id="workshop-everyone"
        label="Everyone's problems"
        columns={everyoneColumns}
        data={everyone}
        getRowId={(r) => String(r.id)}
        titleColumn="title"
        phoneMeta={['creator', 'rating']}
        numeric={['rating', 'tests']}
        truncate={['title']}
        loading={problems.loading && !problems.data}
        error={problems.error && !problems.data ? "Couldn't load the problems." : null}
        onRetry={problems.refetch}
        count={<CountLine text={`${everyone.length} problem${everyone.length === 1 ? '' : 's'}`} />}
        onOpen={(r) => navigate(`/solve/custom/${r.id}`)}
      />
    )
  }

  return (
    <IndexTemplate header={<PageHeader title="Workshop" fact="Write your own problems and use them in contests." primary={newProblem} tabs={tabs} />}>
      <div className="iws-body">
        <p className="iws-note" role="status">
          {gone ? (
            <>
              Deleted “{gone.row.title}”.{' '}
              <Button variant="ghost" size="sm" onClick={undo}>
                Undo
              </Button>
            </>
          ) : (
            note
          )}
        </p>
        {body}
      </div>
    </IndexTemplate>
  )
}
