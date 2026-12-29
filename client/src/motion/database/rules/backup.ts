/*
  Copies and what to do with them: which backups a restore needs, which piece of the log is replayed, and what is lost. Hours count from 0.
  Checked against a search over all copies in _checks/dbms/_lib_backup.py.
*/
export interface Copy { at: number; kind: 'full' | 'inc' | 'diff' }
export interface Restore {
  /** The copies to load, the oldest first. */
  chain: Copy[]
  /** The log is replayed from here to there; empty when both are the same. */
  from: number
  to: number
  /** Hours of work that no copy and no log has. */
  lost: number
}
/** Bring back the state of the hour `want`. The log archive reaches up to `log` and has no gap; undefined: there is none. */
export function restore(copies: Copy[], want: number, log?: number): Restore | undefined {
  const old = copies.filter((c) => c.at <= want).sort((a, b) => a.at - b.at)
  const full = old.findLast((c) => c.kind === 'full')
  if (!full) return undefined
  const later = old.filter((c) => c.at > full.at)
  // A differential copy has everything since the full one; an incremental one what is new since the copy before it.
  const diff = later.findLast((c) => c.kind === 'diff')
  const chain = [full, ...(diff ? [diff] : []), ...later.filter((c) => c.kind === 'inc' && c.at > (diff?.at ?? full.at))]
  const from = chain.at(-1)!.at
  const to = Math.max(from, Math.min(want, log ?? from))
  return { chain, from, to, lost: want - to }
}
