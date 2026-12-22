/*
  Admin → Problem sources under Nexora Ink (docs/redesign/06 §F6).

    Strip    "6 of 11 on · 12,400 problems shown · 3,100 statements saved"
    Tabs     Sources · What is missing · Topics · Fetching ahead (?tab=)
    Sources  one table: Judge · Status ("● Synced 2 h ago", "● Syncing · saving
             1,240 problems", "● Failing", "● Never synced") · Problems ·
             Statements · Last sync · On (saves at once) · ⋯ (Sync now, Test
             connection, Details). A row opens a sheet: what the source is,
             the last sync, its name and note, daily sync, and the live test.
             "Sync all" starts the sources that are on one after another.

  The three site-wide tools (What is missing, Topics, Fetching ahead) keep
  their current parts in their tabs for now. API: /api/problem-sources*
  (unchanged). Words in ./sources.ts (tested). No toasts for errors (D36).
*/
import { PageLoading } from '@/components/page/Loading'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Ellipsis, ExternalLink } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { Switch } from '@/components/sc/switch'
import { TabsNav, TabsNavLink } from '@/components/sc/tabs'
import { TextField } from '@/components/sc/text-field'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { SourceBackfill } from '../../SourceBackfill'
import { SourceGaps } from '../../SourceGaps'
import { SourceTopics } from '../../SourceTopics'
import { KIND_LABEL, TABS, agoText, dirty, lastSyncText, nextToSync, sourceStatus, stripText, tabOf, testLines, type Source, type SourceTest, type Tone } from './sources'
import './sources-ink.css'

type Patch = Partial<Pick<Source, 'enabled' | 'label' | 'note' | 'autoSync'>>
const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Try again.')
const num = (v: number) => v.toLocaleString('en-IN')

function Dot({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className="spi-status" data-tone={tone}>
      <span className="spi-dot" aria-hidden="true" />
      <span>{children}</span>
    </span>
  )
}

export function SourcesInk() {
  const [params] = useSearchParams()
  const tab = tabOf(params.get('tab'))
  const href = (t: string) => (t === 'sources' ? '?' : `?tab=${t}`)
  return (
    <div className="spi">
      <TabsNav label="Problem sources" className="spi-tabs">
        {TABS.map((t) => (
          <TabsNavLink key={t.id} current={tab === t.id} render={<Link to={href(t.id)} replace />}>
            {t.label}
          </TabsNavLink>
        ))}
      </TabsNav>
      {tab === 'sources' && <SourcesTable />}
      {tab === 'gaps' && <SourceGaps />}
      {tab === 'topics' && <SourceTopics />}
      {tab === 'backfill' && <SourceBackfill />}
    </div>
  )
}

