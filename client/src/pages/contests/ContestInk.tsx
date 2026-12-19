/*
  A hosted contest by its code (/contests/c/:code), in Nexora Ink (lane P-B;
  research: docs/redesign/polish/research/contests.md). Before joining: what
  it is, when, the password if the host set one, and Join. Inside: one big
  clock (starts in, time left, or the end) with how much of the time has
  passed, three numbers (questions, people, your place), the questions as
  cards with their letter, difficulty and your state (Codeforces' and
  AtCoder's contest pages), the GATE-style part, and the top of the
  standings with a link to the full results. Same data and actions as
  before: GET /api/hosted/code/:code, /api/hosted/:id, /standings; join,
  start and finish.
*/
import { useEffect, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Markdown } from '@/learn/md'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import { Icon } from '@/components/icon/Icon'
import { Clock, FileText, ListChecks, Lock, Pencil, Play, Trophy, Users } from '@/components/icon/lucide'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { Input } from '@/components/sc/input'
import { PageHeader } from '@/components/page/PageHeader'
import { ErrorRow } from '@/components/page/ErrorRow'
import { IndexTemplate } from '@/components/page/templates'
import { StatCard } from '@/components/ink/premium'
import { DifficultyMeter } from '@/components/ink/DifficultyMeter'
import { CODING, PHASE_LABEL, TYPE_LABEL, clock, duration, marksOf, minutes, solveLink, timingLine, type ContestView, type Lobby, type Row, type Standings } from '@/components/contests/hosted/api'
import { useLoaded } from '@/components/contests/hosted/useLoaded'
import './contest-ink.css'

const nf = (n: number) => n.toLocaleString('en-IN')
const letter = (n: number) => String.fromCharCode(65 + (n % 26))

function useNow(every = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), every)
    return () => clearInterval(t)
  }, [every])
  return now
}

export default function ContestInk() {
  const { code = '' } = useParams()
  const { data, error, reload } = useLoaded(async () => {
    const lobby = await api.get<Lobby>(`/api/hosted/code/${encodeURIComponent(code)}`)
    const view = lobby.joined || lobby.host ? await api.get<ContestView>(`/api/hosted/${lobby.contest.id}`) : null
    return { lobby, view }
  }, [code])

  if (error && !data)
    return (
      <IndexTemplate header={<PageHeader title="Contest" fact={`Code ${code.toUpperCase()}`} />}>
        <ErrorRow message={error} onRetry={() => void reload()} />
        <p className="hci-quiet">
          Check the code with whoever invited you, or <Link to="/contests" className="hci-link">see all contests</Link>.
        </p>
      </IndexTemplate>
    )
  if (!data) return <IndexTemplate.Skeleton />
  return data.view ? <Inside lobby={data.lobby} view={data.view} reload={reload} /> : <Join lobby={data.lobby} onJoined={reload} />
}

/** The contest's facts as one line: its phase as a pill, when, how much, who hosts. */
function Facts({ lobby }: { lobby: Lobby }) {
  const c = lobby.contest
  return (
    <span className="hci-facts">
      <span className="hci-pill" data-phase={c.phase}>
        {PHASE_LABEL[c.phase]}
      </span>
      <span>{timingLine(c)}</span>
      <span>
        {lobby.itemCount} question{lobby.itemCount === 1 ? '' : 's'} · {marksOf(lobby.totalMarks)}
      </span>
      <span>Hosted by {c.hostName || c.creator}</span>
    </span>
  )
}

/* ── before joining ── */

function Join({ lobby, onJoined }: { lobby: Lobby; onJoined: () => Promise<void> }) {
  const c = lobby.contest
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const ended = c.phase === 'ended'
  const join = async () => {
    setBusy(true)
    setErr(null)
    try {
      await api.post(`/api/hosted/code/${c.code}/join`, { password: pass })
      await onJoined()
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : 'Could not join. Try again.')
    } finally {
      setBusy(false)
    }
  }
  const parts = [lobby.kinds.coding ? `${lobby.kinds.coding} coding problem${lobby.kinds.coding === 1 ? '' : 's'}` : '', lobby.kinds.paper ? `${lobby.kinds.paper} GATE-style question${lobby.kinds.paper === 1 ? '' : 's'}` : ''].filter(Boolean)
  return (
    <IndexTemplate variant="narrow" header={<PageHeader title={c.title} fact={<Facts lobby={lobby} />} />}>
      <section className="hci-card hci-join" aria-labelledby="hci-join-h">
        <h2 id="hci-join-h" className="hci-h">
          {ended ? 'This contest has ended' : 'Join the contest'}
        </h2>
        {c.description?.trim() && (
          <div className="hci-desc">
            <Markdown md={c.description} />
          </div>
        )}
        <p className="hci-quiet">
          {parts.join(' and ')}. {c.settings.mode === 'window' ? `You get ${duration(c.durationMins)} from when you press Start, any time before it closes.` : `It runs for ${duration(c.durationMins)} from the start time.`}{' '}
          {lobby.kinds.paper ? 'The GATE-style questions are answered once, in the exam console.' : ''} The questions stay hidden until it starts.
        </p>
        {!ended && (
          <form
            className="hci-join-form"
            onSubmit={(e) => {
              e.preventDefault()
              void join()
            }}
          >
            {lobby.needsPassword && (
              <label className="hci-field">
                <span>Password</span>
                <Input type="password" autoComplete="off" value={pass} onChange={(e) => setPass(e.target.value)} aria-invalid={!!err || undefined} />
              </label>
            )}
            <Button type="submit" variant="primary" loading={busy} disabled={lobby.needsPassword && !pass}>
              {lobby.needsPassword && <Icon icon={Lock} size={16} aria-hidden="true" />} Join
            </Button>
          </form>
        )}
        {err && (
          <p role="alert" className="hci-error">
            {err}
          </p>
        )}
        <p className="hci-quiet tnum">
          <Icon icon={Users} size={16} aria-hidden="true" /> {nf(lobby.contest.people ?? 0)} joined so far
        </p>
      </section>
    </IndexTemplate>
  )
}

