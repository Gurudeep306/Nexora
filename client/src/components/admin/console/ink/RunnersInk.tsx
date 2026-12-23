/*
  Admin → Code runners under Nexora Ink (docs/redesign/06 §F12).

    Where code runs  one note: our runners first, the free public ones behind
    Our runners      the priority list: number, name, status dot and words,
                     address, languages, the sealed key (last four only), the
                     24-hour tracker and ⋯ (Test, Replace key…, Move up/down,
                     Turn off, Remove…); Add runner is the page's one primary
    Public runners   name · status · compilers · list read · On; Check for new
                     versions; the last check in one sentence
    Languages        where each runs, in order, and the version; Keep / Use built-in
    Need a key       the services whose terms allow or forbid a site like ours
    Set up a runner  the two commands, each with Copy

  Every call is the existing API (/api/admin/runners*, /api/admin/compilers*);
  the words come from ./runners.ts (tested). No native prompt or confirm.
*/
import { PageLoading } from '@/components/page/Loading'
import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronDown, ChevronRight, Copy, Ellipsis, ExternalLink, Plus } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { ConfirmDialog } from '@/components/sc/confirm-dialog'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/sc/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/sc/select'
import { Switch } from '@/components/sc/switch'
import { TextField } from '@/components/sc/text-field'
import { SearchInput } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { ago } from '../../format'
import {
  canAdd,
  chainText,
  hourCell,
  langLabel,
  languageCount,
  matchLanguages,
  runnerStatus,
  serviceStatus,
  syncSummary,
  trackerSummary,
  type HourCheck,
  type Runner,
  type RunnerKind,
  type Service,
  type SyncResult,
  type Tone,
} from './runners'
import './runners-ink.css'

type Host = { id: string; name: string }
type Keyed = { id: string; name: string; allowed: boolean; why: string; how?: string; terms: string }
type RunnersState = { hosts: Host[]; keyed: Keyed[]; max: number; envRunners: number; runners: Runner[] }
type Compiler = { engine: string; current: string; builtin: string | null; pinned: boolean; picked: { id: string; version: string; at: number } | null }
type Lang = { lang: string; chain: string[]; compilers: Compiler[] }
type View = { services: Service[]; languages: Lang[]; sync: { at?: number; by?: string; running?: boolean; results?: SyncResult[] }; everyHours: number }
type Checks = { runners: { id: string; hours?: HourCheck[]; checked?: number; working?: number }[] }

const SETUP = ['curl -fsSL https://raw.githubusercontent.com/Gurudeep306/Nexora/main/deploy/runner/setup.sh -o setup.sh', 'sudo bash setup.sh']
const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Try again.')
const hourText = (t: number) => new Date(t).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })

function Dot({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className="rni-status" data-tone={tone}>
      <span className="rni-dot" aria-hidden="true" />
      <span>{children}</span>
    </span>
  )
}

function CopyLine({ text }: { text: string }) {
  const [done, setDone] = useState(false)
  return (
    <div className="rni-copy">
      <code>{text}</code>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={done ? 'Copied' : 'Copy command'}
        onClick={() =>
          void navigator.clipboard?.writeText(text).then(() => {
            setDone(true)
            setTimeout(() => setDone(false), 1500)
          })
        }
      >
        <Icon icon={done ? Check : Copy} size={16} />
      </Button>
      <span className="sr-only" aria-live="polite">
        {done ? 'Copied' : ''}
      </span>
    </div>
  )
}

/** 24 bars, one an hour, oldest first; the words carry the meaning (Tremor Tracker idea, our own drawing). */
function Tracker({ hours }: { hours: HourCheck[] }) {
  return (
    <div className="rni-tracker">
      <span className="rni-bars" role="img" aria-label={`Last 24 hours: ${trackerSummary(hours)}`}>
        {hours.map((h) => {
          const c = hourCell(h, hourText)
          return <span key={h.hour} className="rni-bar" data-tone={c.tone} title={c.label} />
        })}
      </span>
      <span className="rni-meta">{trackerSummary(hours)}</span>
    </div>
  )
}

