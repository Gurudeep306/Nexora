/*
  Admin → Moderation under Nexora Ink (docs/redesign/06 §F5), after
  Discourse's review queue: a list (420 px) beside the chosen report. Filters
  are Status (Open by default), Kind and Reason, kept in the address with the
  chosen report (?status=&type=&reason=&r=). Reports about the same content
  are one row ("Reported by 3"). The detail quotes the content (with the
  message before it, for chat messages), lists every report, the author's
  record and staff notes, and acts with plain labels: Remove content, Keep
  content (dismiss report), Warn author…, Suspend author…. j/k move, r
  removes, d dismisses; both go at once with a 6 s Undo, and the call is sent
  only when the Undo toast ends.
*/
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowLeft, ListFilter, X } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/sc/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/sc/dropdown-menu'
import { useToast } from '@/components/ui'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { toastUndo } from '@/lib/undo'
import { formatNumber } from '@/lib/utils'
import { ago } from '../../format'
import type { AdminMe, Report } from '../../types'
import { STATUSES, insightLines, modChips, modFiltersFrom, modParams, nextAfter, reasonLabel, reportedBy, type AuthorRecord, type ModFilters } from './moderation'
import './moderation-ink.css'
import { Dropdown } from '@/components/sc/dropdown'

interface ReportContext {
  reports: { id: number; reporter: string; reason: string; details: string; status: string; created_at: number }[]
  notes: { id: number; author: string; body: string; created_at: number }[]
  before: { username: string; text: string } | null
  author: AuthorRecord | null
}

type Act = 'remove' | 'dismiss'
const keyOf = (r: Report) => `${r.content_type}:${r.content_id}`
const enc = encodeURIComponent