/* ── inside ── */

function Clockface({ label, ms, share, children }: { label: string; ms?: number; share?: number | null; children?: ReactNode }) {
  return (
    <section className="hci-card hci-clock" aria-label="Contest clock">
      <p className="hci-clock-label">{label}</p>
      {ms != null && (
        <p className="hci-clock-time tnum" role="timer" aria-live="off">
          {clock(ms)}
        </p>
      )}
      {children}
      {share != null && (
        <span className="hci-clock-bar" role="progressbar" aria-label="Time gone" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)}>
          <span style={{ inlineSize: `${Math.round(share * 100)}%` }} />
        </span>
      )}
    </section>
  )
}

function Inside({ lobby, view, reload }: { lobby: Lobby; view: ContestView; reload: () => Promise<void> }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const now = useNow()
  const c = view.contest
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  const { data: standings, reload: loadStandings } = useLoaded(() => api.get<Standings>(`/api/hosted/${c.id}/standings`), [c.id])
  useEffect(() => {
    if (c.phase !== 'live') return
    const t = setInterval(() => void loadStandings(), 20000)
    return () => clearInterval(t)
  }, [loadStandings, c.phase])

  // When the clock reaches a boundary, load again (the questions appear at the start).
  const startMs = Date.parse(c.startTime)
  const myEnd = view.me?.to ?? null
  useEffect(() => {
    const next = [startMs, Date.parse(c.closesAt), myEnd ?? 0].filter((t) => t > Date.now()).sort((a, b) => a - b)[0]
    if (!next || next - Date.now() > 24 * 3600000) return
    const t = setTimeout(() => void reload(), next - Date.now() + 500)
    return () => clearTimeout(t)
  }, [startMs, c.closesAt, myEnd, reload])

  const myRow: Row | null = (user && standings?.rows.find((r) => r.username === user.username)) || null
  const act = async (path: 'start' | 'finish') => {
    setBusy(true)
    setErr(null)
    try {
      await api.post(`/api/hosted/${c.id}/${path}`)
      await reload()
    } catch (e) {
      setErr(e instanceof ApiError ? e.message : `Could not ${path}. Try again.`)
    } finally {
      setBusy(false)
    }
  }

  const state = view.me?.state
  const running = state === 'running'
  const paperItems = view.items.filter((i) => !CODING.has(i.kind))
  const codingItems = view.items.filter((i) => CODING.has(i.kind))
  const paperMarks = paperItems.reduce((a, i) => a + i.marks, 0)
  const people = standings?.rows.length ?? c.people ?? 0

  // The clock: before the start, your own time while it runs, or how it ended.
  let face: ReactNode = null
  if (view.me && state === 'not_started' && c.phase === 'upcoming') face = <Clockface label="Starts in" ms={startMs - now} />
  else if (running && myEnd && view.me?.from) face = <Clockface label="Time left" ms={myEnd - now} share={Math.min(1, Math.max(0, (now - view.me.from) / Math.max(1, myEnd - view.me.from)))} />
  else if (view.me && state === 'not_started' && c.phase === 'live' && c.settings.mode === 'window')
    face = (
      <Clockface label="Ready when you are">
        <p className="hci-quiet">
          Your {duration(c.durationMins)} start when you press Start
          {Date.parse(c.closesAt) - now < c.durationMins * 60000 ? `, but the contest closes in ${clock(Date.parse(c.closesAt) - now)}, so you get less` : ''}. Make sure you have the time now.
        </p>
      </Clockface>
    )
  else if (state === 'finished' || state === 'missed' || c.phase === 'ended')
    face = (
      <Clockface label={c.phase === 'ended' ? 'Ended' : state === 'missed' ? 'Missed' : 'Done'} share={c.phase === 'ended' ? 1 : null}>
        <p className="hci-clock-word">{state === 'missed' ? 'The window closed before you started.' : c.phase === 'ended' ? 'The contest has ended.' : 'Your time is over. The contest is still running for others.'}</p>
      </Clockface>
    )

  const primary =
    state === 'not_started' && c.phase === 'live' && c.settings.mode === 'window' ? (
      <Button variant="primary" onClick={() => void act('start')} loading={busy}>
        <Icon icon={Play} size={16} aria-hidden="true" /> Start now
      </Button>
    ) : c.phase === 'ended' || state === 'finished' ? (
      <Button variant="primary" render={<Link to={`/contests/${c.id}/results`} />}>
        <Icon icon={Trophy} size={16} aria-hidden="true" /> Results
      </Button>
    ) : undefined

  return (
    <IndexTemplate
      header={
        <PageHeader
          title={c.title}
          fact={<Facts lobby={lobby} />}
          primary={primary}
          secondary={
            <span className="hci-actions">
              {running && (
                <Button variant="secondary" onClick={() => setConfirm(true)}>
                  Finish early
                </Button>
              )}
              {view.host && (
                <>
                  <Button variant="ghost" render={<Link to={`/contests/${c.id}/edit`} />}>
                    <Icon icon={Pencil} size={16} aria-hidden="true" /> Edit
                  </Button>
                  {c.phase !== 'ended' && (
                    <Button variant="ghost" render={<Link to={`/contests/${c.id}/results`} />}>
                      <Icon icon={ListChecks} size={16} aria-hidden="true" /> Marks and analysis
                    </Button>
                  )}
                </>
              )}
            </span>
          }
        />
      }
    >
      {err && (
        <p role="alert" className="hci-error">
          {err}
        </p>
      )}
      <div className="hci-top">
        {face}
        <div className="hci-stats">
          <StatCard label="Questions" value={view.itemCount} icon={FileText} area="practice" note={marksOf(view.totalMarks)} />
          <StatCard label="People" value={people} icon={Users} area="practice" note={c.phase === 'live' ? 'taking part now' : 'took part'} />
          <StatCard
            label="Your place"
            value={myRow ? `${myRow.rank}` : '—'}
            icon={Trophy}
            area="practice"
            note={myRow ? `of ${nf(people)} · ${codingItems.length ? `${myRow.solved} solved` : `${myRow.marks} marks`}` : view.host ? 'you host this one' : 'after your first answer'}
          />
        </div>
      </div>

      {view.items.length === 0 ? (
        <section className="hci-card" aria-labelledby="hci-empty-h">
          <h2 id="hci-empty-h" className="hci-h">
            {c.phase === 'upcoming' || state === 'not_started' ? 'The questions appear when it starts' : 'No questions'}
          </h2>
          {c.description?.trim() && (
            <div className="hci-desc">
              <Markdown md={c.description} />
            </div>
          )}
        </section>
      ) : (
        <>
          {codingItems.length > 0 && (
            <section aria-labelledby="hci-coding-h" className="hci-section">
              <h2 id="hci-coding-h" className="hci-h">
                Problems
              </h2>
              <ol className="hci-items">
                {codingItems.map((it, n) => {
                  const mc = myRow?.cells.find((x) => x.idx === it.idx)
                  const tone = mc?.solved ? 'ok' : mc?.tries ? 'err' : undefined
                  return (
                    <li key={it.idx} className="hci-item" data-tone={tone}>
                      <span className="hci-letter" aria-hidden="true">
                        {letter(n)}
                      </span>
                      <span className="hci-item-text">
                        <Link to={solveLink(it, c.id)} className="hci-item-title">
                          <span className="sr-only">Problem {letter(n)}: </span>
                          {it.title}
                        </Link>
                        <span className="hci-item-meta tnum">
                          {marksOf(it.marks)}
                          {it.rating ? <DifficultyMeter rating={it.rating} /> : null}
                        </span>
                      </span>
                      {mc?.solved ? (
                        <span className="hci-state" data-tone="ok">
                          Solved in {mc.minutes} min
                        </span>
                      ) : mc?.tries ? (
                        <span className="hci-state" data-tone="err">
                          {mc.tries} wrong {mc.tries === 1 ? 'try' : 'tries'}
                        </span>
                      ) : null}
                      <Button size="sm" variant={running ? 'primary' : 'secondary'} render={<Link to={solveLink(it, c.id)} />} aria-label={`${running ? 'Solve' : 'Open'} ${it.title}`}>
                        {running ? 'Solve' : 'Open'}
                      </Button>
                    </li>
                  )
                })}
              </ol>
              {running && <p className="hci-quiet">Every Submit on the Solve page while your time runs counts here. Run does not count.</p>}
            </section>
          )}
          {paperItems.length > 0 && (
            <section aria-labelledby="hci-paper-h" className="hci-section">
              <h2 id="hci-paper-h" className="hci-h">
                GATE-style questions
              </h2>
              <div className="hci-card hci-paper">
                <div>
                  <p className="hci-paper-title tnum">
                    {paperItems.length} question{paperItems.length === 1 ? '' : 's'} · {marksOf(Math.round(paperMarks * 100) / 100)}
                  </p>
                  <p className="hci-quiet">
                    {paperItems
                      .map((i) => (i.type ? TYPE_LABEL[i.type] : 'Question'))
                      .filter((v, k, a) => a.indexOf(v) === k)
                      .join(', ')}
                    . Answered once in the exam console
                    {c.settings.negativeMarking && paperItems.some((i) => i.kind === 'gate') ? '; past-paper MCQs lose a third of their marks when wrong' : ''}.
                  </p>
                </div>
                {view.me?.paperDone ? (
                  <Button variant="secondary" onClick={() => navigate(`/contests/${c.id}/paper`)}>
                    {running ? 'Handed in' : 'See your answers'}
                  </Button>
                ) : running ? (
                  <Button variant="primary" onClick={() => navigate(`/contests/${c.id}/paper`)}>
                    Open the exam console
                  </Button>
                ) : view.host || c.phase === 'ended' ? (
                  <Button variant="secondary" onClick={() => navigate(`/contests/${c.id}/paper`)}>
                    {view.host ? 'See the paper' : 'See the answers'}
                  </Button>
                ) : null}
              </div>
            </section>
          )}
        </>
      )}

      <TopStandings standings={standings} codingCount={codingItems.length} me={user?.username} id={c.id} host={view.host} mode={c.settings.standings} />

      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Finish now?"
        description={paperItems.length && !view.me?.paperDone ? 'You have not handed in the GATE-style answers. Finishing now ends your time, and those answers will not count.' : 'Finishing ends your time. Later runs will not count.'}
        actionLabel="Finish"
        tone="danger"
        onConfirm={() => act('finish')}
      />
    </IndexTemplate>
  )
}

