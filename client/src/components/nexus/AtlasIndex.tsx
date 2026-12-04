import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, GitBranch } from 'lucide-react'
import { SearchInput } from '@/components/ui'
import { cn } from '@/lib/utils'
import type { WebCluster, WebStream } from './types'
import { keyOf, tally, type StarKey } from './atlas-data'
import './atlas.css'

const EASE = [0.16, 1, 0.3, 1] as const

/** Preserved for SkyMap.tsx compatibility. */
export function ConstellationGlyph({
  c,
  deps,
  size = 76,
  x,
  y,
  draw = size,
}: {
  c: WebCluster
  deps: Map<StarKey, number>
  size?: number
  x?: number
  y?: number
  draw?: number
}) {
  const mid = size / 2
  const zones = [...new Set(c.nodes.map((n) => n.z))].sort((a, b) => a - b)
  const zi = new Map(zones.map((z, i) => [z, i]))
  const rOf = (z: number) => (zones.length < 2 ? 22 : 9 + ((zi.get(z) ?? 0) / (zones.length - 1)) * (mid - 7 - 9))
  const maxDep = Math.max(1, ...c.nodes.map((n) => deps.get(keyOf(c, n)) ?? 0))
  const byZone = new Map<number, typeof c.nodes>()
  for (const n of c.nodes) byZone.set(n.z, [...(byZone.get(n.z) ?? []), n])
  const stars: { x: number; y: number; r: number; cls: string; k: string }[] = []
  for (const [z, list] of byZone) {
    const r = rOf(z)
    list.forEach((n, i) => {
      const a = -Math.PI / 2 + (i / list.length) * Math.PI * 2 + z * 0.61
      const d = deps.get(keyOf(c, n)) ?? 0
      const rad = 1.05 + 1.15 * (Math.log2(1 + d) / Math.log2(1 + maxDep))
      stars.push({ x: mid + Math.cos(a) * r, y: mid + Math.sin(a) * r, r: rad, cls: n.s === 2 ? 'ax-glyph-done' : n.s === 1 ? 'ax-glyph-open' : 'ax-glyph-locked', k: n.id })
    })
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} x={x} y={y} width={x != null ? draw : undefined} height={x != null ? draw : undefined} aria-hidden="true">
      {zones.map((z) => (
        <circle key={z} cx={mid} cy={mid} r={rOf(z)} className="ax-glyph-ring" />
      ))}
      {stars.map((s) => (
        <circle key={s.k} cx={s.x.toFixed(2)} cy={s.y.toFixed(2)} r={s.r.toFixed(2)} className={s.cls} />
      ))}
      <circle cx={mid} cy={mid} r={2.4} className="ax-glyph-core" />
    </svg>
  )
}

type StatusFilter = 'all' | 'active' | 'done' | 'idle'

