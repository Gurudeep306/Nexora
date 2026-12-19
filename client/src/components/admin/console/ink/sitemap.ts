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
  /** One plain line: what the part is now and what its old addresses do. */
  note?: string | null
  /** A real address that opens the part. */
  href?: string | null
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
  { title: 'Learning', ids: ['learn', 'engineering', 'nexus', 'gate'] },
  { title: 'Practice and contests', ids: ['practice', 'contests'] },
  { title: 'Community', ids: ['social', 'live', 'explain', 'profiles'] },
  { title: 'Your space', ids: ['hub', 'explore', 'inbox', 'analytics', 'achievements', 'bookmarks', 'ai_tutor', 'voice', 'settings'] },
  { title: 'Outside the app', ids: ['landing', 'download', 'auth'] },
  { title: 'Admin', ids: ['admin', 'staff_pages'] },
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

/** Drop every `(?!…)` look-ahead, nested groups and all. */
function dropLookaheads(re: string): string {
  let out = ''
  for (let i = 0; i < re.length; i++) {
    if (re.startsWith('(?!', i)) {
      let depth = 0
      for (; i < re.length; i++) {
        if (re[i] === '\\') i++
        else if (re[i] === '(') depth++
        else if (re[i] === ')' && --depth === 0) break
      }
      continue
    }
    out += re[i]
  }
  return out
}

/** Every spelling of a pattern with groups of plain alternatives: "/(a|b)/c" → ["/a/c", "/b/c"]. */
function expand(body: string): string[] {
  const open = body.indexOf('(')
  if (open < 0) return [body]
  let depth = 0
  let close = -1
  const alts: string[] = []
  let start = open + 1
  for (let i = open; i < body.length; i++) {
    if (body[i] === '(') depth++
    else if (body[i] === ')' && --depth === 0) {
      close = i
      break
    } else if (body[i] === '|' && depth === 1) {
      alts.push(body.slice(start, i))
      start = i + 1
    }
  }
  if (close < 0) return [body]
  alts.push(body.slice(start, close))
  const head = body.slice(0, open)
  const tail = body.slice(close + 1)
  return alts.flatMap((a) => expand(head + a + tail))
}

/** "^/(learn/dsa|solve/learn)(/|$)" → "/learn/dsa, /solve/learn" (readable, not exact; "*" is any one name). */
export function readablePaths(re: string | null): string | null {
  if (!re) return null
  if (re.startsWith('^/admin/?(')) return '/admin'
  const admin = /^\^\/admin\/([a-z-]+)/.exec(re)
  if (admin) return `/admin/${admin[1]}`
  if (re.includes('section=')) return `/admin · ${/section=([a-z-]+)/.exec(re)?.[1] ?? ''}`
  if (re.includes('tab=')) return `/social · ${/tab=([a-z-]+)/.exec(re)?.[1] ?? ''} tab`
  const body = dropLookaheads(re.replace(/^\^/, ''))
    .split('(/|$)')
    .join('')
    .split('(&|$)')
    .join('')
    .split('\\?(.*&)?')
    .join('?')
    .replace(/\[\^[^\]]*\]\+/g, '*')
    .replace(/\\d\+/g, '*')
  const seen = new Set<string>()
  for (const x of expand(body)) {
    const clean = x.replace(/\/\?\$?$/, '').replace(/\$$/, '').replace(/\\/g, '') || '/'
    seen.add(clean)
  }
  return [...seen].join(', ')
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
