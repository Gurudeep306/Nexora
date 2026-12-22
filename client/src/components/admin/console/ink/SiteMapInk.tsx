/*
  Admin → Site map under Nexora Ink (docs/redesign/06 §F10).

    Header     "What these mean" disclosure
    Toolbar    search (name or id), Show: All / Changed from Everyone,
               Expand all, Collapse all (the search and filter live in the
               address: ?q=&show=changed)
    Tree       a treegrid: name and its pages (mono: it is code) · who sees
               it · ⋯ (Open code on GitHub, Copy path). "Everyone" rows read
               as muted words; the segmented control shows on hover, focus,
               or when the part is not Everyone, and on touch screens always.
               An option more open than the part around it is shut, with the
               reason. Saves at once, "Saved"; a failure puts it back with
               "Couldn't save · Try again". Arrow keys move, → and ← open
               and close.

  API: GET/PUT /api/admin/sitemap (src/sitemap.js), unchanged; the server
  holds to every choice. Words and the tree in ./sitemap.ts (tested).
*/
import { PageLoading } from '@/components/page/Loading'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronDown, ChevronRight, Ellipsis } from '@/components/icon/lucide'
import { Icon } from '@/components/icon/Icon'
import { Button } from '@/components/sc/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/sc/dropdown-menu'
import { Segmented } from '@/components/sc/segmented'
import { SearchInput } from '@/components/ui'
import { useSite } from '@/context/SiteContext'
import { useApi } from '@/hooks/useApi'
import { api, ApiError } from '@/lib/api'
import { ADMIN_MODES, MODES, WORD, keepSet, readablePaths, shutReason, stateText, visibleRows, type Mode, type Part } from './sitemap'
import './sitemap-ink.css'

type Data = { parts: Part[] }

