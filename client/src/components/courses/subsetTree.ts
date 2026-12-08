/*
  A part of the Courses map on its own (owner's ask, 2026-12: GATE shows the
  map zoomed in to its own syllabus). Keeps the chosen subjects and only the
  reviewed prerequisite links between them, and lays them out again, left to
  right with foundations first (dagre, MIT, as the full map's build does), so
  the part reads as a whole map rather than islands left in an empty plane.
  Boxes, chapter webs and progress are the full map's own.
*/
import dagre from '@dagrejs/dagre'
import type { CourseTree } from './tree'

export function subsetTree(tree: CourseTree, ids: string[]): CourseTree {
  const keep = new Set(ids)
  const subjects = tree.subjects.filter((s) => keep.has(s.id))
  const links = tree.links.filter(([a, b]) => keep.has(a) && keep.has(b))
  const { w, h } = tree.box.subject
  const g = new dagre.graphlib.Graph()
  g.setGraph({ rankdir: 'LR', nodesep: 34, ranksep: 92, marginx: 40, marginy: 40 })
  g.setDefaultEdgeLabel(() => ({}))
  // In the paper's own order, so subjects with no link keep the syllabus order.
  for (const id of ids) if (subjects.some((s) => s.id === id)) g.setNode(id, { width: w, height: h })
  for (const [a, b] of links) g.setEdge(a, b)
  dagre.layout(g)
  let maxX = 0
  let maxY = 0
  const placed = subjects.map((s) => {
    const p = g.node(s.id)
    maxX = Math.max(maxX, p.x + w / 2)
    maxY = Math.max(maxY, p.y + h / 2)
    return { ...s, at: [p.x, p.y] as [number, number] }
  })
  return { ...tree, subjects: placed, links, clusters: [], size: { w: maxX + 40, h: maxY + 40 } }
}