function AddRunnerDialog({ open, onOpenChange, hosts, onAdded }: { open: boolean; onOpenChange: (o: boolean) => void; hosts: Host[]; onAdded: (s: RunnersState & { runner?: Runner }) => void }) {
  const blank = { kind: 'piston' as RunnerKind, host: 'oracle', name: '', url: '', token: '' }
  const [form, setForm] = useState(blank)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const kinds = [
    { value: 'piston', label: 'Piston, our own server' },
    { value: 'judge0', label: 'Judge0, our own server or a Judge0 Cloud key' },
  ]
  const hostItems = hosts.map((h) => ({ value: h.id, label: h.name }))
  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      const r = await api.post<RunnersState & { runner: Runner }>('/api/admin/runners', form)
      onAdded(r)
      setForm(blank)
      onOpenChange(false)
    } catch (e) {
      setError(errText(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add runner</DialogTitle>
          <DialogDescription>It is tested as soon as you add it. The key is sealed on the server; only its last four characters come back.</DialogDescription>
        </DialogHeader>
        <DialogBody className="rni-form">
          <div className="rni-field">
            <span className="rni-label" id="rni-kind">
              Kind
            </span>
            <Select items={kinds} value={form.kind} onValueChange={(v) => setForm({ ...form, kind: v as RunnerKind, host: v === 'judge0' ? 'judge0cloud' : 'oracle' })}>
              <SelectTrigger aria-labelledby="rni-kind" className="rni-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {kinds.map((k) => (
                  <SelectItem key={k.value} value={k.value}>
                    {k.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="rni-field">
            <span className="rni-label" id="rni-host">
              Where it runs
            </span>
            <Select items={hostItems} value={form.host} onValueChange={(v) => setForm({ ...form, host: String(v) })}>
              <SelectTrigger aria-labelledby="rni-host" className="rni-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {hostItems.map((h) => (
                  <SelectItem key={h.value} value={h.value}>
                    {h.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <TextField label="Name" description="Optional, for example “Oracle Mumbai”." value={form.name} onValueChange={(v) => setForm({ ...form, name: v })} maxLength={60} />
          <TextField
            label="Address"
            description={form.kind === 'judge0' ? 'Your Judge0 server, or the API address on RapidAPI.' : 'PISTON_URL from the setup script. It starts with https://.'}
            type="url"
            value={form.url}
            onValueChange={(v) => setForm({ ...form, url: v })}
            trimPaste
            required
          />
          <TextField
            label={form.kind === 'judge0' ? 'Key' : 'Password'}
            description={form.kind === 'judge0' ? 'Your RapidAPI key, or the X-Auth-Token of your Judge0 server. Leave it empty if it has none.' : 'PISTON_TOKEN from the setup script.'}
            type="password"
            autoComplete="off"
            value={form.token}
            onValueChange={(v) => setForm({ ...form, token: v })}
            trimPaste
            required={form.kind === 'piston'}
          />
          {error && (
            <p className="rni-error" role="alert">
              {error}
            </p>
          )}
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => void submit()} disabled={busy || !canAdd(form)}>
            {busy ? 'Connecting…' : 'Connect and test'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function ReplaceKeyDialog({ runner, onClose, onDone }: { runner: Runner | null; onClose: () => void; onDone: (s: RunnersState) => void }) {
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const word = runner?.kind === 'judge0' ? 'key' : 'password'
  const submit = async () => {
    if (!runner) return
    setBusy(true)
    setError(null)
    try {
      onDone(await api.put<RunnersState>(`/api/admin/runners/${runner.id}`, { token: token.trim() }))
      setToken('')
      onClose()
    } catch (e) {
      setError(errText(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Dialog open={!!runner} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Replace the {word}</DialogTitle>
          <DialogDescription>
            For {runner?.name}. The old one is gone once you save; test the runner again afterwards.
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          <TextField label={`New ${word}`} type="password" autoComplete="off" value={token} onValueChange={setToken} trimPaste required error={error} />
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => void submit()} disabled={busy || !token.trim()}>
            {busy ? 'Saving…' : `Save ${word}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function RunnersInk() {
  const { data, loading, error, refetch, setData } = useApi(() => api.get<RunnersState>('/api/admin/runners'), [])
  const checks = useApi(() => api.get<Checks>('/api/admin/runners/checks').catch(() => null), [data?.runners.length])
  const [adding, setAdding] = useState(false)
  const [keyFor, setKeyFor] = useState<Runner | null>(null)
  const [removing, setRemoving] = useState<Runner | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [rowError, setRowError] = useState<{ id: string; text: string } | null>(null)
  const [said, setSaid] = useState<string>('')
  const hoursOf = useMemo(() => new Map((checks.data?.runners ?? []).map((r) => [r.id, r.hours ?? []])), [checks.data])

  const act = async (id: string, fn: () => Promise<RunnersState>, done?: string) => {
    setBusy(id)
    setRowError(null)
    try {
      setData(await fn())
      if (done) setSaid(done)
      void checks.refetch()
    } catch (e) {
      setRowError({ id, text: errText(e) })
    } finally {
      setBusy(null)
    }
  }

  if (loading && !data) return <PageLoading label="Loading code runners" />
  if (error || !data)
    return (
      <div className="rni-failed" role="alert">
        <p>Code runners couldn't load. {error}</p>
        <Button variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )

  const working = data.runners.filter((r) => r.enabled && r.test?.ok).length + data.envRunners
  return (
    <div className="rni">
      <span className="sr-only" aria-live="polite">
        {said}
      </span>
      <p className="rni-note" role="note">
        {working
          ? `${working === 1 ? 'One runner of our own runs' : `${working} runners of our own run`} code first${working === 1 ? '' : ', each backing up the others'}. If ${working === 1 ? 'it is' : 'all are'} busy or down, the free public runners take over.`
          : 'Code runs on free public runners only. Add your own (Piston or Judge0) for speed and for Clojure, PowerShell, Groovy and Nim.'}
      </p>

      <section className="rni-sec" aria-labelledby="rni-own">
        <div className="rni-head">
          <div>
            <h2 id="rni-own" className="rni-h">
              Our runners
            </h2>
            <p className="rni-sub">Tried from the top. Keys are sealed on the server and never shown again, only their last four characters.</p>
          </div>
          <Button onClick={() => setAdding(true)} disabled={data.runners.length >= data.max}>
            <Icon icon={Plus} size={16} /> Add runner
          </Button>
        </div>
        {data.envRunners > 0 && (
          <p className="rni-sub">
            Plus {data.envRunners} set on the server (PISTON_URL), tried before these.
          </p>
        )}
        {data.runners.length === 0 ? (
          <p className="rni-quiet">No runners of our own yet. Set one up with the steps at the end of this page, then add it.</p>
        ) : (
          <ol className="rni-list">
            {data.runners.map((r, i) => {
              const s = runnerStatus(r)
              const langs = languageCount(r)
              const hours = hoursOf.get(r.id)
              return (
                <li key={r.id} className="rni-row" aria-busy={busy?.endsWith(r.id) || undefined}>
                  <span className="rni-n tnum" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div className="rni-main">
                    <p className="rni-name">
                      {r.name} <span className="rni-kind">{r.kind === 'judge0' ? 'Judge0' : 'Piston'}</span>
                    </p>
                    <p className="rni-meta">
                      <span className="rni-url">{r.url}</span>
                      {langs && <span> · {langs}</span>}
                      <span> · {r.hasToken ? `${r.kind === 'judge0' ? 'Key' : 'Password'} •••• ${r.last4}` : 'No key'}</span>
                      {r.test && <span> · tested {ago(r.test.at)}</span>}
                    </p>
                    <Dot tone={busy === `test:${r.id}` ? 'off' : s.tone}>{busy === `test:${r.id}` ? 'Testing…' : s.text}</Dot>
                    {hours && hours.length > 0 && <Tracker hours={hours} />}
                    {rowError?.id.endsWith(r.id) && (
                      <p className="rni-error" role="alert">
                        {rowError.text}
                      </p>
                    )}
                  </div>
                  <div className="rni-side">
                    <Switch
                      checked={r.enabled}
                      aria-label={`Use ${r.name}`}
                      disabled={!!busy}
                      onCheckedChange={(v) => void act(`en:${r.id}`, () => api.put<RunnersState>(`/api/admin/runners/${r.id}`, { enabled: v }), v ? `${r.name} turned on` : `${r.name} turned off`)}
                    />
                    <DropdownMenu>
                      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for ${r.name}`} />}>
                        <Icon icon={Ellipsis} size={16} />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => void act(`test:${r.id}`, () => api.post<RunnersState>(`/api/admin/runners/${r.id}/test`), `${r.name} tested`)}>Test</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setKeyFor(r)}>Replace {r.kind === 'judge0' ? 'key' : 'password'}…</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem disabled={i === 0} onClick={() => void act(`mv:${r.id}`, () => api.post<RunnersState>(`/api/admin/runners/${r.id}/move`, { direction: 'up' }), `${r.name} moved up`)}>
                          Move up
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          disabled={i === data.runners.length - 1}
                          onClick={() => void act(`mv:${r.id}`, () => api.post<RunnersState>(`/api/admin/runners/${r.id}/move`, { direction: 'down' }), `${r.name} moved down`)}
                        >
                          Move down
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onClick={() => setRemoving(r)}>
                          Remove…
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </section>

      <PublicRunners />

      <section className="rni-sec" aria-labelledby="rni-keyed">
        <h2 id="rni-keyed" className="rni-h">
          Services that need a key
        </h2>
        <p className="rni-sub">Read from each service's own terms. Only the ones that allow a site like ours to run students' code can be added.</p>
        <ul className="rni-list">
          {data.keyed.map((k) => (
            <li key={k.id} className="rni-row rni-row-plain">
              <div className="rni-main">
                <p className="rni-name">{k.name}</p>
                <Dot tone={k.allowed ? 'ok' : 'err'}>{k.allowed ? 'Allowed' : 'Not allowed'}</Dot>
                <p className="rni-meta">{k.why}</p>
                {k.how && <p className="rni-meta">{k.how}</p>}
              </div>
              <a className="rni-link" href={k.terms} target="_blank" rel="noreferrer noopener">
                Their terms <Icon icon={ExternalLink} size={16} />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="rni-sec" aria-labelledby="rni-setup">
        <h2 id="rni-setup" className="rni-h">
          Set up a runner
        </h2>
        <p className="rni-sub">Any Ubuntu 24.04 machine with ports 80 and 443 open. It takes 10 to 30 minutes.</p>
        <ol className="rni-steps">
          <li>Make the machine. Oracle Cloud Always Free (Ampere, 2 OCPU, 12 GB) costs nothing; Hetzner CX22 is about €4–5 a month. Use a new machine, never one that runs another service.</li>
          <li>
            <span>Open its terminal and run these two lines:</span>
            {SETUP.map((c) => (
              <CopyLine key={c} text={c} />
            ))}
          </li>
          <li>It prints PISTON_URL and PISTON_TOKEN at the end. Press Add runner and paste them.</li>
        </ol>
        <p className="rni-sub">Oracle allows one free account per person; several free accounts for one person break its terms. For more capacity, add paid machines or a teammate's own account. Full guide: docs/ops/fast-judge.md.</p>
      </section>

      <AddRunnerDialog
        open={adding}
        onOpenChange={setAdding}
        hosts={data.hosts}
        onAdded={(r) => {
          setData(r)
          setSaid(r.runner?.test?.ok ? `${r.runner.name} is working. Code now runs there first.` : `${r.runner?.name ?? 'The runner'} is saved, but its test failed.`)
          void checks.refetch()
        }}
      />
      <ReplaceKeyDialog runner={keyFor} onClose={() => setKeyFor(null)} onDone={(s) => (setData(s), setSaid('Saved. Test the runner again.'))} />
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(o) => !o && setRemoving(null)}
        title={`Remove ${removing?.name ?? 'this runner'}?`}
        description="Code will run on the other runners. Its sealed key is deleted; to use it again you add it with the key."
        actionLabel="Remove runner"
        onConfirm={async () => {
          if (!removing) return
          const r = removing
          await act(`del:${r.id}`, () => api.delete<RunnersState>(`/api/admin/runners/${r.id}`), `${r.name} removed`)
          setRemoving(null)
        }}
      />
    </div>
  )
}

function PublicRunners() {
  const { data, loading, error, refetch, setData } = useApi(() => api.get<View>('/api/admin/compilers'), [])
  const [busy, setBusy] = useState<string | null>(null)
  const [fail, setFail] = useState<{ id: string; text: string } | null>(null)
  const [q, setQ] = useState('')
  const [openLang, setOpenLang] = useState<string | null>(null)
  const names = useMemo(() => new Map((data?.services ?? []).map((s) => [s.id, s.name])), [data])
  const running = !!data?.sync?.running

  // While a check runs, ask again every few seconds until it is done.
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => void refetch(), 5000)
    return () => clearInterval(t)
  }, [running, refetch])

  const act = async (id: string, fn: () => Promise<View>) => {
    setBusy(id)
    setFail(null)
    try {
      setData(await fn())
    } catch (e) {
      setFail({ id, text: errText(e) })
    } finally {
      setBusy(null)
    }
  }

  if (loading && !data) return <p className="rni-quiet">Loading the public runners…</p>
  if (error || !data)
    return (
      <div className="rni-failed" role="alert">
        <p>The public runners couldn't load.</p>
        <Button variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )

  const results = data.sync.results ?? []
  const langs = matchLanguages(data.languages, q)
  return (
    <>
      <section className="rni-sec" aria-labelledby="rni-public">
        <div className="rni-head">
          <div>
            <h2 id="rni-public" className="rni-h">
              Public runners
            </h2>
            <p className="rni-sub">Free services behind ours, tried in order for each language. A newer version is used only after it passes a test program.</p>
          </div>
          <Button variant="outline" disabled={running || busy === 'sync'} onClick={() => void act('sync', () => api.post<View>('/api/admin/compilers/sync'))}>
            {running ? 'Checking…' : 'Check for new versions'}
          </Button>
        </div>
        {fail?.id === 'sync' && (
          <p className="rni-error" role="alert">
            {fail.text}
          </p>
        )}
        <table className="rni-table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col" className="rni-statcol">
                Status
              </th>
              <th scope="col" className="rni-num rni-wide">
                Compilers
              </th>
              <th scope="col" className="rni-wide">
                List read
              </th>
              <th scope="col" className="rni-on">
                On
              </th>
            </tr>
          </thead>
          <tbody>
            {data.services.map((s) => {
              const st = serviceStatus(s)
              return (
                <tr key={s.id}>
                  <th scope="row">
                    <span className="rni-name">{s.name}</span>
                    <span className="rni-meta rni-block">{s.note}</span>
                    {/* Phones: the status sits under the name (its own column is hidden). */}
                    <span className="rni-phone">
                      <Dot tone={st.tone}>{st.text}</Dot>
                    </span>
                    {fail?.id === `svc:${s.id}` && (
                      <span className="rni-error rni-block" role="alert">
                        {fail.text}
                      </span>
                    )}
                  </th>
                  <td className="rni-statcol">
                    <Dot tone={st.tone}>{st.text}</Dot>
                  </td>
                  <td className="rni-num rni-wide">{s.catalog?.ok ? s.catalog.count : '–'}</td>
                  <td className="rni-wide">{s.catalog ? (s.catalog.ok ? ago(s.catalog.at) : `Failed ${ago(s.catalog.at)}`) : 'Not read'}</td>
                  <td className="rni-on">
                    <Switch checked={s.on} aria-label={`Use ${s.name}`} disabled={busy === `svc:${s.id}`} onCheckedChange={(v) => void act(`svc:${s.id}`, () => api.put<View>(`/api/admin/compilers/services/${s.id}`, { on: v }))} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="rni-sub" aria-live="polite">
          {running ? 'Checking for new versions…' : data.sync.at ? `Last check ${ago(data.sync.at)}: ${syncSummary(results)} Every ${data.everyHours} hours.` : `Checked by itself every ${data.everyHours} hours.`}
        </p>
        {!running && results.length > 0 && (
          <ul className="rni-changes">
            {results.map((r) => (
              <li key={`${r.engine}:${r.lang}`}>
                <Dot tone={r.ok ? 'ok' : r.held ? 'warn' : 'err'}>{r.ok ? 'Updated' : r.held ? 'Waiting' : 'Failed'}</Dot> {langLabel(r.lang)} on {names.get(r.engine) ?? r.engine}: {r.from} → {r.to}
                <span className="rni-meta"> · {r.detail}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rni-sec" aria-labelledby="rni-langs">
        <h2 id="rni-langs" className="rni-h">
          Languages
        </h2>
        <p className="rni-sub">Where each language runs, in order, and the version each runner uses. Keep a version to stop it from updating.</p>
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Find a language" aria-label="Find a language" containerClassName="rni-search" />
        {langs.length === 0 ? (
          <p className="rni-quiet" aria-live="polite">
            No language matches “{q}”.
          </p>
        ) : (
          <ul className="rni-list">
            {langs.map((l) => {
              const open = openLang === l.lang
              return (
                <li key={l.lang} className="rni-lang">
                  <button type="button" className="rni-lang-head" aria-expanded={open} onClick={() => setOpenLang(open ? null : l.lang)}>
                    <Icon icon={open ? ChevronDown : ChevronRight} size={16} />
                    <span className="rni-name">{langLabel(l.lang)}</span>
                    <span className="rni-meta">{chainText(l.chain, names)}</span>
                  </button>
                  {open && (
                    <ul className="rni-compilers">
                      {l.compilers.map((c) => {
                        const id = `${c.engine}:${l.lang}`
                        const changed = !!c.builtin && c.current !== c.builtin
                        return (
                          <li key={id}>
                            <span className="rni-cname">{names.get(c.engine) ?? c.engine}</span>
                            <span className="rni-version">{c.current}</span>
                            <span className="rni-meta">
                              {c.pinned ? 'Kept' : c.picked ? `Updated ${ago(c.picked.at)}` : ''}
                              {changed ? ` · built-in ${c.builtin}` : ''}
                            </span>
                            {c.engine !== 'paiza' && (
                              <span className="rni-cact">
                                <Button variant="ghost" size="sm" disabled={busy === id} onClick={() => void act(id, () => api.put<View>('/api/admin/compilers/pin', { engine: c.engine, lang: l.lang, keep: !c.pinned }))}>
                                  {c.pinned ? 'Let it update' : 'Keep this version'}
                                </Button>
                                {(changed || c.pinned) && (
                                  <Button variant="ghost" size="sm" disabled={busy === id} onClick={() => void act(id, () => api.post<View>('/api/admin/compilers/reset', { engine: c.engine, lang: l.lang }))}>
                                    Use built-in
                                  </Button>
                                )}
                              </span>
                            )}
                            {fail?.id === id && (
                              <span className="rni-error rni-block" role="alert">
                                {fail.text}
                              </span>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </>
  )
}
