/*
  The Lessons tab of a subject whose lessons are still being written (the old D3 Skills tab; one ladder,
  owner 2026-12-18): a table of the subject's topic pages with honest
  levels in words (Khan's Attempted · Familiar · Proficient · Mastered) and a
  four-segment ink meter. GATE syllabus · Complete course is a segmented
  control (?scope=gate); sort by order or by level. No rings, dials or zone
  colours. A row opens the skill page (§F).
*/
import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Segmented } from '@/components/sc/segmented'
import { LevelMeter } from '@/components/learn-kit'
import { subjectHref } from '@/components/nexus/course'
import type { NexusNode, NexusZone } from '@/components/nexus/types'
import { gateLine, levelOf } from './subjectData'

type Scope = 'gate' | 'all'
type Sort = 'order' | 'level'

export function SkillsTab({
  subjRef,
  nodes,
  zones,
  gate,
}: {
  subject: string
  subjRef: { id: string; engine: 'dsa' | null }
  nodes: NexusNode[]
  zones: NexusZone[]
  gate: Set<string> | null
}) {
  const location = useLocation()
  const navigate = useNavigate()
  const scope: Scope = gate && new URLSearchParams(location.search).get('scope') === 'gate' ? 'gate' : 'all'
  const [sort, setSort] = useState<Sort>('order')
  const setScope = (v: Scope) => {
    const q = new URLSearchParams(location.search)
    if (v === 'gate') q.set('scope', 'gate')
    else q.delete('scope')
    navigate({ search: q.toString() ? `?${q}` : '' }, { replace: true })
  }

  const rows = useMemo(() => {
    const zoneName = new Map(zones.map((z) => [z.level, z.name]))
    const list = (scope === 'gate' && gate ? nodes.filter((n) => gate.has(n.id)) : nodes).map((n, i) => ({ n, i, level: levelOf(n), zone: zoneName.get(n.zone) ?? '' }))
    if (sort === 'level') list.sort((a, b) => b.level.filled - a.level.filled || b.n.progress - a.n.progress || a.i - b.i)
    return list
  }, [nodes, zones, gate, scope, sort])

  // The chapters in order, each with its lessons (the zone is the chapter).
  const groups = useMemo(() => {
    const out: { name: string; rows: typeof rows }[] = []
    for (const r of rows) {
      const last = out[out.length - 1]
      if (last && last.name === r.zone) last.rows.push(r)
      else out.push({ name: r.zone || 'Lessons', rows: [r] })
    }
    return out
  }, [rows])

  return (
    <div className="sj-skills">
      <div className="sj-toolbar">
        {gate && <Segmented<Scope> label="Which course" value={scope} onValueChange={setScope} options={[{ value: 'gate', label: 'GATE syllabus' }, { value: 'all', label: 'Complete course' }]} />}
        <Segmented<Sort> label="Sort lessons" size="sm" value={sort} onValueChange={setSort} options={[{ value: 'order', label: 'In order' }, { value: 'level', label: 'By level' }]} />
      </div>
      {gate && <p className="sj-note t-num">{gateLine(gate.size, nodes.length)}</p>}
      {/* Chapters as cards, the way a written subject's lessons are shown (one ladder, owner 2026-12-18):
          each chapter folds, its lessons are numbered rows with their level in words. Sorted by level,
          they are one card in that order. */}
      <div className="sj-chs">
        {(sort === 'level' ? [{ name: 'By level', rows }] : groups).map((g, gi) => {
          const done = g.rows.filter((r) => r.level.filled >= 4).length
          return (
            <details key={g.name} className="sj-ch" open={sort === 'level' || gi === 0 || g.rows.some((r) => r.level.filled > 0 && r.level.filled < 4)}>
              <summary className="sj-ch-head">
                {sort !== 'level' && <span className="sj-ch-n t-num">{gi + 1}</span>}
                <span className="sj-ch-text">
                  <span className="sj-ch-title">{g.name}</span>
                  <span className="sj-ch-sub">
                    {g.rows.length} {g.rows.length === 1 ? 'lesson' : 'lessons'}
                  </span>
                </span>
                <span className="sj-ch-count t-num">
                  {done} / {g.rows.length}
                </span>
              </summary>
              <ol className="sj-ch-rows">
                {g.rows.map(({ n, level }, ri) => (
                  <li key={n.id} className="sj-ch-row" data-level={level.filled}>
                    <Link to={`${subjectHref(subjRef, n.id)}?card=1`} className="sj-ch-link">
                      <span className="sj-ch-idx t-num">{sort === 'level' ? ri + 1 : `${gi + 1}.${ri + 1}`}</span>
                      <span className="sj-ch-name">{n.name}</span>
                      <span className="sj-level">
                        <LevelMeter filled={level.filled} />
                        <span>{level.word}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </details>
          )
        })}
      </div>
    </div>
  )
}
