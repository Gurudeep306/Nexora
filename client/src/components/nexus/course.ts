import type { WebCluster } from './types'

/*
 * Every subject has ONE page, its course tree, linked from the Nexus, from
 * /learn and (GATE subjects) from /gate:
 *   every subject   /courses/<id>         a skill: /courses/<id>/skill/<node>
 *   (DSA too: /courses/dsa, /courses/dsa/skill/<node>)
 * A node's address opens straight into its bloomed lesson. The older
 * addresses (/gate/subjects/<id>, #<node>, /nexus?subject=) redirect here.
 */
export function subjectHref(subject: Pick<WebCluster, 'id' | 'engine'>, nodeId?: string | null): string {
  const base = subject.engine === 'dsa' ? '/courses/dsa' : `/courses/${encodeURIComponent(subject.id)}`
  return nodeId ? `${base}/skill/${encodeURIComponent(nodeId)}` : base
}

/** Where a skill's lesson lives: its bloomed lesson on the subject page. */
export const courseHref = subjectHref

/** The address of a lesson that a concept names: of the course itself, or "sql/having", a lesson of another one that it shows. */
export function namedLesson(course: string, l: string): string {
  return l.includes('/') ? `/courses/${l}?in=${course}` : `/courses/${course}/${l}`
}

/** A GATE subject's own place for a concept, when it has one (else null). */
export function gateTarget(subject: Pick<WebCluster, 'gate'>, node?: { ls?: string[] } | null): { kind: 'notes'; href: string } | { kind: 'pyq'; subject: string } | null {
  const g = subject.gate
  if (!g) return null
  if (g.notes) return { kind: 'notes', href: node?.ls?.length ? namedLesson(g.notes, node.ls[0]) : `/courses/${g.notes}` }
  if (g.pyq) return { kind: 'pyq', subject: g.pyq }
  return null
}
