import { useMemo, useState } from 'react'
import { RankGlyph, SearchInput } from '@/components/ui'
import type { WebCluster, WebStream } from './types'
import type { StarKey } from './atlas-data'
import './atlas.css'
import './map/nexus-map.css'
import { TIERS, buildMap, type Subject } from './map/model'

/*
 * The Nexus page's companion pieces:
 *  - AtlasIndex: every subject as one line of a catalogue, field by field.
 *  - AtlasLedger: the web rank as one ruled line.
 */

const SORTS = [
  { id: 'path', label: 'Path order' },
  { id: 'progress', label: 'Progress' },
  { id: 'az', label: 'A–Z' },
] as const
type Sort = (typeof SORTS)[number]['id']

/**
 * The Index: every subject as one line of a catalogue, field by field —
 * its stage on the map, what it needs first, its chapters and your progress.
 * Open a subject from its name, or see it on the map.
 */
export function AtlasIndex({ clusters, streams, onOpen, onShow }: { clusters: WebCluster[]; streams: WebStream[]; deps?: Map<StarKey, number>; onOpen: (id: string) => void; onShow: (id: string) => void }) {
  const [q, setQ] = useState('')
  const [field, setField] = useState<string>('all')
  const [sort, setSort] = useState<Sort>('path')
  const { fields, byId } = useMemo(() => buildMap(clusters, streams, new Set()), [clusters, streams])
  const needle = q.trim().toLowerCase()
  const shown = fields
    .filter((f) => field === 'all' || f.id === field)
    .map((f) => {
      const list = f.subjects.filter((s) => !needle || s.c.name.toLowerCase().includes(needle) || s.c.short.toLowerCase().includes(needle) || (s.c.description ?? '').toLowerCase().includes(needle))
      const pct = (s: Subject) => (s.total ? s.learned / s.total : 0)
      list.sort(sort === 'az' ? (a, b) => a.c.name.localeCompare(b.c.name) : sort === 'progress' ? (a, b) => pct(b) - pct(a) || a.level - b.level : (a, b) => a.level - b.level || a.c.order - b.c.order)
      return { f, list }
    })
    .filter((g) => g.list.length)
  const count = shown.reduce((n, g) => n + g.list.length, 0)
  return (
    <div className="nxi">
      <div className="nxi-tools">
        <SearchInput value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder="Find a subject" aria-label="Find a subject" containerClassName="nxi-search" />
        <div className="nxi-sort" role="radiogroup" aria-label="Sort subjects">
          {SORTS.map((o) => (
            <button key={o.id} type="button" role="radio" aria-checked={sort === o.id} onClick={() => setSort(o.id)}>
              {o.label}
            </button>
          ))}
        </div>
      </div>
      <div className="nxi-fields" role="radiogroup" aria-label="Field">
        {[{ id: 'all', name: 'All fields', hue: '' }, ...fields].map((f) => (
          <button key={f.id} type="button" role="radio" aria-checked={field === f.id} onClick={() => setField(f.id)}>
            {f.hue && <i style={{ background: f.hue }} aria-hidden="true" />}
            {f.name}
          </button>
        ))}
      </div>
      <p className="nxi-count">
        {count} {count === 1 ? 'subject' : 'subjects'}
      </p>

      {shown.map(({ f, list }) => (
        <section key={f.id} className="nxi-group" aria-labelledby={`nxi-${f.id}`}>
          <header className="nxi-group-head">
            <i style={{ background: f.hue }} aria-hidden="true" />
            <h2 id={`nxi-${f.id}`}>{f.name}</h2>
            <span>
              {f.learned} of {f.total} topics · {f.total ? Math.round((f.learned / f.total) * 100) : 0}%
            </span>
          </header>
          <div className="nxi-cols" aria-hidden="true">
            <span>Subject</span>
            <span>Stage</span>
            <span>Chapters</span>
            <span>Progress</span>
            <span />
          </div>
          <ol className="nxi-list">
            {list.map((s, i) => {
              const pct = s.total ? Math.round((s.learned / s.total) * 100) : 0
              const chapters = new Set(s.c.nodes.map((n) => n.z)).size
              const needs = s.needs.map((id) => byId.get(id)?.c.name).filter(Boolean) as string[]
              return (
                <li key={s.c.id} className="nxi-row">
                  <span className="nxi-n">{String(i + 1).padStart(2, '0')}</span>
                  <div className="nxi-main">
                    <button type="button" className="nxi-name" onClick={() => onOpen(s.c.id)}>
                      {s.c.name}
                    </button>
                    {s.c.description && <p className="nxi-desc">{s.c.description}</p>}
                    <p className="nxi-needs">{needs.length ? <>Needs {needs.slice(0, 3).join(', ')}{needs.length > 3 ? ` and ${needs.length - 3} more` : ''}</> : 'No prerequisites — start here'}</p>
                  </div>
                  <span className="nxi-stage">
                    <b>{String(s.tier + 1).padStart(2, '0')}</b> {TIERS[s.tier].name}
                  </span>
                  <span className="nxi-ch">{chapters}</span>
                  <span className="nxi-prog">
                    <span>
                      {s.learned}/{s.total}
                      <em>{pct}%</em>
                    </span>
                    <span className="nxm-bar" aria-hidden="true">
                      <span style={{ width: `${pct}%` }} />
                    </span>
                  </span>
                  <button type="button" className="nxi-map" onClick={() => onShow(s.c.id)} aria-label={`Show ${s.c.name} on the map`}>
                    Map
                  </button>
                </li>
              )
            })}
          </ol>
        </section>
      ))}
      {!shown.length && <p className="nxi-empty">No subject by that name.</p>}
    </div>
  )
}

/** The web rank as one ruled line: level and progress, and three figures. */
export function AtlasLedger({
  level,
  name,
  xpInLevel,
  xpForNext,
  toNext,
  mastered,
  total,
  week,
  streak,
}: {
  level: number
  name: string
  xpInLevel: number
  xpForNext: number
  toNext: string | null
  mastered: number
  total: number
  week?: { concepts: number; xp: number } | null
  streak?: number
}) {
  const pct = xpForNext ? Math.min(100, Math.round((xpInLevel / xpForNext) * 100)) : 100
  return (
    <section className="ax-ledger" aria-label="Your rank">
      <div className="ax-ledger-main">
        <RankGlyph level={level} size={58} animated={false} className="ax-ledger-glyph" />
        <div className="min-w-0 flex-1">
        <p className="ax-tonight-kicker m-0">Web rank</p>
        <p className="ax-ledger-rank m-0 mt-1">
          Level {level} · {name}
        </p>
        <div className="ax-bar" role="progressbar" aria-label="Progress to the next level" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className="ax-ledger-sub m-0">
          {xpInLevel} of {xpForNext} XP{toNext ? ` · ${toNext}` : ''}
        </p>
        </div>
      </div>
      <dl className="ax-fig m-0">
        <dt>Topics learned</dt>
        <dd>
          {mastered}
          <span className="text-[0.55em] text-text-muted"> / {total}</span>
        </dd>
      </dl>
      <dl className="ax-fig m-0">
        <dt>This week</dt>
        <dd>{week ? week.concepts : 0}</dd>
      </dl>
      <dl className="ax-fig m-0">
        <dt>Day streak</dt>
        <dd>{streak ?? '—'}</dd>
      </dl>
    </section>
  )
}
