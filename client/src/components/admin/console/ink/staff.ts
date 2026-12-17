/*
  Admin → Staff access under Nexora Ink (docs/redesign/06 §F4): the pure
  words. No '@/' imports (tests/redesign-admin-staff.test.js).
*/

export type Level = 'none' | 'view' | 'edit'
export type Choice = Level | 'default'
export interface Section {
  id: string
  label: string
  group: string
}
export interface Person {
  username: string
  display_name: string | null
  avatar: string | null
  avatar_url: string | null
  role: string
  title: string | null
  chosen: Record<string, Level>
  effective: Record<string, Level>
  managesStaff: boolean
  editable: boolean
  titleEditable: boolean
}

export const ROLE_WORD: Record<string, string> = { owner: 'Owner', admin: 'Admin', moderator: 'Moderator', teacher: 'Teacher', member: 'Member' }
export const LEVELS: { value: Level; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'view', label: 'View' },
  { value: 'edit', label: 'Change' },
]
const RANK: Record<string, number> = { owner: 0, admin: 1, moderator: 2 }

/** "All sections", "6 of 15 sections", "No sections". */
export function accessSummary(p: Pick<Person, 'role' | 'effective'>, sections: Section[]): string {
  if (p.role === 'owner') return 'All sections'
  const open = sections.filter((s) => (p.effective[s.id] ?? 'none') !== 'none').length
  if (open === 0) return 'No sections'
  if (open === sections.length) return 'All sections'
  return `${open} of ${sections.length} sections`
}

/** How many sections a person can change (not just view). */
export const changeCount = (p: Pick<Person, 'effective'>, sections: Section[]) => sections.filter((s) => p.effective[s.id] === 'edit').length

/** The team in order: owner, admins, moderators, then the rest by name. */
export function byRank<T extends Pick<Person, 'role' | 'username'>>(list: T[]): T[] {
  return [...list].sort((a, b) => (RANK[a.role] ?? 3) - (RANK[b.role] ?? 3) || a.username.localeCompare(b.username))
}

/** Sections in the sidebar's groups, in order of first appearance. */
export function groupSections(sections: Section[]): { group: string; items: Section[] }[] {
  const out: { group: string; items: Section[] }[] = []
  for (const s of sections) {
    const g = out.find((x) => x.group === s.group)
    if (g) g.items.push(s)
    else out.push({ group: s.group, items: [s] })
  }
  return out
}

/** A row of the matrix: the level shown and whether it follows the role. */
export function cell(p: Pick<Person, 'chosen' | 'effective'>, section: string): { level: Level; followsRole: boolean } {
  const chosen = p.chosen[section]
  return { level: chosen ?? p.effective[section] ?? 'none', followsRole: chosen === undefined }
}

/** A username someone typed: "@ravi " → "ravi", or null when it can't be one. */
export function cleanUsername(v: string): string | null {
  const u = v.trim().replace(/^@/, '')
  return /^[A-Za-z0-9_]{2,40}$/.test(u) ? u : null
}

/** A not-yet-staff person, shown with nothing open until a choice is saved. */
export function pendingPerson(username: string, sections: Section[], role = 'member'): Person {
  return {
    username,
    display_name: null,
    avatar: null,
    avatar_url: null,
    role,
    title: null,
    chosen: {},
    effective: Object.fromEntries(sections.map((s) => [s.id, 'none' as Level])),
    managesStaff: false,
    editable: true,
    titleEditable: true,
  }
}

/** The sections "Remove from staff" must close: every one not already none by choice. */
export function toClose(p: Pick<Person, 'chosen' | 'effective'>, sections: Section[]): string[] {
  return sections.filter((s) => p.chosen[s.id] !== 'none' && (p.chosen[s.id] !== undefined || (p.effective[s.id] ?? 'none') !== 'none')).map((s) => s.id)
}
