/*
  Admin → Device errors: what broke on members' devices, as a list of issues
  you can work through (the shape of Sentry's issue list; research in
  docs/redesign/polish/research/admin-premium.md).

    Bar     search a page, a message or a member's reference (NG-…); the time
    Views   Open · Fixed · Ignored · Broken links, each with its count
    Row     what happened, where, how often, a bar a day, when last
    Sheet   mark it fixed or ignored, copy a report to paste, the stack, the
            browsers and versions, and every reference

  A fixed issue that is reported again comes back to Open, marked "Came back".
  Everything lives in the address (?view=&days=&q=&ref=&issue=), so a reference
  can be linked: /admin/errors?ref=NG-TDK4JR.
*/
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Bug, Check, ClipboardCopy, EyeOff, RotateCcw, Unlink } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { Segmented } from '@/components/sc/segmented'
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/sc/sheet'
import { TabCount, TabsNav, TabsNavLink } from '@/components/sc/tabs'
import { SearchInput, useToast } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { toastUndo } from '@/lib/undo'
import { formatNumber } from '@/lib/utils'
import { ago, when } from '../../format'
import { KIND_WORD, VIEWS, countsOf, daysFrom, inView, matches, refOf, reportText, viewFrom, type Issue, type IssueDetail, type IssueState } from './errors'
import './errors-ink.css'

type Saved = 'open' | 'resolved' | 'ignored'
const DONE: Record<Saved, string> = { open: 'Opened again', resolved: 'Marked as fixed', ignored: 'Ignored' }
const savedOf = (s: IssueState): Saved => (s === 'back' ? 'resolved' : s)

function Bars({ values, label }: { values: number[]; label: string }) {
  const max = Math.max(1, ...values)
  return (
    <span className="eri-bars" role="img" aria-label={label}>
      {values.map((v, i) => (
        <span key={i} data-none={!v || undefined} style={{ blockSize: v ? `${Math.max(14, (v / max) * 100)}%` : undefined }} />
      ))}
    </span>
  )
}