export function ModerationInk({ me, onOpenUser, onChanged }: { me: AdminMe; onOpenUser: (u: string) => void; onChanged?: () => void }) {
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => modFiltersFrom(params), [params])
  const [hidden, setHidden] = useState<Set<string>>(() => new Set())
  const [warning, setWarning] = useState(false)
  const [suspending, setSuspending] = useState(false)
  const listRef = useRef<HTMLUListElement>(null)
  const typeLabel = useCallback((t: string) => me.contentTypes.find((c) => c.key === t)?.label ?? t, [me.contentTypes])

  const query = { status: filters.status, ...(filters.type ? { type: filters.type } : {}), ...(filters.reason ? { reason: filters.reason } : {}) }
  const { data, loading, error, refetch } = useApi(
    () => api.get<{ reports: Report[]; counts: Record<string, number>; reasons: string[]; last_resolved_at: number | null }>('/api/admin/reports', { query }),
    [JSON.stringify(query)],
  )

  // One row per piece of content (the newest report), minus the ones just acted on.
  const rows = useMemo(() => {
    const seen = new Set<string>()
    const out: Report[] = []
    for (const r of data?.reports ?? []) {
      const k = keyOf(r)
      if (seen.has(k) || hidden.has(k)) continue
      seen.add(k)
      out.push(r)
    }
    return out
  }, [data, hidden])
  const ids = rows.map((r) => r.id)
  const current = rows.find((r) => r.id === filters.r) ?? null

  const patch = useCallback((next: Partial<ModFilters>, push = false) => setParams(modParams({ ...filters, ...next }), { replace: !push }), [filters, setParams])
  const select = useCallback((id: number | null, push = false) => patch({ r: id }, push), [patch])

  // On wide screens the first report is shown when none is chosen.
  useEffect(() => {
    if (!filters.r && rows.length && window.matchMedia('(min-width: 900px)').matches) select(rows[0].id)
  }, [filters.r, rows, select])

  const ctx = useApi(() => (current ? api.get<ReportContext>(`/api/admin/reports/${current.id}/context`) : Promise.resolve(null)), [current?.id])

  /** Remove or keep at once; the call goes when the Undo toast ends without Undo. */
  const act = useCallback(
    (r: Report, what: Act) => {
      const k = keyOf(r)
      const next = nextAfter(ids, r.id)
      setHidden((h) => new Set(h).add(k))
      select(next)
      const unhide = () =>
        setHidden((h) => {
          const n = new Set(h)
          n.delete(k)
          return n
        })
      const label = what === 'remove' ? `${typeLabel(r.content_type)} removed` : 'Report dismissed, content kept'
      toastUndo(label, unhide, {
        commit: async () => {
          try {
            await api.post(`/api/admin/reports/${r.id}/resolve`, { action: what })
          } catch (e) {
            unhide()
            toast.error('Could not do that', e instanceof ApiError ? e.message : undefined)
          } finally {
            refetch()
            onChanged?.()
          }
        },
      })
    },
    [ids, select, typeLabel, toast, refetch, onChanged],
  )

  const restore = async (r: Report) => {
    try {
      await api.post('/api/admin/content/restore', { content_type: r.content_type, content_id: r.content_id })
      toast.success('Content restored')
      refetch()
      onChanged?.()
    } catch (e) {
      toast.error('Could not restore it', e instanceof ApiError ? e.message : undefined)
    }
  }

  // Keys (06 §F5): j/k move, r remove, d dismiss.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (t && (t.closest('input, textarea, select, [contenteditable="true"], [role="dialog"], [role="menu"]') || t.isContentEditable)) return
      const i = current ? ids.indexOf(current.id) : -1
      if (e.key === 'j' || e.key === 'k') {
        e.preventDefault()
        const n = ids[Math.min(ids.length - 1, Math.max(0, i + (e.key === 'j' ? 1 : -1)))]
        if (n) {
          select(n)
          requestAnimationFrame(() => listRef.current?.querySelector<HTMLElement>(`[data-id="${n}"]`)?.focus())
        }
      } else if ((e.key === 'r' || e.key === 'd') && current?.status === 'open') {
        if (e.key === 'r' && current.removed) return
        e.preventDefault()
        act(current, e.key === 'r' ? 'remove' : 'dismiss')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [ids, current, select, act])

  const chips = modChips(filters, typeLabel)
  const counts = data?.counts ?? {}

  return (
    <div className="mod" data-open={current ? '' : undefined}>
      <div className="mod-bar">
        <div className="mod-seg" role="group" aria-label="Status">
          {STATUSES.map((s) => (
            <button key={s.id} type="button" className="mod-seg-btn" aria-pressed={filters.status === s.id} onClick={() => patch({ status: s.id, r: null })}>
              {s.label}
              {s.id !== 'all' && !!counts[s.id] && <span className="mod-seg-n tnum">{formatNumber(counts[s.id])}</span>}
            </button>
          ))}
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="secondary" size="sm" />}>
            <Icon icon={ListFilter} size={16} />
            Filter
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Kind</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuRadioGroup value={filters.type} onValueChange={(v) => patch({ type: String(v), r: null })}>
                  {me.contentTypes.map((c) => (
                    <DropdownMenuRadioItem key={c.key} value={c.key}>
                      {c.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>Reason</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuRadioGroup value={filters.reason} onValueChange={(v) => patch({ reason: String(v), r: null })}>
                  {(data?.reasons ?? []).map((r) => (
                    <DropdownMenuRadioItem key={r} value={r}>
                      {reasonLabel(r)}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </DropdownMenuContent>
        </DropdownMenu>
        {chips.length > 0 && (
          <ul className="mod-chips" aria-label="Filters">
            {chips.map((c) => (
              <li key={c.id} className="mod-chip">
                {c.label}
                <button type="button" className="mod-chip-x" aria-label={`Remove filter: ${c.label}`} onClick={() => patch({ [c.id]: '', r: null })}>
                  <Icon icon={X} size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mod-split aci-card">
        <section className="mod-list" aria-label="Report queue">
          {error ? (
            <div className="mod-msg">
              <p>Couldn&rsquo;t load reports. {error}</p>
              <Button variant="secondary" size="sm" onClick={refetch}>
                Try again
              </Button>
            </div>
          ) : loading && !data ? (
            <ul className="mod-rows" aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="mod-skel">
                  <span className="mod-skel-line" style={{ inlineSize: '40%' }} />
                  <span className="mod-skel-line" style={{ inlineSize: `${60 + ((i * 11) % 30)}%` }} />
                </li>
              ))}
            </ul>
          ) : !rows.length ? (
            <div className="mod-msg">
              <p className="mod-msg-title">{chips.length ? 'No reports match.' : filters.status === 'open' ? 'Nothing to review.' : filters.status === 'all' ? 'No reports yet.' : `No ${filters.status} reports.`}</p>
              {filters.status === 'open' && data?.last_resolved_at ? <p>Last report resolved {ago(data.last_resolved_at)}.</p> : null}
              {chips.length > 0 && (
                <Button variant="secondary" size="sm" onClick={() => patch({ type: '', reason: '', r: null })}>
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <ul className="mod-rows" ref={listRef}>
              {rows.map((r) => (
                <li key={r.id}>
                  <button type="button" className="mod-row" data-id={r.id} aria-current={r.id === current?.id || undefined} onClick={() => select(r.id, true)}>
                    <span className="mod-row-head">
                      <span className="mod-row-kind">{typeLabel(r.content_type)}</span>
                      <span className="mod-row-age tnum">{ago(r.created_at)}</span>
                    </span>
                    <span className="mod-row-text">{r.snapshot || (r.target_user ? `Content by @${r.target_user}` : `#${r.content_id}`)}</span>
                    <span className="mod-row-meta">
                      {reportedBy(r.report_count)} · {reasonLabel(r.reason)}
                      {r.removed ? ' · Removed' : ''}
                      {r.status !== 'open' ? ` · ${reasonLabel(r.status)}` : ''}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mod-detail" aria-label="Report">
          {current ? (
            <>
              <button type="button" className="mod-back" onClick={() => select(null)}>
                <Icon icon={ArrowLeft} size={16} />
                Reports
              </button>
              <header className="mod-detail-head">
                <h2 className="mod-detail-title">
                  {typeLabel(current.content_type)}
                  {current.target_user ? (
                    <>
                      {' by '}
                      <button type="button" className="mod-user" onClick={() => onOpenUser(current.target_user!)}>
                        @{current.target_user}
                      </button>
                    </>
                  ) : null}
                </h2>
                <p className="mod-detail-meta">
                  {reportedBy(current.report_count)} · first {ago(ctx.data?.reports[0]?.created_at ?? current.created_at)}
                  {current.removed ? ' · Removed' : ''}
                </p>
              </header>

              {ctx.data?.before && (
                <div className="mod-before">
                  <span className="mod-label">Before it</span>
                  <p>
                    <b>@{ctx.data.before.username}</b> {ctx.data.before.text}
                  </p>
                </div>
              )}
              <blockquote className="mod-quote">{current.snapshot || <span className="mod-none">No copy of this content was kept.</span>}</blockquote>

              {current.status === 'open' ? (
                <div className="mod-actions">
                  {!current.removed && (
                    <Button variant="danger" size="sm" shortcut="r" onClick={() => act(current, 'remove')}>
                      Remove content
                    </Button>
                  )}
                  <Button variant="secondary" size="sm" shortcut="d" onClick={() => act(current, 'dismiss')}>
                    Keep content (dismiss report)
                  </Button>
                  {current.target_user && (
                    <span className="mod-actions-who">
                      <Button variant="ghost" size="sm" onClick={() => setWarning(true)}>
                        Warn author…
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setSuspending(true)}>
                        Suspend author…
                      </Button>
                    </span>
                  )}
                </div>
              ) : (
                <p className="mod-settled">
                  {reasonLabel(current.status)}
                  {current.resolved_by ? ` by @${current.resolved_by}` : ''}
                  {current.resolved_at ? ` ${ago(current.resolved_at)}` : ''}
                  {current.resolution ? ` · ${current.resolution}` : ''}
                </p>
              )}
              {current.removed && (
                <div className="mod-actions">
                  <Button variant="secondary" size="sm" onClick={() => restore(current)}>
                    Restore content
                  </Button>
                </div>
              )}

              <div className="mod-cols">
                <section aria-labelledby="mod-reports-h">
                  <h3 id="mod-reports-h" className="mod-h">
                    Reports
                  </h3>
                  <ul className="mod-plain">
                    {(ctx.data?.reports ?? []).map((x) => (
                      <li key={x.id}>
                        <button type="button" className="mod-user" onClick={() => onOpenUser(x.reporter)}>
                          @{x.reporter}
                        </button>{' '}
                        · {reasonLabel(x.reason)} · <span className="tnum">{ago(x.created_at)}</span>
                        {x.details && <q className="mod-details">{x.details}</q>}
                      </li>
                    ))}
                  </ul>
                </section>
                <section aria-labelledby="mod-insights-h">
                  <h3 id="mod-insights-h" className="mod-h">
                    Insights
                  </h3>
                  <ul className="mod-plain">
                    {insightLines(ctx.data?.author ?? null, current.report_count).map((l) => (
                      <li key={l}>{l}</li>
                    ))}
                  </ul>
                </section>
              </div>

              <Notes reportId={current.id} notes={ctx.data?.notes ?? []} onAdded={ctx.refetch} />
            </>
          ) : (
            <p className="mod-pick">{rows.length ? 'Choose a report.' : ''}</p>
          )}
        </section>
      </div>

      {current?.target_user && (
        <>
          <ReasonDialog
            open={warning}
            onOpenChange={setWarning}
            title={`Warn @${current.target_user}`}
            description="They see this the next time they open the site and must acknowledge it."
            confirm="Send warning"
            onConfirm={async (reason) => {
              try {
                await api.post(`/api/admin/users/${enc(current.target_user!)}/warn`, { reason })
                toast.success(`Warned @${current.target_user}`)
                setWarning(false)
                ctx.refetch()
              } catch (e) {
                toast.error('Could not warn them', e instanceof ApiError ? e.message : undefined)
              }
            }}
          />
          <ReasonDialog
            open={suspending}
            onOpenChange={setSuspending}
            title={`Suspend @${current.target_user}`}
            description="They can't sign in until it ends; you can lift it any time from their sheet."
            confirm="Suspend"
            days
            onConfirm={async (reason, days) => {
              try {
                await api.post(`/api/admin/users/${enc(current.target_user!)}/ban`, { kind: 'suspend', hours: (days ?? 7) * 24, reason })
                toast.success(`Suspended @${current.target_user}`)
                setSuspending(false)
                ctx.refetch()
              } catch (e) {
                toast.error('Could not suspend them', e instanceof ApiError ? e.message : undefined)
              }
            }}
          />
        </>
      )}
    </div>
  )
}

function Notes({ reportId, notes, onAdded }: { reportId: number; notes: ReportContext['notes']; onAdded: () => void }) {
  const toast = useToast()
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <section className="mod-notes" aria-labelledby="mod-notes-h">
      <h3 id="mod-notes-h" className="mod-h">
        Staff notes
      </h3>
      {notes.length ? (
        <ul className="mod-plain">
          {notes.map((n) => (
            <li key={n.id}>
              <span className="mod-note-by">
                @{n.author} · <span className="tnum">{ago(n.created_at)}</span>
              </span>
              <p className="mod-note-body">{n.body}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mod-none">Only staff see notes.</p>
      )}
      <form
        className="mod-note-form"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!body.trim()) return
          setBusy(true)
          try {
            await api.post(`/api/admin/reports/${reportId}/notes`, { body: body.trim() })
            setBody('')
            onAdded()
          } catch (err) {
            toast.error('Could not add the note', err instanceof ApiError ? err.message : undefined)
          } finally {
            setBusy(false)
          }
        }}
      >
        <label className="sr-only" htmlFor={`mod-note-${reportId}`}>
          Add a staff note
        </label>
        <textarea id={`mod-note-${reportId}`} value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} rows={2} placeholder="Add a note for other staff…" />
        <Button type="submit" variant="secondary" size="sm" disabled={!body.trim()} loading={busy}>
          Add note
        </Button>
      </form>
    </section>
  )
}

function ReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  confirm,
  days: withDays,
  onConfirm,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  title: string
  description: string
  confirm: string
  days?: boolean
  onConfirm: (reason: string, days?: number) => Promise<void>
}) {
  const [reason, setReason] = useState('')
  const [days, setDays] = useState(7)
  const [busy, setBusy] = useState(false)
  const ok = reason.trim().length >= 3
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
        <form
          className="mod-form"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!ok) return
            setBusy(true)
            await onConfirm(reason.trim(), withDays ? days : undefined)
            setBusy(false)
          }}
        >
          {withDays && (
            <label className="mod-field">
              <span>For</span>
              <Dropdown value={days} onChange={(e) => setDays(Number(e.target.value))}>
                <option value={1}>1 day</option>
                <option value={7}>7 days</option>
                <option value={30}>30 days</option>
              </Dropdown>
            </label>
          )}
          <label className="mod-field">
            <span>Reason (they see this)</span>
            <input value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} minLength={3} required />
          </label>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!ok} loading={busy}>
              {confirm}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

