/* PostgreSQL in a thread of its own: a query that never ends can be stopped by ending the thread (client.ts). */
import { PGlite } from '@electric-sql/pglite'
import { answer, type Asked } from './fill.ts'
import type { Problem } from './judge.ts'
import { Lab } from './lab.ts'

export type Job =
  | { op: 'open'; data: string }
  | { op: 'run'; sql: string }
  | { op: 'tables' }
  | { op: 'trace'; sql: string }
  | { op: 'check'; problem: Problem; data: string; sql: string }
  | { op: 'answer'; asked: Asked; data: string }

const lab = PGlite.create().then((pg) => new Lab(pg))
const post = (m: unknown) => (self as unknown as { postMessage: (m: unknown) => void }).postMessage(m)
lab.then(
  () => post({ ready: true }),
  (e: Error) => post({ failed: e.message }),
)

async function work(j: Job): Promise<unknown> {
  const l = await lab
  if (j.op === 'open') return l.open(j.data)
  if (j.op === 'run') return l.run(j.sql)
  if (j.op === 'tables') return l.tables()
  if (j.op === 'trace') return l.trace(j.sql)
  if (j.op === 'answer') return answer(l, j.asked, () => j.data)
  return l.check(j.problem, j.data, j.sql)
}

self.onmessage = async (e: MessageEvent<Job & { id: number }>) => {
  try {
    post({ id: e.data.id, value: await work(e.data) })
  } catch (x) {
    post({ id: e.data.id, error: (x as Error).message })
  }
}
