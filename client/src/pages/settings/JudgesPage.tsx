/*
  Settings → Judge accounts under Nexora Ink (docs/redesign/06 E11). One row
  per judge: its name, where it stands (not linked, verifying, or the handle
  with its counts), and its actions. "Link…" opens a side sheet with the
  steps: a handle, then the one-time code to put on the judge, then Check
  (the existing /api/accounts/:platform/start and /check). Unlink waits 6 s
  behind Undo before the call. Import says what it brought in on the row.
  GitHub connects through GitHub's sign-in and is shown only once the owner
  has set it up (no admin text for members). Errors stay on their row.
*/
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/sc/button'
import { Field, FieldDescription, FieldLabel } from '@/components/sc/field'
import { Input } from '@/components/sc/input'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { toast } from '@/components/shell/feedback/toast'
import { api, ApiError } from '@/lib/api'
import { ago, Note, RowsSkeleton, Section } from './kit'

interface Account {
  platform: string
  name: string
  handle: string
  profileUrl: string
  verified: boolean
  rating: number | null
  solved: number | null
  imported: number | null
  lastImport: number | null
  lastError: string | null
  stats: { repos?: number; followers?: number; contributions?: number | null }
  pending: { token: string; expiresAt: number; howTo: string } | null
}
interface Judge {
  id: string
  name: string
  oauth?: boolean
  configured?: boolean
}

const PLACEHOLDER: Record<string, string> = { codeforces: 'tourist', atcoder: 'chokudai', leetcode: 'neal_wu', dmoj: 'Xyene', codechef: 'gennady.korotkevich' }
const WHAT: Record<string, string> = {
  leetcode: 'LeetCode shares your counts and your last 20 solves, so the list fills in over time.',
  codechef: 'CodeChef shares how many you solved and your rating, not the list.',
}
const LINK_ERROR: Record<string, string> = {
  github_not_configured: 'GitHub sign-in is not set up on this site yet.',
  denied: 'GitHub was not connected: the request was cancelled.',
  expired: 'That took too long or came from another tab. Try Connect again.',
}
const msg = (e: unknown, fallback: string) => (e instanceof ApiError || e instanceof Error ? e.message || fallback : fallback)
const n = (v: number | null | undefined) => (v == null ? null : v.toLocaleString('en-IN'))

function stateLine(a: Account | null): string {
  if (!a) return 'Not linked'
  if (!a.verified) return a.pending ? `Verifying ${a.handle}` : 'Not linked'
  const parts = [a.handle]
  if (a.platform === 'github') {
    if (a.stats.repos != null) parts.push(`${n(a.stats.repos)} public repositories`)
    if (a.stats.contributions != null) parts.push(`${n(a.stats.contributions)} contributions last year`)
  } else {
    if (a.solved != null) parts.push(`${n(a.solved)} solved there`)
    if (a.imported != null) parts.push(`${n(a.imported)} here`)
    if (a.rating != null) parts.push(`rating ${a.rating}`)
  }
  parts.push(a.lastImport ? `synced ${ago(a.lastImport)}` : 'not synced yet')
  return parts.join(' · ')
}

