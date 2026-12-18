/*
  Run checks of lesson 02-01's Go deeper problems (LESSON-SPEC.md §3): each
  gets the learner's answer and the engines, runs them, and says whether the
  answer holds.
*/
import type { DeeperEngines } from '../../../../client/src/engineering/lesson/deeper.ts'

const post = (key: string) => ({
  method: 'POST',
  url: 'https://shop.example/orders',
  headers: [['content-type', 'application/x-www-form-urlencoded'], ['idempotency-key', key]] as [string, string][],
  body: new TextEncoder().encode('item=book'),
})
const text = (b: Uint8Array) => new TextDecoder().decode(b)

/** p3: the same key twice makes one order and the same answer; a new key makes a second order. */
export async function oneOrderPerKey(answer: unknown, engines: DeeperEngines): Promise<boolean> {
  if (typeof answer !== 'string' || !engines.sandbox) return false
  const app = await engines.sandbox({ files: { 'server.js': answer }, entry: 'server.js' })
  try {
    const first = await app.handler(post('k1'))
    const again = await app.handler(post('k1'))
    const other = await app.handler(post('k2'))
    const inserts = app.events().filter((e) => e.kind === 'db.insert' && (e.data as { store?: string }).store === 'orders').length
    const same = first.status === again.status && text(first.body) === text(again.body) && JSON.stringify(first.headers) === JSON.stringify(again.headers)
    return inserts === 2 && same && first.status < 400 && other.status < 400
  } finally {
    app.stop()
  }
}