function SourcesTable() {
  const { data, loading, error, refetch, setData } = useApi(() => api.get<{ sources: Source[] }>('/api/problem-sources'), [])
  const [now, setNow] = useState(() => Date.now())
  const [busy, setBusy] = useState<string | null>(null)
  const [rowError, setRowError] = useState<{ id: string; text: string } | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const [queue, setQueue] = useState<string[]>([])
  const [said, setSaid] = useState('')
  const starting = useRef(false)
  const sources = useMemo(() => data?.sources ?? [], [data])
  const anyRunning = sources.some((s) => s.running)
  const toGo = useMemo(() => queue.filter((id) => sources.find((s) => s.id === id)?.enabled), [queue, sources])

  // While anything syncs (or Sync all waits), ask again every 3 s so the phase and result appear.
  useEffect(() => {
    if (!anyRunning && !toGo.length) return
    const t = setInterval(() => {
      setNow(Date.now())
      void refetch()
    }, 3000)
    return () => clearInterval(t)
  }, [anyRunning, toGo.length, refetch])

  const startSync = useCallback(
    async (s: Pick<Source, 'id' | 'label'>) => {
      setBusy(`sync:${s.id}`)
      setRowError(null)
      try {
        await api.post(`/api/problem-sources/${s.id}/sync`, {})
        setSaid(`Syncing ${s.label}. Large sources take a minute or two.`)
        await refetch()
      } catch (e) {
        setRowError({ id: s.id, text: errText(e) })
      } finally {
        setBusy(null)
      }
    },
    [refetch],
  )

  // Sync all: one source at a time, the next once nothing is running. A source
  // turned off meanwhile is skipped.
  useEffect(() => {
    if (!toGo.length || starting.current) return
    const id = nextToSync(toGo, sources)
    const s = id ? sources.find((x) => x.id === id) : null
    if (!s) return
    starting.current = true
    void Promise.resolve()
      .then(async () => {
        setQueue((q) => q.filter((x) => x !== s.id))
        await startSync(s)
      })
      .finally(() => {
        starting.current = false
      })
  }, [toGo, sources, startSync])

  const save = async (id: string, patch: Patch, done: string) => {
    setBusy(`save:${id}`)
    setRowError(null)
    try {
      const r = await api.put<{ sources: Source[] }>(`/api/problem-sources/${id}`, patch)
      setData({ sources: r.sources })
      setSaid(done)
      return true
    } catch (e) {
      setRowError({ id, text: errText(e) })
      return false
    } finally {
      setBusy(null)
    }
  }
  const runTest = async (s: Source) => {
    setOpen(s.id)
    setBusy(`test:${s.id}`)
    setRowError(null)
    try {
      const r = await api.post<{ report: SourceTest }>(`/api/problem-sources/${s.id}/test`, {}, { timeoutMs: 180000 })
      setData({ sources: sources.map((x) => (x.id === s.id ? { ...x, lastTest: r.report } : x)) })
      setSaid(r.report.ok ? `${s.label} works.` : `${s.label} has a problem. See the test.`)
    } catch (e) {
      setRowError({ id: s.id, text: errText(e) })
    } finally {
      setBusy(null)
    }
  }

  if (loading && !data) return <PageLoading label="Loading the sources" />
  if (error || !data)
    return (
      <div className="spi-failed" role="alert">
        <p>The sources couldn't load.</p>
        <Button variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )

  const current = sources.find((s) => s.id === open) ?? null
  const syncingAll = toGo.length > 0
  return (
    <>
      <span className="sr-only" aria-live="polite">
        {said}
      </span>
      <div className="spi-head">
        <p className="spi-strip tnum">{stripText(sources)}</p>
        <Button variant="outline" disabled={syncingAll || anyRunning || !sources.some((s) => s.enabled)} onClick={() => setQueue(sources.filter((s) => s.enabled).map((s) => s.id))}>
          {syncingAll ? `Syncing all · ${toGo.length} to go` : 'Sync all'}
        </Button>
      </div>
      <div className="aci-card aci-tablecard">
        <table className="spi-table">
          <thead>
            <tr>
              <th scope="col">Judge</th>
              <th scope="col" className="spi-statcol">
                Status
              </th>
              <th scope="col" className="spi-num spi-wide">
                Problems
              </th>
              <th scope="col" className="spi-num spi-wide">
                Statements
              </th>
              <th scope="col" className="spi-wide">
                Last sync
              </th>
              <th scope="col" className="spi-on">
                On
              </th>
              <th scope="col" className="spi-more">
                <span className="sr-only">More</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => {
              const st = busy === `test:${s.id}` ? { tone: 'off' as Tone, text: 'Testing…' } : sourceStatus(s, now)
              return (
                <tr key={s.id} data-off={!s.enabled || undefined}>
                  <th scope="row">
                    <button type="button" className="spi-open" onClick={() => setOpen(s.id)} aria-haspopup="dialog">
                      {s.label}
                    </button>
                    {s.label !== s.name && <span className="spi-meta"> {s.name}</span>}
                    {s.kind !== 'stdin' && <span className="spi-meta spi-block">{KIND_LABEL[s.kind]}</span>}
                    {/* Phones: the status sits under the name (its own column is hidden). */}
                    <span className="spi-phone">
                      <Dot tone={st.tone}>{st.text}</Dot>
                      {s.lastError && !s.running && (
                        <button type="button" className="spi-link spi-block" onClick={() => setOpen(s.id)}>
                          View log
                        </button>
                      )}
                    </span>
                    {rowError?.id === s.id && (
                      <span className="spi-error spi-block" role="alert">
                        {rowError.text}
                      </span>
                    )}
                  </th>
                  <td className="spi-statcol">
                    <Dot tone={st.tone}>{st.text}</Dot>
                    {s.lastError && !s.running && (
                      <button type="button" className="spi-link spi-block" onClick={() => setOpen(s.id)}>
                        View log
                      </button>
                    )}
                  </td>
                  <td className="spi-num spi-wide">{num(s.problems)}</td>
                  <td className="spi-num spi-wide">{num(s.statements)}</td>
                  <td className="spi-wide">{s.lastSync ? agoText(s.lastSync, now) : '–'}</td>
                  <td className="spi-on">
                    <Switch
                      checked={s.enabled}
                      aria-label={`Show ${s.label} problems`}
                      disabled={busy === `save:${s.id}`}
                      onCheckedChange={(v) => void save(s.id, { enabled: v }, v ? `${s.label} is on` : `${s.label} is off`)}
                    />
                  </td>
                  <td className="spi-more">
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for ${s.label}`} />}>
                        <Icon icon={Ellipsis} size={16} />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem disabled={!!s.running || !!busy} onClick={() => void startSync(s)}>
                          Sync now
                        </DropdownMenuItem>
                        <DropdownMenuItem disabled={!!s.running || !!busy} onClick={() => void runTest(s)}>
                          Test connection
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => setOpen(s.id)}>Details…</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <SourceSheet
        source={current}
        now={now}
        busy={busy}
        error={current && rowError?.id === current.id ? rowError.text : null}
        onClose={() => setOpen(null)}
        onSave={save}
        onSync={(s) => void startSync(s)}
        onTest={(s) => void runTest(s)}
      />
    </>
  )
}

function SourceSheet({
  source: s,
  now,
  busy,
  error,
  onClose,
  onSave,
  onSync,
  onTest,
}: {
  source: Source | null
  now: number
  busy: string | null
  error: string | null
  onClose: () => void
  onSave: (id: string, patch: Patch, done: string) => Promise<boolean>
  onSync: (s: Source) => void
  onTest: (s: Source) => void
}) {
  const [label, setLabel] = useState('')
  const [note, setNote] = useState('')
  const [seen, setSeen] = useState<string | null>(null)
  // Fill the fields from the source each time a different one opens.
  if (s && seen !== s.id) {
    setSeen(s.id)
    setLabel(s.label)
    setNote(s.note)
  }
  if (!s && seen) setSeen(null)
  const testing = !!s && busy === `test:${s.id}`
  const st = s ? sourceStatus(s, now) : null
  const last = s ? lastSyncText(s) : ''
  return (
    <Sheet open={!!s} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" size="lg" className="spi-sheet">
        {s && st && (
          <>
            <SheetHeader>
              <SheetTitle>{s.label}</SheetTitle>
              <SheetDescription>{s.description}</SheetDescription>
            </SheetHeader>
            <SheetBody className="spi-sheet-body">
              <section className="spi-sec" aria-labelledby="spi-sync">
                <h3 id="spi-sync" className="spi-h">
                  Sync
                </h3>
                <Dot tone={st.tone}>{st.text}</Dot>
                {last && <p className="spi-meta">Last sync: {last}.</p>}
                {s.lastError && !s.running && (
                  <p className="spi-error" role="alert">
                    {s.lastError}
                  </p>
                )}
                <p className="spi-meta tnum">
                  {num(s.problems)} problems · {num(s.statements)} statements saved · {KIND_LABEL[s.kind]}
                </p>
                <div className="spi-row">
                  <Button variant="outline" disabled={!!s.running || !!busy} onClick={() => onSync(s)}>
                    {s.running ? 'Syncing…' : 'Sync now'}
                  </Button>
                  <a href={s.origin} target="_blank" rel="noopener noreferrer" className="spi-link">
                    {s.origin.replace(/^https?:\/\//, '')} <Icon icon={ExternalLink} size={16} />
                  </a>
                </div>
                <div className="spi-switchrow">
                  <span id={`spi-auto-${s.id}`}>Sync by itself once a day</span>
                  <Switch aria-labelledby={`spi-auto-${s.id}`} checked={s.autoSync} disabled={busy === `save:${s.id}`} onCheckedChange={(v) => void onSave(s.id, { autoSync: v }, v ? 'Daily sync on' : 'Daily sync off')} />
                </div>
              </section>

              <section className="spi-sec" aria-labelledby="spi-names">
                <h3 id="spi-names" className="spi-h">
                  Name and note
                </h3>
                <TextField label="Name shown on the site" value={label} onValueChange={setLabel} maxLength={60} />
                <TextField label="Admin note" description="Why it's on or off, and quirks to know. Only staff see it." value={note} onValueChange={setNote} maxLength={500} multiline rows={3} />
                <div className="spi-row">
                  <Button
                    disabled={!dirty(s, label, note) || busy === `save:${s.id}`}
                    onClick={() => void onSave(s.id, { label: label.trim() || s.name, note: note.trim() }, 'Saved')}
                  >
                    Save name and note
                  </Button>
                  {dirty(s, label, note) && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setLabel(s.label)
                        setNote(s.note)
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
                {error && (
                  <p className="spi-error" role="alert">
                    {error}
                  </p>
                )}
                {s.updatedBy && <p className="spi-meta">Last changed by @{s.updatedBy}{s.updatedAt ? `, ${agoText(s.updatedAt, now)}` : ''}.</p>}
              </section>

              <section className="spi-sec" aria-labelledby="spi-test" aria-busy={testing || undefined}>
                <div className="spi-row spi-between">
                  <h3 id="spi-test" className="spi-h">
                    Live test
                  </h3>
                  <Button variant="outline" disabled={!!s.running || !!busy} onClick={() => onTest(s)}>
                    {testing ? 'Testing…' : 'Test connection'}
                  </Button>
                </div>
                {testing ? (
                  <p className="spi-meta">Fetching the list and one statement live. This can take up to three minutes.</p>
                ) : !s.lastTest ? (
                  <p className="spi-meta">Not tested yet. A test fetches the whole list and one statement live and shows what was read, without saving anything.</p>
                ) : (
                  <TestResult t={s.lastTest} now={now} />
                )}
              </section>
            </SheetBody>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

function TestResult({ t, now }: { t: SourceTest; now: number }) {
  const lines = testLines(t)
  const st = t.statement
  return (
    <div className="spi-test">
      <p className="spi-line">
        <Dot tone={t.ok ? 'ok' : 'err'}>{t.ok ? 'Importing works' : 'Something failed'}</Dot>
        <span className="spi-meta"> · {agoText(t.at, now)}</span>
      </p>
      {lines.list && (
        <p className="spi-line">
          <span className="spi-k">List</span> {lines.list}
        </p>
      )}
      {t.list?.example && (
        <p className="spi-meta">
          For example {t.list.example.problem_id}, {t.list.example.title}, {t.list.example.rating || 'unrated'}
        </p>
      )}
      {st && (
        <>
          <p className="spi-line">
            <span className="spi-k">Statement</span> {st.problem.problem_id} {st.problem.title}
          </p>
          <p className={st.ok ? 'spi-meta' : 'spi-error'}>{lines.statement}</p>
          {st.ok && st.preview && <p className="spi-preview">{st.preview}</p>}
          {st.ok && st.samples?.[0] && (
            <div className="spi-samples">
              {(['input', 'output'] as const).map((k) => (
                <figure key={k}>
                  <figcaption className="spi-meta">{k === 'input' ? 'Sample input' : 'Sample output'}</figcaption>
                  <pre tabIndex={0}>{st.samples![0][k] || ' '}</pre>
                </figure>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
