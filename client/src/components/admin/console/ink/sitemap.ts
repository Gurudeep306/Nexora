/*
  Admin → Site map under Nexora Ink (docs/redesign/06 §F10): the tree's
  rows, search and "changed" filter, the readable paths, and why an option
  is shut. No '@/' imports (tests/redesign-admin-sitemap.test.js).
*/

export type Mode = 'visible' | 'staff' | 'soon' | 'hidden'
export interface FileInfo {
  path: string
  kind: 'file' | 'folder'
  exists: boolean
  files?: number
  url: string
}
export interface Part {
  id: string
  label: string
  parent: string | null
  core: boolean
  adminSection: boolean
  pages: string | null
  api: string | null
  mode: Mode
  effective: Mode
  files: FileInfo[]
}

export const MODES: { value: Mode; label: string; hint: string }[] = [
  { value: 'visible', label: 'Everyone', hint: 'Open to everyone.' },
  { value: 'soon', label: 'Coming soon', hint: 'Staff can use it; everyone else sees “coming soon”.' },
  { value: 'staff', label: 'Staff', hint: 'Staff only. Everyone else gets “page not found”.' },
  { value: 'hidden', label: 'Hidden', hint: 'Switched off. Only the owner can still open it, to check it.' },
]
/** Admin's own sections: the team (by their permissions and Staff access) or the owner alone. */
export const ADMIN_MODES: { value: Mode; label: string; hint: string }[] = [
  { value: 'visible', label: 'Team', hint: 'Staff with the permission (see Staff access).' },
  { value: 'hidden', label: 'Owner only', hint: 'Only the owner.' },
]
export const WORD: Record<Mode, string> = { visible: 'Everyone', staff: 'Staff', soon: 'Coming soon', hidden: 'Hidden' }

/** The areas the top-level parts are grouped into, in this order. */
export const AREAS: { title: string; ids: string[] }[] = [
  { title: 'Learning', ids: ['learn', 'nexus', 'gate'] },
  { title: 'Practice and contests', ids: ['practice', 'contests'] },
  { title: 'Community', ids: ['social', 'profiles'] },
  { title: 'Your space', ids: ['hub', 'analytics', 'achievements', 'bookmarks', 'ai_tutor', 'settings', 'auth'] },
  { title: 'Admin', ids: ['admin'] },
]

/** How open a mode is: a part inside another can't be more open than it. */
const OPEN: Record<Mode, number> = { visible: 3, soon: 2, staff: 1, hidden: 0 }

/** Why an option can't be chosen, or null: "Courses is Staff, so this can't be Everyone." */
export function shutReason(m: Mode, parent: Pick<Part, 'label' | 'effective'> | null): string | null {
  if (!parent || OPEN[m] <= OPEN[parent.effective]) return null
  return `${parent.label} is ${WORD[parent.effective]}, so this can't be ${WORD[m]}.`
}

/** The words for where a part is: its own choice, or what its parent makes it. */
export function stateText(p: Pick<Part, 'core' | 'adminSection' | 'mode' | 'effective'>, parent: Pick<Part, 'label' | 'effective'> | null): string {
  if (p.core) return 'Always on'
  if (p.adminSection) return p.effective === 'hidden' ? 'Owner only' : 'Team'
  if (parent && p.effective !== p.mode) return `${WORD[p.effective]}, because ${parent.label} is`
  return WORD[p.effective]
}

/** "^/(learn/dsa|solve/learn)(/|$)" → "/learn/dsa, /solve/learn" (readable, not exact). */
export function readablePaths(re: string | null): string | null {
  if (!re) return null
  if (re.startsWith('^/admin/?(')) return '/admin'
  const admin = /^\^\/admin\/([a-z-]+)/.exec(re)
  if (admin) return `/admin/${admin[1]}`
  if (re.includes('section=')) return `/admin · ${/section=([a-z-]+)/.exec(re)?.[1] ?? ''}`
  if (re.includes('tab=')) return `/social · ${/tab=([a-z-]+)/.exec(re)?.[1] ?? ''} tab`
  const body = re.replace(/^\^/, '').split('(/|$)').join('').replace(/\(\?![^)]*\)/g, '').replace(/\\/g, '')
  const g = /\(([^()]+)\)/.exec(body)
  if (!g) return body
  return g[1]
    .split('|')
    .map((x) => body.slice(0, g.index) + x + body.slice(g.index + g[0].length))
    .join(', ')
}

/**
 * The parts to show: those matching the search (by name or id) or, with
 * "changed", those not open to everyone — with every part they sit in, so
 * the tree still reads from the top. null means "all".
 */
export function keepSet(parts: Part[], o: { q: string; changed: boolean }): Set<string> | null {
  const needle = o.q.trim().toLowerCase()
  if (!needle && !o.changed) return null
  const byId = new Map(parts.map((p) => [p.id, p]))
  const keep = new Set<string>()
  for (const p of parts) {
    const hit = (!needle || p.label.toLowerCase().includes(needle) || p.id.toLowerCase().includes(needle)) && (!o.changed || p.mode !== 'visible')
    if (!hit) continue
    let cur: Part | undefined = p
    while (cur && !keep.has(cur.id)) {
      keep.add(cur.id)
      cur = cur.parent ? byId.get(cur.parent) : undefined
    }
  }
  return keep
}

export interface TreeRow {
  part: Part
  level: number
  /** Index in the visible rows (for the treegrid's arrow keys). */
  index: number
  hasKids: boolean
  expanded: boolean
  area: string
  /** The first row of its area (draws the area's heading). */
  areaStart: boolean
}

/** The visible rows in order: areas, then each part and, when open, its parts. */
export function visibleRows(parts: Part[], o: { folded: Set<string>; keep: Set<string> | null }): TreeRow[] {
  const byId = new Map(parts.map((p) => [p.id, p]))
  const kids = new Map<string, Part[]>()
  for (const p of parts) if (p.parent) kids.set(p.parent, [...(kids.get(p.parent) ?? []), p])
  const show = (p: Part) => !o.keep || o.keep.has(p.id)
  const out: TreeRow[] = []
  const walk = (p: Part, level: number, area: string, first: boolean) => {
    const k = (kids.get(p.id) ?? []).filter(show)
    // A search or filter opens everything it shows.
    const expanded = !!o.keep || !o.folded.has(p.id)
    out.push({ part: p, level, index: out.length, hasKids: (kids.get(p.id) ?? []).length > 0, expanded, area, areaStart: first })
    if (expanded) for (const c of k) walk(c, level + 1, area, false)
  }
  for (const a of AREAS) {
    let first = true
    for (const id of a.ids) {
      const p = byId.get(id)
      if (!p || !show(p)) continue
      walk(p, 1, a.title, first)
      first = false
    }
  }
  return out
}
