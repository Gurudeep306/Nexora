/*
  Nexora Ink: contest results (/contests/:id/results),
  docs/redesign/04-practice-gate.md §2.5.4.

  For everyone who took part, not only the host. Tabs Standings · Yours ·
  Questions (host). Standings is one table: rank, name, solved or marks,
  penalty, then a 56×36 cell per question drawn in DOMjudge's five states by
  shape, monochrome except "−n" in --err: first solve (ink fill with a notch),
  solved (ink fill), tried and wrong, pending while frozen ("?"), untried.
  Your row is pinned at the top when it is further down than the first ten. A name you may open (yours, or anyone's for
  the host) opens that person's breakdown in a side sheet. Everyone/Friends;
  a frozen banner; it refreshes every 30 s while live. On phones the table
  keeps rank, name, solved and penalty, and "Show all problems" adds the grid
  in its own sideways-scrolling box with the first two columns held.
*/
import { PageLoading } from '@/components/page/Loading'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/page/PageHeader'
import { Button } from '@/components/sc/button'
import { DropdownMenuItem } from '@/components/sc/dropdown-menu'
import { EmptyState } from '@/components/sc/empty-state'
import { Segmented } from '@/components/sc/segmented'
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { Switch } from '@/components/sc/switch'
import { useViewport } from '@/components/shell/useViewport'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { api } from '@/lib/api'
import { KIND_LABEL, PHASE_LABEL, TYPE_LABEL, contestUrl, marksOf, minutes, timingLine, type Analysis, type ContestSummary, type QType } from '@/components/contests/hosted/api'
import {
  cellName,
  cellState,
  cellText,
  filterRows,
  frozenLine,
  isCoding,
  itemTitle,
  letterOf,
  scoringCaption,
  type Kind,
  type StandingItem,
  type StandingRow,
  type Who,
} from './resultsLogic'
import './results-ink.css'

interface Standings {
  contest: ContestSummary
  host: boolean
  joined: boolean
  visible: boolean
  rows: StandingRow[]
  items: StandingItem[]
  paperMarksHidden: boolean
  frozen: { at: number; minute: number; hidden: boolean } | null
  scoring: { penaltyMins: number; mode?: 'points' | 'icpc' }
}
interface Person {
  username: string
  name: string
  review: boolean
  items: {
    idx: number
    kind: Kind
    title: string
    type: QType | null
    maxMarks: number
    attempted?: boolean
    correct?: boolean
    marks?: number
    timeMs?: number
    runs?: { verdict: string; passed: number; total: number; language: string | null; at: number }[]
    result?: { solved: boolean; tries: number; wrong: number; minutes: number | null }
  }[]
}

type Tab = 'standings' | 'yours' | 'questions'

