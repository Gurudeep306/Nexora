import type { Role, Structure } from '../types'

/** What each role is called in a player's legend. */
export const ROLE_LABEL: Record<Role, string> = {
  active: 'current',
  compare: 'comparing',
  swap: 'moving',
  write: 'written',
  found: 'found',
  pick: 'the one to watch',
  done: 'final',
  window: 'in range',
  pivot: 'pivot',
  best: 'best so far',
  removed: 'removed',
  new: 'new',
  dim: 'out of play',
}

/** Roles present anywhere in a frame, for the legend. */
export function rolesIn(structures: Structure[]): Role[] {
  const seen = new Set<Role>()
  for (const s of structures) {
    if (s.kind === 'array') {
      Object.values(s.roles ?? {}).forEach((r) => seen.add(r))
      ;(s.ranges ?? []).forEach((r) => seen.add(r.role))
    } else if (s.kind === 'stack' || s.kind === 'queue' || s.kind === 'grid' || s.kind === 'hash') Object.values(s.roles ?? {}).forEach((r) => seen.add(r))
    else if (s.kind === 'list') [...Object.values(s.roles ?? {}), ...Object.values(s.linkRoles ?? {})].forEach((r) => seen.add(r))
    else if (s.kind === 'tree' || s.kind === 'graph') [...Object.values(s.roles ?? {}), ...Object.values(s.edgeRoles ?? {})].forEach((r) => seen.add(r))
    else if (s.kind === 'meter' && s.role) seen.add(s.role)
  }
  const order: Role[] = ['active', 'compare', 'swap', 'write', 'new', 'window', 'pick', 'best', 'pivot', 'found', 'done', 'removed', 'dim']
  return order.filter((r) => seen.has(r))
}