/** Structured Domain -> Subject -> Topic Preview Curriculum Roadmap Grid. */
export function AtlasIndex({
  clusters,
  streams,
  onOpen,
  onShow,
}: {
  clusters: WebCluster[]
  streams: WebStream[]
  deps?: Map<StarKey, number>
  onOpen: (id: string) => void
  onShow: (id: string) => void
}) {
  const [q, setQ] = useState('')
  const [domain, setDomain] = useState<string>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const still = useReducedMotion()

  const sortedStreams = useMemo(() => [...streams].sort((a, b) => a.order - b.order), [streams])

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const list = clusters.filter((c) => {
      if (domain !== 'all' && c.stream !== domain) return false
      const t = tally(c)
      if (status === 'done' && t.pct < 100) return false
      if (status === 'active' && (t.pct === 0 || t.pct >= 100)) return false
      if (status === 'idle' && t.pct > 0) return false
      if (!needle) return true
      return (
        c.name.toLowerCase().includes(needle) ||
        c.short.toLowerCase().includes(needle) ||
        c.nodes.some((n) => n.n.toLowerCase().includes(needle))
      )
    })
    return sortedStreams
      .map((st) => ({
        st,
        list: list.filter((c) => c.stream === st.id).sort((a, b) => a.order - b.order),
      }))
      .filter((g) => g.list.length > 0)
  }, [clusters, sortedStreams, q, domain, status])

  return (
    <div>
      <div className="nx-toolbar">
        <div className="nx-toolbar-top">
          <div className="w-full max-w-sm">
            <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search subjects or topics..." aria-label="Search subjects or topics" />
          </div>
          <div className="nx-domain-pills" role="group" aria-label="Filter by status">
            {(
              [
                ['all', 'All'],
                ['active', 'In Progress'],
                ['done', 'Completed'],
                ['idle', 'Not Started'],
              ] as const
            ).map(([id, label]) => (
              <button key={id} type="button" className={cn('nx-pill', status === id && 'is-on')} onClick={() => setStatus(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="nx-domain-pills" role="group" aria-label="Filter by domain">
          <button type="button" className={cn('nx-pill', domain === 'all' && 'is-on')} onClick={() => setDomain('all')}>
            All Domains <span className="nx-pill-n">{clusters.length}</span>
          </button>
          {sortedStreams.map((st) => {
            const count = clusters.filter((c) => c.stream === st.id).length
            if (!count) return null
            return (
              <button key={st.id} type="button" className={cn('nx-pill', domain === st.id && 'is-on')} onClick={() => setDomain(st.id)}>
                <span className="nx-pill-dot" style={{ background: st.hue }} aria-hidden="true" />
                {st.name}
                <span className="nx-pill-n">{count}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="nx-domains">
        {groups.map(({ st, list }) => {
          const mastered = list.reduce((a, c) => a + tally(c).mastered, 0)
          const total = list.reduce((a, c) => a + tally(c).total, 0)
          const domainPct = total ? Math.round((mastered / total) * 100) : 0
          return (
            <section key={st.id} aria-labelledby={`nx-dom-${st.id}`}>
              <header className="nx-domain-head">
                <div className="nx-domain-title-wrap">
                  <span className="nx-pill-dot" style={{ background: st.hue }} aria-hidden="true" />
                  <h2 id={`nx-dom-${st.id}`} className="nx-domain-title">
                    {st.name}
                  </h2>
                </div>
                <div className="nx-domain-meta">
                  <span>
                    {mastered}/{total} topics · {domainPct}%
                  </span>
                  <div className="nx-domain-bar" aria-hidden="true">
                    <span style={{ width: `${domainPct}%`, background: st.hue }} />
                  </div>
                </div>
              </header>

              <div className="nx-card-grid">
                {list.map((c, i) => {
                  const t = tally(c)
                  const isDone = t.total > 0 && t.mastered === t.total
                  const isActive = !isDone && (t.mastered > 0 || t.open > 0)
                  const previewTopics = [
                    ...c.nodes.filter((n) => n.s === 1),
                    ...c.nodes.filter((n) => n.s === 0),
                    ...c.nodes.filter((n) => n.s === 2),
                  ].slice(0, 3)

                  return (
                    <motion.article
                      key={c.id}
                      initial={still ? false : { opacity: 0, y: 6 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.28, ease: EASE, delay: Math.min(i * 0.025, 0.2) }}
                      className="nx-subj-card"
                    >
                      <div>
                        <div className="nx-subj-top">
                          <span className="nx-subj-code">
                            <span className="nx-pill-dot" style={{ background: st.hue }} aria-hidden="true" />
                            {c.short}
                          </span>
                          <span className={cn('nx-subj-status', isDone ? 'is-done' : isActive ? 'is-active' : 'is-idle')}>
                            {isDone ? 'Mastered' : `${t.pct}%`}
                          </span>
                        </div>
                        <h3 className="nx-subj-name">{c.name}</h3>
                        <p className="nx-subj-stats">
                          {t.mastered} / {t.total} topics mastered{t.open ? ` · ${t.open} ready` : ''}
                        </p>
                        <div className="nx-progress" aria-hidden="true">
                          <span className={cn(isDone && 'is-done')} style={{ width: `${t.pct}%` }} />
                        </div>
                        {previewTopics.length > 0 && (
                          <div className="nx-topic-chips">
                            {previewTopics.map((n) => (
                              <span key={n.id} className={cn('nx-topic-chip', n.s === 1 && 'is-open')}>
                                {n.n}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="nx-subj-foot">
                        <button type="button" className="nx-subj-open" onClick={() => onOpen(c.id)}>
                          {t.mastered > 0 ? 'Continue' : 'Open curriculum'}
                          <ArrowRight className="size-3.5" />
                        </button>
                        <button type="button" className="nx-subj-tree" onClick={() => onShow(c.id)} title="Inspect in interactive skill tree">
                          <GitBranch className="size-3.5" />
                          Tree
                        </button>
                      </div>
                    </motion.article>
                  )
                })}
              </div>
            </section>
          )
        })}
        {!groups.length && (
          <div className="nx-stat-card py-10 text-center">
            <p className="m-0 font-display text-base font-semibold text-text-primary">No matching subjects</p>
            <p className="nx-stat-sub mt-1">Try clearing your search or switching domain filters.</p>
          </div>
        )}
      </div>
    </div>
  )
}