function Breakdown({ id, username }: { id: string; username: string }) {
  const p = useApi<Person>(() => api.get(`/api/hosted/${id}/analysis/${encodeURIComponent(username)}`), [id, username])
  if (p.loading && !p.data) return <p className="irs-quiet">Loading…</p>
  if (p.error && !p.data) return <p className="irs-quiet" role="alert">{p.error}</p>
  if (!p.data) return null
  return (
    <ol className="irs-break">
      {p.data.items.map((it, i) => {
        const coding = isCoding(it.kind)
        const line = coding
          ? it.result?.solved
            ? `Solved at minute ${it.result.minutes ?? 0}${it.result.wrong ? ` after ${it.result.wrong} wrong ${it.result.wrong === 1 ? 'try' : 'tries'}` : ''}`
            : it.runs?.length
              ? `${it.runs.length} ${it.runs.length === 1 ? 'try' : 'tries'}, not solved`
              : 'Not tried'
          : !it.attempted
            ? 'Not answered'
            : p.data!.review && typeof it.marks === 'number'
              ? `${it.correct ? 'Right' : 'Wrong'} · ${marksOf(it.marks)} of ${it.maxMarks}${it.timeMs ? ` · ${minutes(it.timeMs)}` : ''}`
              : 'Answered · marks show after review'
        return (
          <li key={it.idx} className="irs-break-row">
            <span className="irs-letter" aria-hidden="true">{letterOf(i)}</span>
            <span className="irs-break-main">
              <span className="irs-break-title">
                <span className="sr-only">{letterOf(i)}: </span>
                {it.title}
              </span>
              <span className="irs-quiet">
                {KIND_LABEL[it.kind]}
                {it.type ? ` · ${TYPE_LABEL[it.type]}` : ''} · {line}
              </span>
              {coding && !!it.runs?.length && (
                <span className="irs-runs">
                  {it.runs.map((r, k) => (
                    <span key={k} className="irs-run" data-ok={r.verdict === 'AC' || undefined}>
                      {r.verdict}
                      {r.total ? ` ${r.passed}/${r.total}` : ''}
                    </span>
                  ))}
                </span>
              )}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** Your own row is pinned above the list only when it sits below this many rows. */
const PIN_AFTER = 10

export default function ResultsInk() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const me = user?.username ?? null
  const vp = useViewport()
  const [params] = useSearchParams()
  const [who, setWho] = useState<Who>('everyone')
  const [allProblems, setAllProblems] = useState(false)
  const [open, setOpen] = useState<{ username: string; name: string } | null>(null)

  const st = useApi<Standings>(() => api.get(`/api/hosted/${id}/standings`), [id])
  const host = !!st.data?.host
  const analysis = useApi<Analysis>(() => api.get(`/api/hosted/${id}/analysis`), [id], { skip: !host })
  const friendsApi = useApi<{ friends: { username: string }[] }>(() => api.get(`/api/friends/${encodeURIComponent(me ?? '')}`), [me], { skip: !me })
  const friends = useMemo(() => new Set((friendsApi.data?.friends ?? []).map((f) => f.username)), [friendsApi.data])

  // Refresh every 30 s while the contest is live.
  const live = st.data?.contest.phase === 'live'
  const refetch = st.refetch
  useEffect(() => {
    if (!live) return
    const t = setInterval(refetch, 30_000)
    return () => clearInterval(t)
  }, [live, refetch])

  if (st.error && !st.data) {
    const forbidden = st.error && /join/i.test(st.error)
    return (
      <div className="irs-page">
        <PageHeader title="Results" />
        <EmptyState
          align="start"
          glyphSize={20}
          title={forbidden ? 'Join the contest to see its results' : "Couldn't load the results"}
          description={forbidden ? 'Standings show to the people who took part and to the host.' : st.error}
          action={
            forbidden ? (
              <Button variant="secondary" render={<Link to="/contests?tab=yours" />}>
                Your contests
              </Button>
            ) : (
              <Button variant="secondary" onClick={st.refetch}>
                Try again
              </Button>
            )
          }
        />
      </div>
    )
  }
  if (!st.data) return <PageLoading label="Loading the results" />

  const d = st.data
  const c = d.contest
  const tabs: Tab[] = ['standings', ...(d.joined ? (['yours'] as Tab[]) : []), ...(host ? (['questions'] as Tab[]) : [])]
  const want = params.get('tab') as Tab | null
  const tab: Tab = want && tabs.includes(want) ? want : 'standings'
  const tabHref = (t: Tab) => {
    const p = new URLSearchParams(params)
    p.set('tab', t)
    return `/contests/${id}/results?${p.toString()}`
  }
  const tabLabel: Record<Tab, string> = { standings: 'Standings', yours: 'Yours', questions: 'Questions' }
  const coding = d.items.some((i) => isCoding(i.kind))
  const rows = filterRows(d.rows, who, friends, me)
  const mine = d.rows.find((r) => r.username === me)
  const canOpen = (u: string) => host || u === me
  const narrow = vp === 'phone' && !allProblems

  const nameCell = (r: StandingRow) => (
    <th scope="row" className="irs-name">
      {canOpen(r.username) ? (
        <button type="button" className="irs-name-btn" onClick={() => setOpen({ username: r.username, name: r.name || r.username })}>
          {r.username === me ? 'You' : r.name || r.username}
          <span className="sr-only">: open the breakdown</span>
        </button>
      ) : (
        <span>{r.name || r.username}</span>
      )}
      {r.name && r.username !== me && <span className="irs-handle">@{r.username}</span>}
    </th>
  )
  const row = (r: StandingRow, pinned = false) => (
    <tr key={`${pinned ? 'p' : 'r'}-${r.username}`} data-me={r.username === me || undefined} data-pinned={pinned || undefined}>
      <td className="irs-rank t-num">{r.rank}</td>
      {nameCell(r)}
      <td className="irs-num t-num">{coding ? r.solved : r.marks}</td>
      {coding && <td className="irs-num t-num">{r.penalty}</td>}
      {coding && d.items.some((i) => !isCoding(i.kind)) && <td className="irs-num t-num">{r.marks}</td>}
      {!narrow &&
        d.items.map((it, i) => {
          const cell = r.cells.find((x) => x.idx === it.idx)
          const state = cellState(cell)
          const name = cellName(letterOf(i), cell)
          return (
            <td key={it.idx} className="irs-cellwrap">
              <span className="irs-cell" data-state={state} title={name}>
                <span aria-hidden="true">{cellText(cell)}</span>
                <span className="sr-only">{name}</span>
              </span>
            </td>
          )
        })}
    </tr>
  )

  let body: React.ReactNode
  if (tab === 'questions' && host) {
    const a = analysis.data
    body = !a ? (
      <p className="irs-quiet">{analysis.error ?? 'Loading…'}</p>
    ) : (
      <div className="irs-scroll" tabIndex={0} role="region" aria-label="Questions">
        <table className="irs-table">
          <caption className="sr-only">How each question went</caption>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">Question</th>
              <th scope="col" className="irs-num">Tried</th>
              <th scope="col" className="irs-num">Right</th>
              <th scope="col" className="irs-num">Average marks</th>
              <th scope="col" className="irs-num">Average time</th>
            </tr>
          </thead>
          <tbody>
            {a.items.map((it, i) => {
              const per = a.perItem.find((p) => p.idx === it.idx)
              return (
                <tr key={it.idx}>
                  <td className="irs-rank">{letterOf(i)}</td>
                  <th scope="row" className="irs-name">
                    <span>{it.title}</span>
                    <span className="irs-handle">{KIND_LABEL[it.kind]}{it.type ? ` · ${TYPE_LABEL[it.type]}` : ''} · {marksOf(it.marks)}</span>
                  </th>
                  <td className="irs-num t-num">{per?.tried ?? 0}</td>
                  <td className="irs-num t-num">{per?.right ?? 0}</td>
                  <td className="irs-num t-num">{per ? Math.round(per.averageMarks * 100) / 100 : 0}</td>
                  <td className="irs-num t-num">{per?.averageTimeMs != null ? minutes(per.averageTimeMs) : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    )
  } else if (tab === 'yours' && me) {
    body = (
      <section className="irs-yours" aria-label="Your work, question by question">
        {mine && (
          <p className="irs-quiet">
            Rank {mine.rank} of {d.rows.length} · {coding ? `${mine.solved} solved · penalty ${mine.penalty}` : marksOf(mine.marks)}
          </p>
        )}
        <Breakdown id={id} username={me} />
      </section>
    )
  } else if (c.phase === 'upcoming' || c.phase === 'draft') {
    body = <EmptyState align="start" glyphSize={20} title="Standings open when the contest starts" description={timingLine(c)} />
  } else if (!d.rows.length) {
    body = <EmptyState align="start" glyphSize={20} title="No one has taken part yet" description="Results fill in as people answer." />
  } else {
    body = (
      <>
        <div className="irs-toolbar">
          {me && (
            <Segmented<Who>
              label="Show"
              size="sm"
              value={who}
              onValueChange={setWho}
              options={[
                { value: 'everyone', label: 'Everyone' },
                { value: 'friends', label: 'Friends' },
              ]}
            />
          )}
          {vp === 'phone' && (
            <label className="irs-switch">
              <Switch checked={allProblems} onCheckedChange={setAllProblems} />
              <span>Show all problems</span>
            </label>
          )}
        </div>
        {!d.visible && <p className="irs-banner">The host shows the standings {c.settings.standings === 'after' ? 'after the contest ends' : 'only to themselves'}. Here is your own row.</p>}
        {d.frozen && <p className="irs-banner">{frozenLine(d.frozen.minute, !d.frozen.hidden)}</p>}
        {who === 'friends' && rows.length <= 1 && <p className="irs-quiet">None of your friends took part.</p>}
        {d.visible && who === 'everyone' && <Podium rows={d.rows} coding={coding} me={me} />}
        {d.visible && coding && <ProblemStats items={d.items} rows={d.rows} />}
        <div className="irs-scroll" tabIndex={0} role="region" aria-label="Standings">
          <table className="irs-table" data-grid={!narrow || undefined}>
            <caption className="irs-caption">{scoringCaption(d.items, d.scoring.penaltyMins, d.scoring.mode)}</caption>
            <thead>
              <tr>
                <th scope="col" className="irs-rank">#</th>
                <th scope="col" className="irs-name">Name</th>
                <th scope="col" className="irs-num">{coding ? 'Solved' : 'Marks'}</th>
                {coding && <th scope="col" className="irs-num">Penalty</th>}
                {coding && d.items.some((i) => !isCoding(i.kind)) && <th scope="col" className="irs-num">Marks</th>}
                {!narrow &&
                  d.items.map((it, i) => (
                    <th key={it.idx} scope="col" className="irs-letter-h" title={itemTitle(letterOf(i), it)}>
                      {letterOf(i)}
                      <span className="sr-only"> ({itemTitle(letterOf(i), it)})</span>
                    </th>
                  ))}
              </tr>
            </thead>
            {mine && rows.findIndex((r) => r.username === me) >= PIN_AFTER && (
              <tbody className="irs-pinned" aria-label="Your row">
                {row(mine, true)}
              </tbody>
            )}
            <tbody>{rows.map((r) => row(r))}</tbody>
          </table>
        </div>
        {d.paperMarksHidden && d.items.some((i) => !isCoding(i.kind)) && <p className="irs-quiet">Marks for written questions show once answers can be reviewed.</p>}
      </>
    )
  }

  return (
    <div className="irs-page">
      <PageHeader
        title={c.title}
        fact={`Results · ${PHASE_LABEL[c.phase]} · ${d.rows.length} ${d.rows.length === 1 ? 'person' : 'people'}`}
        tabs={tabs.map((t) => ({ label: tabLabel[t], to: tabHref(t), current: t === tab }))}
        secondary={
          <Button variant="secondary" render={<Link to={contestUrl(c.code)} />}>
            Contest page
          </Button>
        }
        menu={
          host ? (
            <DropdownMenuItem
              onClick={() => {
                const a = document.createElement('a')
                a.href = `/api/hosted/${c.id}/export.csv`
                a.download = ''
                a.click()
              }}
            >
              Export CSV
            </DropdownMenuItem>
          ) : undefined
        }
      />
      {body}
      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent side={vp === 'phone' ? 'bottom' : 'right'} size="md">
          <SheetHeader>
            <SheetTitle>{open?.username === me ? 'Your work' : open?.name}</SheetTitle>
          </SheetHeader>
          <SheetBody>{open && <Breakdown id={id} username={open.username} />}</SheetBody>
        </SheetContent>
      </Sheet>
    </div>
  )
}


/**
 * The first three as cards (Codeforces and Kaggle leaderboards put the winners
 * first): place, name, solved or marks, penalty. Their places are words too.
 */
function Podium({ rows, coding, me }: { rows: StandingRow[]; coding: boolean; me: string | null }) {
  const top = rows.filter((r) => r.rank <= 3).slice(0, 3)
  if (top.length < 2) return null
  const place = ['First', 'Second', 'Third']
  return (
    <ol className="irs-podium" aria-label="The top three">
      {top.map((r) => (
        <li key={r.username} className="irs-podium-card" data-place={r.rank}>
          <span className="irs-podium-place">{place[r.rank - 1]}</span>
          <Link to={`/u/${encodeURIComponent(r.username)}`} className="irs-podium-name">
            {r.username === me ? 'You' : r.name || r.username}
          </Link>
          <span className="irs-podium-facts t-num">{coding ? `${r.solved} solved · penalty ${r.penalty}` : `${r.marks} marks`}</span>
        </li>
      ))}
    </ol>
  )
}

/** Per problem: how many solved it of how many tried, and who solved it first (AtCoder's and Codeforces' problem stats). */
function ProblemStats({ items, rows }: { items: StandingItem[]; rows: StandingRow[] }) {
  const stats = items
    .map((it, i) => {
      if (!isCoding(it.kind)) return null
      const cells = rows.map((r) => ({ r, c: r.cells.find((x) => x.idx === it.idx) }))
      const solved = cells.filter((x) => x.c?.solved).length
      const tried = cells.filter((x) => x.c?.solved || (x.c?.tries ?? 0) > 0).length
      const first = cells.find((x) => x.c?.solved && x.c.first)?.r
      return { key: it.idx, letter: letterOf(i), solved, tried, first }
    })
    .filter((x): x is NonNullable<typeof x> => !!x)
  if (!stats.length) return null
  const people = rows.length || 1
  return (
    <ul className="irs-stats" aria-label="Problem statistics">
      {stats.map((s) => (
        <li key={s.key} className="irs-stat">
          <span className="irs-stat-letter" aria-hidden="true">
            {s.letter}
          </span>
          <span className="irs-stat-text">
            <span className="irs-stat-n t-num">
              <span className="sr-only">Problem {s.letter}: </span>
              {s.solved} of {people} solved
            </span>
            <span className="irs-stat-bar" aria-hidden="true">
              <span style={{ inlineSize: `${Math.round((s.solved / people) * 100)}%` }} />
            </span>
            <span className="irs-stat-sub t-num">
              {s.tried} tried{s.first ? ` · first: ${s.first.name || s.first.username}` : ''}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
