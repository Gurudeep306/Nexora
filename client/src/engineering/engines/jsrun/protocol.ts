/*
  The messages between the page and jsrun's Worker (worker.ts, client.ts).
  Events cross in batches: one message per batch, never one per step.
*/
import type { EngineEvent, RunRecord } from '../../contracts.ts'

export type ToWorker = { type: 'start'; record: RunRecord } | { type: 'act'; action: unknown; id: number }

export type FromWorker =
  | { type: 'events'; events: EngineEvent[] }
  | { type: 'started' }
  | { type: 'acted'; id: number }
  | { type: 'failed'; message: string }

/** The worker's side, as a plain function, so tests can drive it without a Worker. */
export interface WorkerPort {
  post(message: FromWorker): void
}
