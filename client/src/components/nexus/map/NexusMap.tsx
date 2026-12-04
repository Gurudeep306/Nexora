import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Crosshair, X } from 'lucide-react'
import { Button, SearchInput, Select } from '@/components/ui'
import { cn } from '@/lib/utils'
import { TIERS, ancestors, buildMap, linkPath, type MapData, type Subject } from './model'
import './nexus-map.css'

/**
 * The Nexus map on /nexus: every subject of computer science on one still
 * page. Rows are fields, columns go from Foundations to Specialist (how many
 * subjects come before it). Nothing drags or zooms; the page scrolls.
 * Pick or point at a subject and its real links appear: what it needs first
 * (ink) and what it leads to (accent). The panel shows its chapters and topics.
 */
type Rect = { x: number; y: number; w: number; h: number }
/** the gap between columns (keep in step with --nxm-gap in nexus-map.css) */
const GAP = 24

export function NexusMap({ data, onTopic, onSubject, onGoal, command }: { data: MapData; onTopic: (key: string) => void; onSubject: (id: string) => void; onGoal: (id: string | null) => void; command?: string | null }) {
  const { fields, byId } = useMemo(() => buildMap(data.clusters, data.streams, data.due), [data.clusters, data.streams, data.due])
  const [sel, setSel] = useState<string | null>(null)
  const [hov, setHov] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const wrap = useRef<HTMLDivElement>(null)
  const cards = useRef(new Map<string, HTMLButtonElement>())
  const [rects, setRects] = useState<Map<string, Rect>>(new Map())
  const [size, setSize] = useState({ w: 0, h: 0 })

  const hereSub = data.here?.split(':')[0] ?? null
  const nextSub = data.next?.split(':')[0] ?? null
  // a picked subject holds the links; pointing only previews when nothing is picked
  const active = sel ?? hov
  const A = active ? byId.get(active) : undefined
  const near = useMemo(() => (A ? new Set([A.c.id, ...A.needs, ...A.leads]) : null), [A])

  // A goal shows its subjects and everything they need first, in plan order.
  const goal = data.routes.find((r) => r.id === data.goal) ?? null
  const inGoal = useMemo(() => {
    if (!goal) return null
    const s = new Set<string>()
    for (const id of goal.subjects) {
      s.add(id)
      for (const a of ancestors(byId, id)) s.add(a)
    }
    return s
  }, [goal, byId])
  const step = useMemo(() => {
    const m = new Map<string, number>()
    for (const k of data.planOrder ?? []) {
      const id = k.split(':')[0]
      if (!m.has(id)) m.set(id, m.size + 1)
    }
    return m
  }, [data.planOrder])

  const needle = q.trim().toLowerCase()
  const matches = useCallback(
    (s: Subject) => !needle || s.c.name.toLowerCase().includes(needle) || s.c.short.toLowerCase().includes(needle) || s.c.nodes.some((n) => n.n.toLowerCase().includes(needle)),
    [needle],
  )

  // Measure the cards the links join (only those, only when they change).
  const measure = useCallback(() => {
    const host = wrap.current
    if (!host) return
    const box = host.getBoundingClientRect()
    setSize({ w: host.scrollWidth, h: host.scrollHeight })
    if (!near) return setRects(new Map())
    const out = new Map<string, Rect>()
    for (const id of near) {
      const el = cards.current.get(id)
      if (!el || !el.offsetParent) continue
      const r = el.getBoundingClientRect()
      out.set(id, { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height })
    }
    setRects(out)
  }, [near])
  useLayoutEffect(measure, [measure])
  useEffect(() => {
    const host = wrap.current
    if (!host || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => measure())
    ro.observe(host)
    return () => ro.disconnect()
  }, [measure])

  const focus = useCallback((id: string) => {
    setSel(id)
    requestAnimationFrame(() => cards.current.get(id)?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }))
  }, [])

  // Commands from the page (palette, ?focus=): 'next', 'fit', 'subject:id', 'stream:id'.
  useEffect(() => {
    if (!command) return
    const c = command.split('#')[0]
    if (c === 'next') {
      const id = hereSub ?? nextSub
      if (id) focus(id)
    } else if (c === 'fit') setSel(null)
    else if (c.startsWith('subject:')) focus(c.slice(8))
    else if (c.startsWith('stream:')) document.getElementById(`nxm-f-${c.slice(7)}`)?.scrollIntoView({ block: 'start' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [command])

  useEffect(() => {
    if (!sel) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSel(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sel])

  const links: { d: string; kind: 'in' | 'out'; key: string }[] = []
  if (A) {
    const me = rects.get(A.c.id)
    if (me) {
      A.needs.forEach((p, i) => {
        const r = rects.get(p)
        if (r) links.push({ d: linkPath(r, me, GAP, i), kind: 'in', key: `${p}>${A.c.id}` })
      })
      A.leads.forEach((n, i) => {
        const r = rects.get(n)
        if (r) links.push({ d: linkPath(me, r, GAP, i), kind: 'out', key: `${A.c.id}>${n}` })
      })
    }
  }

  const learnedAll = fields.reduce((n, f) => n + f.learned, 0)
  const totalAll = fields.reduce((n, f) => n + f.total, 0)
  const S = sel ? byId.get(sel) : undefined

  return (
    <section className={cn('nxm', S && 'has-panel')} aria-label="The map of computer science">
      <div className="nxm-tools">
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Find a subject or topic" aria-label="Find a subject or topic" containerClassName="nxm-search" />
        <Select variant="pill" value={data.goal ?? ''} onValueChange={(v) => onGoal(v || null)} aria-label="Goal">
          <option value="">Goal: everything</option>
          {data.routes.map((r) => (
            <option key={r.id} value={r.id}>
              Goal: {r.name}
            </option>
          ))}
        </Select>
        {(hereSub || nextSub) && (
          <Button variant="subtle" size="sm" onClick={() => focus((hereSub ?? nextSub)!)}>
            <Crosshair /> Where am I
          </Button>
        )}
        <p className="nxm-total">
          <strong>{learnedAll}</strong> of {totalAll} topics learned
        </p>
      </div>

      <div className="nxm-wrap" ref={wrap} onMouseLeave={() => setHov(null)}>
        <div className="nxm-tiers" aria-hidden="true">
          {TIERS.map((t, i) => (
            <div key={t.name} className="nxm-tier">
              <span className="nxm-tier-n">{i + 1}</span>
              <span className="nxm-tier-name">{t.name}</span>
              <span className="nxm-tier-hint">{t.hint}</span>
            </div>
          ))}
        </div>

        {fields.map((f) => {
          const shown = f.subjects.filter((s) => !inGoal || inGoal.has(s.c.id))
          if (!shown.length) return null
          return (
            <section key={f.id} id={`nxm-f-${f.id}`} className="nxm-band" aria-label={f.name}>
              <header className="nxm-band-head">
                <i style={{ background: f.hue }} aria-hidden="true" />
                <h3>{f.name}</h3>
                <span>
                  {shown.length} {shown.length === 1 ? 'subject' : 'subjects'} · {f.total ? Math.round((f.learned / f.total) * 100) : 0}%
                </span>
              </header>
              <div className="nxm-row">
                {TIERS.map((t, ti) => (
                  <ul key={t.name} className="nxm-cell" data-tier={t.name}>
                    {shown
                      .filter((s) => s.tier === ti)
                      .map((s) => {
                        const pct = s.total ? s.learned / s.total : 0
                        const dim = (near && !near.has(s.c.id)) || !matches(s)
                        const role = !A ? null : s.c.id === A.c.id ? 'me' : A.needs.includes(s.c.id) ? 'in' : A.leads.includes(s.c.id) ? 'out' : null
                        return (
                          <li key={s.c.id}>
                            <button
                              type="button"
                              ref={(el) => {
                                if (el) cards.current.set(s.c.id, el)
                                else cards.current.delete(s.c.id)
                              }}
                              className={cn('nxm-card', dim && 'is-dim', sel === s.c.id && 'is-sel', pct >= 1 && 'is-done')}
                              data-role={role ?? undefined}
                              aria-pressed={sel === s.c.id}
                              onClick={() => setSel(sel === s.c.id ? null : s.c.id)}
                              onMouseEnter={() => setHov(s.c.id)}
                              onFocus={() => setHov(s.c.id)}
                              onBlur={() => setHov(null)}
                            >
                              <span className="nxm-card-top">
                                <span className="nxm-card-name">{s.c.name}</span>
                                {step.has(s.c.id) && <span className="nxm-step" aria-label={`Step ${step.get(s.c.id)} of your goal`}>{step.get(s.c.id)}</span>}
                              </span>
                              <span className="nxm-card-meta">
                                {s.c.id === hereSub ? <em className="is-here">You are here</em> : s.c.id === nextSub ? <em className="is-next">Next</em> : null}
                                {s.due > 0 && <em className="is-due">{s.due} due</em>}
                                <span>
                                  {s.learned}/{s.total} topics
                                </span>
                                {s.needs.length > 0 && <span className="nxm-needs">needs {s.needs.length}</span>}
                              </span>
                              <span className="nxm-bar" aria-hidden="true">
                                <span style={{ width: `${pct * 100}%` }} />
                              </span>
                            </button>
                          </li>
                        )
                      })}
                  </ul>
                ))}
              </div>
            </section>
          )
        })}

        <svg className="nxm-links" width={size.w} height={size.h} aria-hidden="true">
          {links.map((l) => (
            <path key={l.key} d={l.d} className={`nxm-link is-${l.kind}`} pathLength={1} />
          ))}
        </svg>
      </div>

      <p className="nxm-key">
        <span>
          <s className="in" /> needs first
        </span>
        <span>
          <s className="out" /> leads to
        </span>
        <span>Point at a subject to see its links · pick it for chapters and topics · Esc closes</span>
      </p>

      {S && <SubjectPanel s={S} byId={byId} due={data.due} onClose={() => setSel(null)} onPick={focus} onTopic={onTopic} onOpen={onSubject} />}
    </section>
  )
}

function SubjectPanel({ s, byId, due, onClose, onPick, onTopic, onOpen }: { s: Subject; byId: Map<string, Subject>; due: Set<string>; onClose: () => void; onPick: (id: string) => void; onTopic: (key: string) => void; onOpen: (id: string) => void }) {
  const zones = [...new Set(s.c.nodes.map((n) => n.z))].sort((a, b) => a - b)
  const pct = s.total ? Math.round((s.learned / s.total) * 100) : 0
  const close = useRef<HTMLButtonElement>(null)
  useEffect(() => close.current?.focus({ preventScroll: true }), [s.c.id])
  const list = (ids: string[], kind: 'in' | 'out') =>
    ids.length ? (
      <ul className={`nxm-chips is-${kind}`}>
        {ids
          .map((id) => byId.get(id))
          .filter((x): x is Subject => !!x)
          .sort((a, b) => a.level - b.level)
          .map((x) => (
            <li key={x.c.id}>
              <button type="button" onClick={() => onPick(x.c.id)}>
                {x.c.name}
              </button>
            </li>
          ))}
      </ul>
    ) : (
      <p className="nxm-none">{kind === 'in' ? 'Nothing — you can start here.' : 'Nothing further yet.'}</p>
    )
  return (
    <aside className="nxm-panel" aria-label={`${s.c.name}: details`}>
      <div className="nxm-panel-head">
        <p className="nxm-eyebrow">{TIERS[s.tier].name}</p>
        <button ref={close} type="button" className="nxm-x" onClick={onClose} aria-label="Close details">
          <X />
        </button>
      </div>
      <h2 className="nxm-title">{s.c.name}</h2>
      {s.c.description && <p className="nxm-desc">{s.c.description}</p>}
      <div className="nxm-progress">
        <span>
          <strong>{s.learned}</strong> of {s.total} topics learned
        </span>
        <span>{pct}%</span>
      </div>
      <span className="nxm-bar is-big" aria-hidden="true">
        <span style={{ width: `${pct}%` }} />
      </span>
      <Button className="nxm-open" onClick={() => onOpen(s.c.id)}>
        Open {s.c.short || 'subject'} <ArrowRight />
      </Button>

      <h3 className="nxm-h">Needs first</h3>
      {list(s.needs, 'in')}
      <h3 className="nxm-h">Leads to</h3>
      {list(s.leads, 'out')}

      <h3 className="nxm-h">Chapters</h3>
      <ol className="nxm-chapters">
        {zones.map((z, i) => {
          const ns = s.c.nodes.filter((n) => n.z === z)
          const done = ns.filter((n) => n.s === 2).length
          return (
            <li key={z}>
              <details open={i === 0}>
                <summary>
                  <span className="nxm-ch-n">{i + 1}</span>
                  <span className="nxm-ch-name">{s.c.zones.find((x) => x.level === z)?.name || `Part ${z}`}</span>
                  <span className="nxm-ch-count">
                    {done}/{ns.length}
                  </span>
                </summary>
                <ul>
                  {ns.map((n) => {
                    const key = `${s.c.id}:${n.id}`
                    return (
                      <li key={n.id}>
                        <button type="button" onClick={() => onTopic(key)} data-state={n.s === 2 ? 'ok' : due.has(key) ? 'due' : undefined}>
                          <i aria-hidden="true" />
                          {n.n}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </details>
            </li>
          )
        })}
      </ol>
    </aside>
  )
}
