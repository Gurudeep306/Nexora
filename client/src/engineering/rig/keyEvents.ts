/*
  A lesson's key events (phase P10; RISKS.md R22): the events each scene
  makes, stored beside the lesson in key-events.json when it is verified and
  compared on every run (scripts/engineering/e2e/key-events.mjs in Node, the
  lesson studio in the page). One file, so both compare the same way.

  Stored per event: seq, action, kind, cause, code line and data. The
  simulated time is left out: a knob can move it, while the order and the
  causes are what a lesson's text describes.
*/
import type { EngineEvent } from '../contracts.ts'

export const KEY_FILE = 'key-events.json'

export interface KeyEvent {
  seq: number
  action: number
  kind: string
  cause?: EngineEvent['cause']
  at?: EngineEvent['at']
  data: unknown
}
export interface KeyEvents {
  lesson: string
  /** the engine versions the lesson was verified with (its lesson.json) */
  engines: Record<string, string>
  scenes: Record<string, KeyEvent[]>
}

/** What is kept of an event. */
export function keyEvent(e: EngineEvent): KeyEvent {
  return { seq: e.seq, action: e.action, kind: e.kind, ...(e.cause ? { cause: e.cause } : {}), ...(e.at ? { at: e.at } : {}), data: e.data }
}

/** "1.0" (verified with) against "1.0.3" (now): the same major and minor. A patch keeps every event. */
export function sameRelease(verified: string, now: string): boolean {
  const [a, b] = String(verified).split('.')
  const [c, d] = String(now).split('.')
  return a === c && (b ?? '0') === (d ?? '0')
}

/** The engines a lesson was verified with that have moved since. */
export function staleEngines(engines: Record<string, string>, versions: Record<string, string>): { engine: string; verified: string; now: string | null }[] {
  return Object.entries(engines)
    .filter(([name, v]) => !versions[name] || !sameRelease(v, versions[name]!))
    .map(([engine, verified]) => ({ engine, verified, now: versions[engine] ?? null }))
}

export type Difference =
  | { kind: 'added'; index: number; now: KeyEvent }
  | { kind: 'removed'; index: number; stored: KeyEvent }
  | { kind: 'changed'; index: number; stored: KeyEvent; now: KeyEvent }

/** The first difference between a stored list and a fresh one, or null. */
export function firstDifference(stored: readonly KeyEvent[], now: readonly KeyEvent[]): Difference | null {
  const n = Math.max(stored.length, now.length)
  for (let i = 0; i < n; i++) {
    const a = stored[i]
    const b = now[i]
    if (!a) return { kind: 'added', index: i, now: b! }
    if (!b) return { kind: 'removed', index: i, stored: a }
    if (JSON.stringify(a) !== JSON.stringify(b)) return { kind: 'changed', index: i, stored: a, now: b }
  }
  return null
}

/** A difference in words, for the command line and the CI log. */
export function describeDifference(d: Difference): string {
  if (d.kind === 'added') return `a new event #${d.index} (${d.now.kind}) that the stored copy does not have`
  if (d.kind === 'removed') return `event #${d.index} (${d.stored.kind}) is no longer made`
  return `event #${d.index} changed: stored ${d.stored.kind} ${JSON.stringify(d.stored).slice(0, 160)} — now ${d.now.kind} ${JSON.stringify(d.now).slice(0, 160)}`
}

export type SceneVerdict = { scene: string; state: 'same' } | { scene: string; state: 'differs'; difference: Difference } | { scene: string; state: 'new' } | { scene: string; state: 'gone' }

/** Each scene's verdict against the stored copy. */
export function compareScenes(stored: Record<string, readonly KeyEvent[]>, now: Record<string, readonly KeyEvent[]>): SceneVerdict[] {
  const names = [...new Set([...Object.keys(stored), ...Object.keys(now)])].sort()
  return names.map((scene) => {
    if (!(scene in now)) return { scene, state: 'gone' }
    if (!(scene in stored)) return { scene, state: 'new' }
    const difference = firstDifference(stored[scene]!, now[scene]!)
    return difference ? { scene, state: 'differs', difference } : { scene, state: 'same' }
  })
}