/** The first eight places and yours, with a link to the full results. */
function TopStandings({ standings, codingCount, me, id, host, mode }: { standings: Standings | null; codingCount: number; me?: string; id: number; host: boolean; mode: string }) {
  if (!standings) return null
  const rows = standings.rows
  const top = rows.slice(0, 8)
  const mine = me ? rows.find((r) => r.username === me) : undefined
  const shown = mine && !top.includes(mine) ? [...top, mine] : top
  return (
    <section aria-labelledby="hci-stand-h" className="hci-section">
      <div className="hci-section-head">
        <h2 id="hci-stand-h" className="hci-h">
          Standings
        </h2>
        <Link to={`/contests/${id}/results`} className="hci-link">
          Full results
        </Link>
      </div>
      {!standings.visible && !host && (
        <p className="hci-note" role="note">
          <Icon icon={Clock} size={16} aria-hidden="true" />
          {mode === 'after' ? 'The marks list opens to everyone when the contest ends. For now, here is your own result.' : 'The host keeps the marks list private. Here is your own result.'}
        </p>
      )}
      {!rows.length ? (
        <p className="hci-quiet">No one yet. The list fills as people take part.</p>
      ) : (
        <div className="hci-card hci-table-wrap" tabIndex={0} role="region" aria-label="Standings table">
          <table className="hci-table">
            <thead>
              <tr>
                <th scope="col" className="num">
                  #
                </th>
                <th scope="col">Name</th>
                {codingCount > 0 ? (
                  <>
                    <th scope="col" className="num">
                      Solved
                    </th>
                    <th scope="col" className="num">
                      Penalty
                    </th>
                  </>
                ) : (
                  <th scope="col" className="num">
                    Marks
                  </th>
                )}
                <th scope="col" className="num hci-wide">
                  Time
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.username} data-me={r.username === me || undefined} data-podium={r.rank <= 3 ? r.rank : undefined}>
                  <td className="num">
                    <span className="hci-rank">{r.rank}</span>
                  </td>
                  <th scope="row">
                    <Link to={`/u/${r.username}`} className="hci-person">
                      {r.username === me ? 'You' : r.name || r.username}
                    </Link>
                  </th>
                  {codingCount > 0 ? (
                    <>
                      <td className="num">{r.solved}</td>
                      <td className="num">{r.penalty}</td>
                    </>
                  ) : (
                    <td className="num">{r.marks}</td>
                  )}
                  <td className="num hci-wide">{r.state === 'running' ? 'Still in' : r.state === 'not_started' ? '—' : minutes(r.timeUsedMs)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