export function SiteMapInk() {
  const { refresh } = useSite()
  const [params, setParams] = useSearchParams()
  const { data, error, refetch, setData } = useApi(() => api.get<Data>('/api/admin/sitemap'), [])
  const [q, setQ] = useState(params.get('q') ?? '')
  const changed = params.get('show') === 'changed'
  const [chosen, setFolded] = useState<Set<string> | null>(null)
  const [rowState, setRowState] = useState<{ id: string; kind: 'saved' | 'error'; text: string } | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [focusIdx, setFocusIdx] = useState(0)
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([])

  // The search writes the address after a short pause.
  useEffect(() => {
    const t = setTimeout(() => {
      const v = q.trim()
      if (v !== (params.get('q') ?? ''))
        setParams(
          (p) => {
            const n = new URLSearchParams(p)
            if (v) n.set('q', v)
            else n.delete('q')
            return n
          },
          { replace: true },
        )
    }, 200)
    return () => clearTimeout(t)
  }, [q, params, setParams])

  const parts = useMemo(() => data?.parts ?? [], [data])
  const byId = useMemo(() => new Map(parts.map((p) => [p.id, p])), [parts])
  const keep = useMemo(() => keepSet(parts, { q: params.get('q') ?? '', changed }), [parts, params, changed])
  const withKids = useMemo(() => {
    const parents = new Set(parts.map((p) => p.parent))
    return parts.filter((p) => parents.has(p.id)).map((p) => p.id)
  }, [parts])
  // Opens folded, so the page is a short list; a search opens what it finds.
  const folded = useMemo(() => chosen ?? new Set(withKids), [chosen, withKids])
  const rows = useMemo(() => visibleRows(parts, { folded, keep }), [parts, folded, keep])
  const notEveryone = parts.filter((p) => p.mode !== 'visible').length

  const toggle = (id: string, open?: boolean) =>
    setFolded((s) => {
      const n = new Set(s ?? withKids)
      const isOpen = !n.has(id)
      if (open === undefined ? isOpen : !open) n.add(id)
      else n.delete(id)
      return n
    })

  const choose = async (p: Part, mode: Mode) => {
    setBusy(p.id)
    setRowState(null)
    try {
      const r = await api.put<{ effective: Record<string, Mode>; chosen: Record<string, Mode> }>(`/api/admin/sitemap/${encodeURIComponent(p.id)}`, { mode })
      setData((d) => (d ? { ...d, parts: d.parts.map((x) => ({ ...x, mode: r.chosen[x.id] ?? x.mode, effective: r.effective[x.id] ?? x.effective })) } : d))
      setRowState({ id: p.id, kind: 'saved', text: 'Saved' })
      setTimeout(() => setRowState((s) => (s?.id === p.id && s.kind === 'saved' ? null : s)), 1500)
      void refresh()
    } catch (e) {
      setRowState({ id: p.id, kind: 'error', text: e instanceof ApiError ? `Couldn't save: ${e.message}` : "Couldn't save · Try again" })
    } finally {
      setBusy(null)
    }
  }

  // The treegrid's keys: ↑/↓ move between rows, → opens (or goes in), ← closes (or goes to the parent).
  const onKey = (e: React.KeyboardEvent, i: number) => {
    if ((e.target as HTMLElement).closest('[data-slot="segmented"], [data-slot="segmented-item"], button, a, select') && e.target !== e.currentTarget) return
    const r = rows[i]
    const go = (n: number) => {
      const j = Math.max(0, Math.min(rows.length - 1, n))
      setFocusIdx(j)
      rowRefs.current[j]?.focus()
    }
    const jump: Record<string, number> = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: rows.length - 1 }
    if (e.key in jump) {
      e.preventDefault()
      go(jump[e.key]!)
    } else if (e.key === 'ArrowRight' && r.hasKids) {
      e.preventDefault()
      if (!r.expanded) toggle(r.part.id, true)
      else go(i + 1)
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      if (r.hasKids && r.expanded) toggle(r.part.id, false)
      else if (r.part.parent) go(rows.findIndex((x) => x.part.id === r.part.parent))
    }
  }

  if (error && !data)
    return (
      <div className="smi-failed" role="alert">
        <p>The site map couldn't load.</p>
        <Button variant="outline" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )
  if (!data) return <PageLoading label="Loading the site map" />

  return (
    <div className="smi">
      <details className="smi-key">
        <summary>What these mean</summary>
        <dl>
          {MODES.map((m) => (
            <div key={m.value}>
              <dt>{m.label}</dt>
              <dd>{m.hint}</dd>
            </div>
          ))}
          <div>
            <dt>Team · Owner only</dt>
            <dd>Admin's own sections: staff with the permission (see Staff access), or the owner alone.</dd>
          </div>
        </dl>
        <p className="smi-quiet">A part inside another is never more open than it. The server holds to every choice, so a hidden part stays shut even if someone types its address.</p>
      </details>

      <div className="smi-bar">
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Digital Logic, Messages, Moderation…" aria-label="Find a part" containerClassName="smi-search" />
        <Segmented
          label="Show"
          value={changed ? 'changed' : 'all'}
          onValueChange={(v) =>
            setParams(
              (p) => {
                const n = new URLSearchParams(p)
                if (v === 'changed') n.set('show', 'changed')
                else n.delete('show')
                return n
              },
              { replace: true },
            )
          }
          options={[
            { value: 'all', label: 'All' },
            { value: 'changed', label: `Changed from Everyone (${notEveryone})` },
          ]}
          size="sm"
        />
        <span className="smi-bar-end">
          <Button variant="ghost" size="sm" onClick={() => setFolded(new Set())}>
            Expand all
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setFolded(new Set(withKids))}>
            Collapse all
          </Button>
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="smi-quiet" aria-live="polite">
          {q.trim() ? `No part matches “${q.trim()}”.` : 'Every part is open to everyone.'}
        </p>
      ) : (
        <div className="aci-card aci-tablecard">
          <table className="smi-table" role="treegrid" aria-label="Site map">
            <thead>
              <tr>
                <th scope="col">Part</th>
                <th scope="col" className="smi-c-who">
                  Who sees it
                </th>
                <th scope="col" className="smi-c-more">
                  <span className="sr-only">More</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const p = r.part
                const parent = p.parent ? (byId.get(p.parent) ?? null) : null
                const modes = p.adminSection ? ADMIN_MODES : MODES
                const value: Mode = p.adminSection ? (p.mode === 'hidden' ? 'hidden' : 'visible') : p.effective
                const reasons = modes.map((m) => (p.adminSection ? null : shutReason(m.value, parent))).filter(Boolean) as string[]
                const pages = readablePaths(p.pages)
                const st = rowState?.id === p.id ? rowState : null
                return [
                  r.areaStart && (
                    <tr key={`area-${r.area}`} className="smi-area" aria-hidden="true">
                      <td colSpan={3}>{r.area}</td>
                    </tr>
                  ),
                  <tr
                    key={p.id}
                    ref={(el) => {
                      rowRefs.current[i] = el
                    }}
                    className="smi-row"
                    data-open={p.mode !== 'visible' || undefined}
                    role="row"
                    aria-level={r.level}
                    aria-expanded={r.hasKids ? r.expanded : undefined}
                    tabIndex={focusIdx === i ? 0 : -1}
                    onFocus={(e) => e.target === e.currentTarget && setFocusIdx(i)}
                    onKeyDown={(e) => onKey(e, i)}
                  >
                    <td role="gridcell">
                      <span className="smi-name" style={{ paddingInlineStart: `calc(${r.level - 1} * 1.25rem)` }}>
                        {r.hasKids ? (
                          <button type="button" className="smi-twist" tabIndex={-1} aria-label={`${r.expanded ? 'Close' : 'Open'} ${p.label}`} onClick={() => toggle(p.id)}>
                            <Icon icon={r.expanded ? ChevronDown : ChevronRight} size={16} />
                          </button>
                        ) : (
                          <span className="smi-twist" aria-hidden="true" />
                        )}
                        <span className="smi-name-text">
                          <span className="smi-label">{p.label}</span>
                          <code className="smi-path">{pages ?? 'No pages · works behind the scenes'}</code>
                          {p.note && <span className="smi-note">{p.note}</span>}
                        </span>
                      </span>
                    </td>
                    <td role="gridcell" className="smi-c-who">
                      <span className="smi-state">{stateText(p, parent)}</span>
                      {!p.core && (
                        <span className="smi-control">
                          <Segmented
                            label={`Who sees ${p.label}`}
                            value={value}
                            onValueChange={(v) => void choose(p, v)}
                            options={modes.map((m) => ({ value: m.value, label: m.label, disabled: busy === p.id || (!p.adminSection && !!shutReason(m.value, parent)) }))}
                            size="sm"
                          />
                          {reasons.length > 0 && <span className="smi-reason">{reasons[0]}</span>}
                        </span>
                      )}
                      {st && (
                        <span className={st.kind === 'error' ? 'smi-error' : 'smi-saved'} role={st.kind === 'error' ? 'alert' : 'status'}>
                          {st.text}
                          {st.kind === 'error' && (
                            <>
                              {' '}
                              <button type="button" className="smi-link" onClick={() => setRowState(null)}>
                                Dismiss
                              </button>
                            </>
                          )}
                        </span>
                      )}
                    </td>
                    <td role="gridcell" className="smi-c-more">
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={`More for ${p.label}`} />}>
                          <Icon icon={Ellipsis} size={16} />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {p.href && (
                            <>
                              <DropdownMenuItem render={<Link to={p.href} />}>Open the page</DropdownMenuItem>
                              <DropdownMenuSeparator />
                            </>
                          )}
                          {p.files.length > 0 && (
                            <DropdownMenuGroup>
                              <DropdownMenuLabel>Open code on GitHub</DropdownMenuLabel>
                              {p.files.map((f) => (
                                <DropdownMenuItem key={f.path} render={<a href={f.url} target="_blank" rel="noreferrer" />}>
                                  {f.path}
                                  {f.kind === 'folder' && f.files != null ? ` · ${f.files} files` : ''}
                                  {!f.exists ? ' · not on this server' : ''} ↗
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuGroup>
                          )}
                          {pages && (
                            <>
                              {p.files.length > 0 && <DropdownMenuSeparator />}
                              <DropdownMenuItem onClick={() => void navigator.clipboard?.writeText(pages)}>Copy path</DropdownMenuItem>
                            </>
                          )}
                          {!pages && !p.href && p.files.length === 0 && (
                            <DropdownMenuGroup>
                              <DropdownMenuLabel>No pages or code listed</DropdownMenuLabel>
                            </DropdownMenuGroup>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>,
                ]
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="smi-quiet">{notEveryone ? `${notEveryone} ${notEveryone === 1 ? 'part is' : 'parts are'} not open to everyone.` : 'Everything is open to everyone.'} Shown as {Object.values(WORD).join(', ').toLowerCase()}.</p>
    </div>
  )
}
