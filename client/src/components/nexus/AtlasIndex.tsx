import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ChevronDown, GitBranch } from 'lucide-react'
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
        <div className="nx-toolbar-search">
          <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Search subjects or topics" aria-label="Search subjects or topics" />
        </div>
        <div className="nx-seg" role="group" aria-label="Filter by status">
          {(
            [
              ['all', 'All'],
              ['active', 'In progress'],
              ['done', 'Mastered'],
              ['idle', 'Not started'],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" className="nx-seg-item" aria-pressed={status === id} onClick={() => setStatus(id)}>
              {label}
            </button>
          ))}
        </div>
        <label className="nx-select">
          <span className="sr-only">Domain</span>
          <select value={domain} onChange={(e) => setDomain(e.target.value)}>
            <option value="all">All domains ({clusters.length})</option>
            {sortedStreams.map((st) => {
              const count = clusters.filter((c) => c.stream === st.id).length
              return count ? (
                <option key={st.id} value={st.id}>
                  {st.name} ({count})
                </option>
              ) : null
            })}
          </select>
          <ChevronDown className="nx-select-icon" aria-hidden="true" />
        </label>
      </div>

      <div className="nx-domains">
        {groups.map(({ st, list }) => {
          const mastered = list.reduce((a, c) => a + tally(c).mastered, 0)
          const total = list.reduce((a, c) => a + tally(c).total, 0)
          const domainPct = total ? Math.round((mastered / total) * 100) : 0
          return (
            <section key={st.id} aria-labelledby={`nx-dom-${st.id}`}>
              <header className="nx-domain-head">
                <h2 id={`nx-dom-${st.id}`} className="nx-domain-title">
                  {st.name}
                </h2>
                <div className="nx-domain-meta">
                  <span>
                    {mastered} of {total} topics · {domainPct}%
                  </span>
                  <div className="nx-domain-bar" aria-hidden="true">
                    <span style={{ width: `${domainPct}%` }} />
                  </div>
                </div>
              </header>

              <div className="nx-card-grid">
                {list.map((c, i) => {
                  const t = tally(c)
                  const isDone = t.total > 0 && t.mastered === t.total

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
                        <h3 className="nx-subj-name">{c.name}</h3>
                        <p className="nx-subj-stats">
                          {isDone ? 'Mastered' : `${t.mastered} of ${t.total} topics · ${t.pct}%`}
                          {!isDone && t.open ? ` · ${t.open} ready` : ''}
                        </p>
                        <div className="nx-progress" role="progressbar" aria-label={`${c.name} mastery`} aria-valuenow={t.pct} aria-valuemin={0} aria-valuemax={100}>
                          <span className={cn(isDone && 'is-done')} style={{ width: `${t.pct}%` }} />
                        </div>
                      </div>

                      <div className="nx-subj-foot">
                        <button type="button" className="nx-subj-open" onClick={() => onOpen(c.id)}>
                          {t.mastered > 0 ? 'Continue' : 'Open'}
                          <ArrowRight className="size-3.5" />
                        </button>
                        <button type="button" className="nx-subj-tree" onClick={() => onShow(c.id)} aria-label={`Show ${c.name} in the tree`}>
                          <GitBranch className="size-3.5" aria-hidden="true" />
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
            <p className="mt-1 text-[13px] text-text-secondary">Try clearing your search or switching domain filters.</p>
          </div>
        )}
      </div>
    </div>
  )
}
