// Admin console addresses (docs/redesign/06 F0; the owner's O11): every
// section has its own address and a record opens at its own, so a link to a
// user or a report can be shared and Back works.
//
//   /admin                      Dashboard
//   /admin/<section>            a section ("site" is shown as /admin/settings)
//   /admin/users/<username>     a member's sheet
//
// Old links (/admin?section=x&user=y) are redirected here, keeping any other
// query. The Site map (src/sitemap.js) uses the same slugs.

/** Section ids whose address differs from the id. */
const SLUG_OF: Record<string, string> = { site: 'settings' }
const ID_OF: Record<string, string> = Object.fromEntries(Object.entries(SLUG_OF).map(([id, slug]) => [slug, id]))

/** The address of a section, or of one record in it. */
export function adminPath(section: string, record?: string | null): string {
  if (!section || section === 'overview') return '/admin'
  const base = `/admin/${SLUG_OF[section] ?? section}`
  return record ? `${base}/${encodeURIComponent(record)}` : base
}

/** The section id an address slug names (undefined: the Dashboard). */
export function sectionOf(slug: string | undefined): string {
  if (!slug) return 'overview'
  return ID_OF[slug] ?? slug
}

/**
 * Where an old `?section=&user=` address goes now, or null when it has
 * neither. Other query parameters are kept.
 */
export function legacyTarget(search: string): string | null {
  const q = new URLSearchParams(search)
  const section = q.get('section')
  const user = q.get('user')
  if (section === null && user === null) return null
  q.delete('section')
  q.delete('user')
  const rest = q.toString()
  const path = user ? adminPath('users', user) : adminPath(section ?? 'overview')
  return rest ? `${path}?${rest}` : path
}