function LinkSheet({ judge, account, open, onOpenChange, onChange }: { judge: Judge; account: Account | null; open: boolean; onOpenChange: (o: boolean) => void; onChange: () => Promise<void> }) {
  const [handle, setHandle] = useState(account?.handle ?? '')
  const [busy, setBusy] = useState<'' | 'start' | 'check'>('')
  const [note, setNote] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const pending = account?.pending && !account.verified ? account.pending : null
  useEffect(() => {
    if (!pending) return
    setNow(Date.now())
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [pending])
  const left = pending ? Math.max(0, Math.round((pending.expiresAt - now) / 1000)) : 0
  const start = async () => {
    setBusy('start')
    setNote(null)
    try {
      await api.post(`/api/accounts/${judge.id}/start`, { handle: handle.trim() })
      await onChange()
    } catch (e) {
      setNote(msg(e, 'Couldn’t start. Check the handle and try again.'))
    } finally {
      setBusy('')
    }
  }
  const check = async () => {
    setBusy('check')
    setNote(null)
    try {
      const r = await api.post<{ verified: boolean }>(`/api/accounts/${judge.id}/check`, {})
      await onChange()
      if (r.verified) onOpenChange(false)
      else setNote(judge.id === 'codeforces' ? 'Not found yet. Codeforces can take a few seconds to show the submission; check again.' : 'Not found yet. Save the code on your profile there, then check again.')
    } catch (e) {
      setNote(msg(e, 'Couldn’t check. Try again.'))
    } finally {
      setBusy('')
    }
  }
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="st-sheet">
        <SheetHeader>
          <SheetTitle>Link {judge.name}</SheetTitle>
          <SheetDescription>Prove the account is yours once. Your code stays on {judge.name}: only what you solved, your counts and your rating come across.</SheetDescription>
        </SheetHeader>
        <SheetBody className="st-sheet-body">
          <form
            className="st-form-ink"
            onSubmit={(e) => {
              e.preventDefault()
              if (handle.trim()) void start()
            }}
          >
            <Field>
              <FieldLabel htmlFor={`st-h-${judge.id}`}>1. Your {judge.name} handle</FieldLabel>
              <Input id={`st-h-${judge.id}`} value={handle} placeholder={PLACEHOLDER[judge.id]} autoComplete="off" spellCheck={false} onChange={(e) => setHandle(e.target.value.trim())} />
              {WHAT[judge.id] && <FieldDescription>{WHAT[judge.id]}</FieldDescription>}
            </Field>
            <div className="st-form-foot">
              <Button type="submit" variant={pending ? 'secondary' : 'primary'} size="sm" loading={busy === 'start'} disabled={!!busy || !handle.trim()}>
                {pending ? 'Get a new code' : 'Get a code'}
              </Button>
            </div>
          </form>
          {pending && (
            <div className="st-verify">
              <p className="st-row-label">2. Prove {account?.handle} is yours</p>
              <p className="st-row-desc">{pending.howTo}</p>
              {judge.id !== 'codeforces' && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="st-code"
                  aria-label={`Copy the code ${pending.token}`}
                  onClick={() =>
                    void navigator.clipboard?.writeText(pending.token).then(() => {
                      setCopied(true)
                      window.setTimeout(() => setCopied(false), 1500)
                    })
                  }
                >
                  <code>{pending.token}</code>
                  <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
                </Button>
              )}
              <div className="st-form-foot">
                <span className="st-muted tnum">{left > 0 ? `The code works for ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'The code has expired. Get a new code.'}</span>
                <Button variant="primary" size="sm" loading={busy === 'check'} disabled={!!busy || left === 0} onClick={() => void check()}>
                  3. Check
                </Button>
              </div>
            </div>
          )}
          {note && (
            <p className="st-row-err" role="alert">
              {note}
            </p>
          )}
        </SheetBody>
      </SheetContent>
    </Sheet>
  )
}

function JudgeRow({ judge, account, onChange, hide }: { judge: Judge; account: Account | null; onChange: () => Promise<void>; hide: (id: string, hidden: boolean) => void }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<'' | 'import'>('')
  const [line, setLine] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const linked = !!account?.verified
  const doImport = async () => {
    setBusy('import')
    setError(null)
    try {
      if (judge.oauth) {
        await api.post(`/api/accounts/${judge.id}/import`, {}, { timeoutMs: 60000 })
        setLine('Numbers updated.')
      } else {
        const r = await api.post<{ added: number; matched: number; total: number }>(`/api/accounts/${judge.id}/import`, {}, { timeoutMs: 180000 })
        setLine(`${n(r.total)} solved there, ${n(r.matched)} are on NexoraGuru, ${n(r.added)} newly marked solved.`)
      }
      await onChange()
    } catch (e) {
      setError(msg(e, 'Couldn’t sync. Try again.'))
    } finally {
      setBusy('')
    }
  }
  const unlink = () => {
    hide(judge.id, true)
    toast.undo(`${judge.name} unlinked`, {
      undo: () => hide(judge.id, false),
      commit: () =>
        api
          .delete(`/api/accounts/${judge.id}`)
          .then(onChange)
          .catch((e) => {
            hide(judge.id, false)
            setError(msg(e, 'Couldn’t unlink. Try again.'))
          }),
    })
  }
  return (
    <div id={`judge-${judge.id}`} className="st-row st-entity">
      <div className="st-row-text">
        <span className="st-row-label">{judge.name}</span>
        <span className="st-row-desc tnum">
          {linked && account ? (
            <a href={account.profileUrl} target="_blank" rel="noreferrer">
              {stateLine(account)}
            </a>
          ) : (
            stateLine(account)
          )}
        </span>
        {line && <span className="st-row-desc">{line}</span>}
        {account?.lastError && !error && <span className="st-row-err">The last sync failed: {account.lastError}</span>}
        {error && (
          <span className="st-row-err" role="alert">
            {error}
          </span>
        )}
      </div>
      <div className="st-row-ctl">
        {linked ? (
          <>
            <Button variant="secondary" size="sm" loading={busy === 'import'} onClick={() => void doImport()}>
              {judge.oauth ? 'Refresh' : account?.lastImport ? 'Sync now' : 'Import solves'}
            </Button>
            <Button variant="ghost" size="sm" disabled={!!busy} onClick={unlink}>
              {judge.oauth ? 'Disconnect' : 'Unlink'}
            </Button>
          </>
        ) : judge.oauth ? (
          <a className="st-btn-link" href="/auth/github/link">
            Connect with GitHub
          </a>
        ) : (
          <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
            {account?.pending ? 'Finish linking…' : 'Link…'}
          </Button>
        )}
      </div>
      {!judge.oauth && <LinkSheet judge={judge} account={account} open={open} onOpenChange={setOpen} onChange={onChange} />}
    </div>
  )
}

export function JudgesPage() {
  const [data, setData] = useState<{ accounts: Account[]; judges: Judge[] } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [params, setParams] = useSearchParams()
  const [back] = useState(() => {
    const ok = params.get('linked')
    const bad = params.get('link_error')
    return ok === 'github' ? 'GitHub is connected.' : bad ? (LINK_ERROR[bad] ?? 'GitHub was not connected.') : null
  })
  const load = async () => {
    try {
      const r = await api.get<{ accounts: Account[]; judges: Judge[] }>('/api/accounts')
      setData({ accounts: r.accounts, judges: r.judges })
      setError(null)
    } catch (e) {
      setError(msg(e, 'Couldn’t load your judge accounts.'))
    }
  }
  useEffect(() => {
    void load()
    // Back from GitHub: the message stays on the page; the address is tidied.
    if (params.has('linked') || params.has('link_error')) {
      const next = new URLSearchParams(params)
      next.delete('linked')
      next.delete('link_error')
      setParams(next, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const hide = (id: string, h: boolean) =>
    setHidden((s) => {
      const next = new Set(s)
      if (h) next.add(id)
      else next.delete(id)
      return next
    })
  // GitHub is offered only once the owner has set it up (06 E11).
  const judges = data?.judges.filter((j) => !j.oauth || j.configured) ?? []
  return (
    <Section id="judges" title="Linked judges" line="Prove a handle is yours once, then bring in what you solved there.">
      {back && <Note>{back}</Note>}
      {error ? (
        <div className="st-row">
          <span className="st-row-err" role="alert">
            {error}
          </span>
          <Button variant="secondary" size="sm" onClick={() => void load()}>
            Try again
          </Button>
        </div>
      ) : !data ? (
        <RowsSkeleton rows={5} />
      ) : (
        judges.map((j) => {
          const a = data.accounts.find((x) => x.platform === j.id) ?? null
          return <JudgeRow key={j.id} judge={j} account={hidden.has(j.id) ? null : a} onChange={load} hide={hide} />
        })
      )}
    </Section>
  )
}