export function ErrorsInk({ onChanged }: { onChanged?: () => void }) {
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const view = viewFrom(params.get('view'))
  const days = daysFrom(params.get('days'))
  const ref = refOf(params.get('ref') ?? '')
  const openKey = params.get('issue')
  const [q, setQ] = useState(params.get('q') ?? params.get('ref') ?? '')
  const { data, error, refetch, setData } = useApi(() => api.get<{ days: number; issues: Issue[] }>('/api/admin/client-errors/issues', { query: { days } }), [days], { cacheKey: `admin:errors:${days}` })
  const found = useApi(() => api.get<{ issue: Issue | null }>('/api/admin/client-errors/find', { query: { ref: ref ?? '' } }), [ref], { skip: !ref })

  const patch = useCallback(
    (next: Record<string, string | null>) =>
      setParams(
        (p) => {
          const n = new URLSearchParams(p)
          for (const [k, v] of Object.entries(next)) {
            if (v) n.set(k, v)
            else n.delete(k)
          }
          return n
        },
        { replace: true },
      ),
    [setParams],
  )

  // The search writes the address after a short pause; a whole reference looks that report up.
  useEffect(() => {
    const t = setTimeout(() => {
      const one = refOf(q)
      const text = one ? null : q.trim() || null
      if ((params.get('ref') ?? null) !== one || (params.get('q') ?? null) !== text) patch({ ref: one, q: text })
    }, 220)
    return () => clearTimeout(t)
  }, [q, params, patch])

  const issues = useMemo(() => data?.issues ?? [], [data])
  const counts = useMemo(() => countsOf(issues), [issues])
  const hit = ref ? (found.data?.issue ?? null) : null
  // A reference may be older than the days shown: its issue then stands alone.
  const rows = ref ? (hit ? [issues.find((i) => i.key === hit.key) ?? hit] : []) : issues.filter((i) => inView(i, view) && matches(i, params.get('q') ?? ''))
  const open = openKey ? (issues.find((i) => i.key === openKey) ?? (hit?.key === openKey ? hit : null)) : null

  const send = async (i: Issue, state: Saved) => {
    await api.put('/api/admin/client-errors/state', { kind: i.kind, route: i.route, message: i.message, state })
    setData((d) => (d ? { ...d, issues: d.issues.map((x) => (x.key === i.key ? { ...x, state, by: null } : x)) } : d))
    if (ref) found.refetch()
    onChanged?.()
  }
  const mark = async (i: Issue, state: Saved) => {
    const before = savedOf(i.state)
    try {
      await send(i, state)
      patch({ issue: null })
      toastUndo(DONE[state], () => void send(i, i.state === 'back' ? 'open' : before).catch(() => refetch()))
    } catch (e) {
      toast.error('Could not change that', e instanceof ApiError ? e.message : undefined)
    }
  }

  const here = VIEWS.find((v) => v.id === view)!
  return (
    <div className="eri">
      <div className="eri-bar">
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search, or paste a reference (NG-…)" aria-label="Search errors, or find a member's reference" containerClassName="aci-search" />
        <Segmented
          label="Time"
          size="sm"
          value={String(days)}
          onValueChange={(v) => patch({ days: v === '7' ? null : v })}
          options={[
            { value: '1', label: 'Today' },
            { value: '7', label: '7 days' },
            { value: '30', label: '30 days' },
          ]}
        />
      </div>
      {ref ? (
        <p className="eri-line" role="status">
          {found.loading ? `Looking for ${ref}…` : hit ? `${ref} is this error:` : found.error ? `Couldn't look for ${ref}. ${found.error}` : `No report has the reference ${ref}. Check the letters with the member.`}{' '}
          <button type="button" className="eri-link" onClick={() => setQ('')}>
            Show all errors
          </button>
        </p>
      ) : (
        <TabsNav label="Errors">
          {VIEWS.map((v) => (
            <TabsNavLink
              key={v.id}
              current={v.id === view}
              href={`?view=${v.id}`}
              onClick={(e) => {
                e.preventDefault()
                patch({ view: v.id === 'open' ? null : v.id })
              }}
            >
              {v.label} {counts[v.id] > 0 && <TabCount>{counts[v.id]}</TabCount>}
            </TabsNavLink>
          ))}
        </TabsNav>
      )}

      {error && !data ? (
        <div className="aci-card eri-msg" role="alert">
          <p>The errors couldn't load. {error}</p>
          <Button variant="outline" size="sm" onClick={refetch}>
            Try again
          </Button>
        </div>
      ) : !data ? (
        <div className="aci-card eri-skel" aria-busy="true" />
      ) : rows.length === 0 ? (
        !ref && (
          <div className="aci-card eri-msg">
            <Icon icon={view === 'links' ? Unlink : Check} size={20} />
            <p>{params.get('q') ? `No error matches “${params.get('q')}” here.` : here.empty}</p>
          </div>
        )
      ) : (
        <ul className="aci-card eri-list">
          {rows.map((i) => (
            <li key={i.key}>
              <button type="button" className="eri-row" aria-haspopup="dialog" onClick={() => patch({ issue: i.key })}>
                <span className="eri-glyph" aria-hidden="true">
                  <Icon icon={i.kind === 'link' ? Unlink : Bug} size={16} />
                </span>
                <span className="eri-main">
                  <span className="eri-msgline">{i.message}</span>
                  <span className="eri-meta">
                    <code>{i.route}</code>
                    <span>{KIND_WORD[i.kind]}</span>
                    {i.state === 'back' && <span className="eri-back">Came back</span>}
                    {i.state === 'resolved' && <span className="eri-ok">Fixed</span>}
                    {i.state === 'ignored' && <span>Ignored</span>}
                  </span>
                </span>
                {i.trend.length > 1 && <Bars values={i.trend} label={`Reports a day over ${i.trend.length} days, ${i.trend.at(-1)} today`} />}
                <span className="eri-n tnum">
                  {formatNumber(i.times)}
                  <span className="eri-unit"> {i.times === 1 ? 'time' : 'times'}</span>
                </span>
                <span className="eri-when tnum">{ago(i.lastAt)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <IssueSheet issue={open} onClose={() => patch({ issue: null })} onMark={mark} />
    </div>
  )
}

function IssueSheet({ issue, onClose, onMark }: { issue: Issue | null; onClose: () => void; onMark: (i: Issue, s: Saved) => Promise<void> }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const { data, error, refetch } = useApi(
    () => api.get<IssueDetail>('/api/admin/client-errors/detail', { query: { kind: issue!.kind, route: issue!.route, message: issue!.message } }),
    [issue?.key],
    { skip: !issue },
  )
  const act = async (s: Saved) => {
    if (!issue) return
    setBusy(true)
    await onMark(issue, s)
    setBusy(false)
  }
  const copy = async () => {
    if (!issue) return
    try {
      await navigator.clipboard.writeText(reportText(issue, data, when))
      toast.success('Report copied')
    } catch {
      toast.error('Could not copy', 'Your browser blocked it. Select the text instead.')
    }
  }
  const isOpen = issue?.state === 'open' || issue?.state === 'back'
  return (
    <Sheet open={!!issue} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" size="lg">
        {issue && (
          <>
            <SheetHeader>
              <SheetTitle className="eri-title">{issue.message}</SheetTitle>
              <SheetDescription>
                {KIND_WORD[issue.kind]} at {issue.route}. {issue.state === 'back' ? 'It was marked as fixed and has come back.' : issue.state === 'resolved' ? 'Marked as fixed.' : issue.state === 'ignored' ? 'Ignored.' : ''}
              </SheetDescription>
            </SheetHeader>
            <SheetBody className="eri-sheet">
              <div className="eri-acts">
                {isOpen ? (
                  <>
                    <Button variant="primary" size="sm" disabled={busy} onClick={() => void act('resolved')}>
                      <Icon icon={Check} size={16} /> Mark as fixed
                    </Button>
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => void act('ignored')}>
                      <Icon icon={EyeOff} size={16} /> Ignore
                    </Button>
                  </>
                ) : (
                  <Button variant="primary" size="sm" disabled={busy} onClick={() => void act('open')}>
                    <Icon icon={RotateCcw} size={16} /> Open again
                  </Button>
                )}
                <Button variant="outline" size="sm" disabled={!data} onClick={() => void copy()}>
                  <Icon icon={ClipboardCopy} size={16} /> Copy report
                </Button>
              </div>
              <dl className="eri-kv">
                <div>
                  <dt>Seen</dt>
                  <dd className="tnum">
                    {formatNumber(issue.times)} {issue.times === 1 ? 'time' : 'times'}
                  </dd>
                </div>
                <div>
                  <dt>First</dt>
                  <dd>{when(issue.firstAt)}</dd>
                </div>
                <div>
                  <dt>Last</dt>
                  <dd>{when(issue.lastAt)}</dd>
                </div>
                {data && (
                  <>
                    <div>
                      <dt>Browsers</dt>
                      <dd>{data.browsers.map((b) => `${b.name} (${b.n})`).join(', ')}</dd>
                    </div>
                    <div>
                      <dt>Site versions</dt>
                      <dd>{data.builds.map((b) => `${b.name} (${b.n})`).join(', ')}</dd>
                    </div>
                  </>
                )}
              </dl>
              {error ? (
                <p className="eri-line" role="alert">
                  The details couldn't load.{' '}
                  <button type="button" className="eri-link" onClick={refetch}>
                    Try again
                  </button>
                </p>
              ) : !data ? (
                <p className="eri-line">Loading the details…</p>
              ) : (
                <>
                  <section>
                    <h3 className="eri-h">Where in the code</h3>
                    {data.stack ? (
                      <pre className="eri-stack" tabIndex={0}>
                        {data.stack}
                      </pre>
                    ) : (
                      <p className="eri-line">No stack was sent with this one.</p>
                    )}
                  </section>
                  <section>
                    <h3 className="eri-h">References</h3>
                    <ul className="eri-refs">
                      {data.refs.map((r) => (
                        <li key={r.ref}>
                          <code>{r.ref}</code>
                          <span>{r.ua || 'Unknown browser'}</span>
                          <span className="tnum">{when(r.at)}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </>
              )}
            </SheetBody>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
