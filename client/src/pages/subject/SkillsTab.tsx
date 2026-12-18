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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/sc/table'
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

  const nextOf = (n: NexusNode) => nodes.find((x) => x.requires.includes(n.id))

  return (
    <div className="sj-skills">
      <div className="sj-toolbar">
        {gate && <Segmented<Scope> label="Which course" value={scope} onValueChange={setScope} options={[{ value: 'gate', label: 'GATE syllabus' }, { value: 'all', label: 'Complete course' }]} />}
        <Segmented<Sort> label="Sort lessons" size="sm" value={sort} onValueChange={setSort} options={[{ value: 'order', label: 'In order' }, { value: 'level', label: 'By level' }]} />
      </div>
      {gate && <p className="sj-note t-num">{gateLine(gate.size, nodes.length)}</p>}
      <Table className="sj-table">
        <TableHeader>
          <TableRow>
            <TableHead>Lesson</TableHead>
            <TableHead>Level</TableHead>
            <TableHead className="sj-hide-phone">Chapter</TableHead>
            <TableHead className="sj-hide-phone">Next</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(({ n, level, zone }) => {
            const next = nextOf(n)
            return (
              <TableRow key={n.id}>
                <TableCell className="sj-skill">
                  <Link to={`${subjectHref(subjRef, n.id)}?card=1`} className="sj-skill-link">
                    {n.name}
                  </Link>
                </TableCell>
                <TableCell>
                  <span className="sj-level">
                    <LevelMeter filled={level.filled} />
                    <span>{level.word}</span>
                  </span>
                </TableCell>
                <TableCell className="sj-hide-phone sj-muted">{zone}</TableCell>
                <TableCell className="sj-hide-phone sj-muted">{next ? next.name : '—'}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
