/*
  The Dock's places move to the sidebar's Shortcuts once (docs/redesign/02-shell.md
  §22). Pure and tested (tests/shell-migrate.test.js).

  On the first Nexora Ink load, if the account has never been migrated and a
  Dock exists (`ui_dock` on the server or `nexora:dock` on this device):
    1. read it with today's sanitizeDock (every old version, v1–v9);
    2. drop the eight areas (always in the sidebar) and places with another
       home (Appearance and Settings in the account menu, Explore in the
       sidebar footer, retired ids); map the rest to pins, in Dock order, at most 7;
    3. seed this device's recents from the Dock's recents with the same mapping;
    4. write `ui_shell` once (dockMigrated: true). `ui_dock` is never touched,
       so switching the look off brings the Dock back unchanged.
  Dock settings that no longer exist (magnify, position, size, labels,
  surface, iconStyle, autoHide) are ignored; nothing replaces them (D39).
*/
import { sanitizeDock } from '../layout/dockStore.ts'
import { MAX_PINS, MAX_RECENT, sanitizeAccount, type Pin, type ShellAccount } from './shellStore.ts'

/** Dock ids that are one of the eight areas: dropped, the sidebar always has them. */
export const AREA_DOCK_IDS = new Set(['hub', 'learn', 'gate', 'problems', 'social', 'live', 'analytics', 'bookmarks'])

/** Dock ids that become a pin. */
export const DOCK_TO_PIN: Readonly<Record<string, Pin>> = {
  nexus: { to: '/courses?view=ranks', title: 'Ranks' },
  contests: { to: '/contests', title: 'Contests' },
  workshop: { to: '/workshop', title: 'Workshop' },
  achievements: { to: '/achievements', title: 'Achievements' },
  submissions: { to: '/submissions', title: 'Submissions' },
  profile: { to: '/profile', title: 'Profile' },
}

/** Everything else (look, settings, explore, search, messages, pyqs) is dropped. */
export function dockIdToPin(id: string): Pin | null {
  return DOCK_TO_PIN[id] ?? null
}

function parse(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export interface MigrationInput {
  /** The account part as loaded (ui_shell), already sanitized or raw. */
  shell: unknown
  /** `ui_dock` from /api/settings (a JSON string), if any. */
  serverDock?: unknown
  /** `nexora:dock` from this device, if any. */
  localDock?: unknown
  /** `nexora:dock-recent` from this device (Dock ids). */
  dockRecent?: unknown
  /** `nexora:shell-recent` from this device (addresses). */
  shellRecent?: unknown
}

export interface MigrationResult {
  /** The account part to save, or null when nothing changes. */
  account: ShellAccount | null
  /** This device's recents to write, or null when nothing changes. */
  recent: string[] | null
}

/** Pins from a Dock (any old version), in Dock order, at most 7. */
export function pinsFromDock(rawDock: unknown): Pin[] {
  const dock = sanitizeDock(parse(rawDock))
  const out: Pin[] = []
  for (const id of dock.pinned) {
    if (AREA_DOCK_IDS.has(id)) continue
    const p = dockIdToPin(id)
    if (p && !out.some((x) => x.to === p.to)) out.push(p)
    if (out.length >= MAX_PINS) break
  }
  return out
}

export function planShellMigration(input: MigrationInput): MigrationResult {
  const account = sanitizeAccount(parse(input.shell))
  if (account.dockMigrated) return { account: null, recent: null }
  // The account's own Dock wins over this device's copy (DockSync keeps them equal).
  const dockRaw = parse(input.serverDock) ?? parse(input.localDock)
  const hasDock = dockRaw != null && typeof dockRaw === 'object'
  const pins = account.pins.length ? account.pins : hasDock ? pinsFromDock(dockRaw) : []
  const next: ShellAccount = sanitizeAccount({ ...account, pins, dockMigrated: true })

  let recent: string[] | null = null
  const shellRecent = Array.isArray(input.shellRecent) ? input.shellRecent.filter((x): x is string => typeof x === 'string') : []
  const dockRecent = Array.isArray(input.dockRecent) ? input.dockRecent.filter((x): x is string => typeof x === 'string') : []
  if (!shellRecent.length && dockRecent.length) {
    const seeded: string[] = []
    for (const id of dockRecent) {
      if (AREA_DOCK_IDS.has(id)) continue
      const p = dockIdToPin(id)
      if (!p || next.pins.some((x) => x.to === p.to) || seeded.includes(p.to)) continue
      seeded.push(p.to)
    }
    if (seeded.length) recent = seeded.slice(0, MAX_RECENT)
  }
  return { account: next, recent }
}
