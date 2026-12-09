/*
  Running and replaying a RunRecord (CONTRACTS.md C2): the same record must
  give identical events, byte for byte in canonical form, every time and in
  every browser (RISKS.md R38). Engines use these helpers for their own
  `replay`, and the tests and the cross-browser harness use `sameRun`.
*/
import type { Engine, EngineEvent, RunRecord } from '../../contracts.ts'
import { canonical } from './canonical.ts'

/** Runs a record from the start on a fresh engine: start, then each action in order. Returns every event. */
export async function runRecord(engine: Engine, record: RunRecord): Promise<readonly EngineEvent[]> {
  await engine.start(record)
  for (const action of record.actions) await engine.act(action)
  const events = engine.events()
  engine.stop()
  return events
}

/** A stored run: its record and the events it gave, in canonical form. */
export function canonicalRun(record: RunRecord, events: readonly EngineEvent[]): string {
  return canonical({ record, events })
}

export interface ReplayResult {
  same: boolean
  /** the first seq whose canonical form differs, or the length where one run is shorter */
  firstDifference?: number
}

/** Compares two event lists by their canonical bytes and names the first difference. */
export function sameRun(a: readonly EngineEvent[], b: readonly EngineEvent[]): ReplayResult {
  const n = Math.min(a.length, b.length)
  for (let i = 0; i < n; i++) if (canonical(a[i]) !== canonical(b[i])) return { same: false, firstDifference: i }
  if (a.length !== b.length) return { same: false, firstDifference: n }
  return { same: true }
}

/** Runs the record twice on fresh engines and checks both runs are identical (what every engine's tests call). */
export async function assertReplays(makeEngine: () => Engine, record: RunRecord): Promise<readonly EngineEvent[]> {
  const first = await runRecord(makeEngine(), record)
  const second = await runRecord(makeEngine(), record)
  const result = sameRun(first, second)
  if (!result.same) throw new Error(`replay differs from the first run at event ${result.firstDifference}`)
  return first
}
