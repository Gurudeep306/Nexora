/*
  Sample data for the prototype's Go deeper and lab screen: the pilot lesson
  02-01's Go deeper layer (docs/engineering/lessons/02-http/01-refresh-warning.md)
  and a sample Module 2 lab on RFC 9111's freshness rule. When the pilot is
  built (P12) this comes from content/engineering/02-http/.
*/
import type { DeeperEngines, DeeperProblem } from '@/engineering/lesson/deeper'
import type { Call } from '@/engineering/lesson/labRun'

export const DEEPER_SOURCES = [
  { id: 'rfc9110-9.2.1', url: 'https://www.rfc-editor.org/rfc/rfc9110#section-9.2.1' },
  { id: 'rfc9110-9.2.2', url: 'https://www.rfc-editor.org/rfc/rfc9110#section-9.2.2' },
  { id: 'idem-draft', url: 'https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/' },
]

export const DEEPER_PART: { sources: string[]; problems: DeeperProblem[] } = {
  sources: ['rfc9110-9.2.1', 'rfc9110-9.2.2', 'idem-draft'],
  problems: [
    { id: 'p1', level: 'routine', check: { type: 'choice', options: ['a', 'b', 'c', 'd'], answer: 'b' } },
    { id: 'p2', level: 'routine', check: { type: 'value', answer: 3 } },
    { id: 'p3', level: 'harder', check: { type: 'run', engine: 'sandbox', export: 'oneOrderPerKey' } },
    { id: 'p4', level: 'hard' },
  ],
}

export const DEEPER_BLOCKS: Record<string, string> = {
  'deeper model':
    "Think of the server's data as a state s, and a request r as a function from one state to the next: s' = r(s).\n\nSafe: r(s) = s for every state. The client asks for no change (RFC 9110, §9.2.1).\n\nIdempotent: r(r(s)) = r(s). Doing it twice leaves what doing it once leaves (RFC 9110, §9.2.2). Every safe method is idempotent; DELETE is idempotent but not safe.\n\nAn idempotency key makes any request idempotent: the server keeps a table K from keys to answers, and a repeat with the same key only reads K.",
  'deeper p1': 'Which of these requests is idempotent but not safe?',
  'deeper p1.a': 'GET /orders/7',
  'deeper p1.b': 'DELETE /orders/7',
  'deeper p1.c': 'POST /orders with the item in its body',
  'deeper p1.d': 'PATCH /account with "add ₹100 to the balance"',
  'deeper p2': 'A client with no idempotency key sends POST /orders. The connection drops, so it retries; that one times out, so it retries again. All three reached the server. How many orders exist?',
  'deeper p3': "Write the shop's POST /orders handler so that requests with the same Idempotency-Key header create one order and get the same answer, while a new key creates a new order. It runs in the Sandbox: the same key twice, then a second key.",
  'deeper p4': 'The key table K is kept in memory and the server restarts between a request and its retry. Using the equation for idempotent, explain what goes wrong, and where K must be stored for the guarantee to hold.',
  'deeper p4.model':
    "After the restart K is empty, so the retry looks new and runs again: the state becomes r(r(s)) with two orders. The equation holds only if K[k] survives whatever the order survives, so the key and its answer must be saved in the same durable store as the order, in the same transaction.",
  'source rfc9110-9.2.1': 'RFC 9110, §9.2.1 "Safe Methods"',
  'source rfc9110-9.2.2': 'RFC 9110, §9.2.2 "Idempotent Methods"',
  'source idem-draft': 'The Idempotency-Key HTTP Header Field (Internet-Draft), §2.4–2.7',
}

const post = (key: string) => ({
  method: 'POST',
  url: 'https://shop.lab/orders',
  headers: [['content-type', 'application/x-www-form-urlencoded'], ['idempotency-key', key]] as [string, string][],
  body: new TextEncoder().encode('item=book'),
})
const text = (b: Uint8Array) => new TextDecoder().decode(b)

/** The pilot's deeper.ts, as the checker's fixture lesson has it. */
export const DEEPER_RUNS = {
  async oneOrderPerKey(answer: unknown, engines: DeeperEngines): Promise<boolean> {
    if (typeof answer !== 'string' || !engines.sandbox) return false
    const app = await engines.sandbox({ files: { 'server.js': answer }, entry: 'server.js' })
    try {
      const first = await app.handler(post('k1'))
      const again = await app.handler(post('k1'))
      await app.handler(post('k2'))
      const inserts = app.events().filter((e) => e.kind === 'db.insert' && (e.data as { store?: string }).store === 'orders').length
      return inserts === 2 && first.status < 400 && first.status === again.status && text(first.body) === text(again.body)
    } finally {
      app.stop()
    }
  },
}

export const LAB_BLOCKS: Record<string, string> = {
  task: 'Write isFresh(headers, age): true when a cache may answer from the stored response without asking the server. A response is fresh while its freshness lifetime is greater than its age (RFC 9111, §4.2), and never when it is marked no-store.',
  'test fresh-example': 'A response with max-age=60 is fresh at age 10.',
}

export const LAB_STARTER: Record<string, string> = {
  'cache.js': "// isFresh(headers, age): may a cache answer from this stored response?\n// headers: the response's header fields, names in lower case; age: its current age in seconds.\nexport function isFresh(headers, age) {\n  return false\n}\n",
}

export const LAB_VISIBLE = {
  'fresh-example': async (call: Call) => (await call('./cache.js', 'isFresh', [{ 'cache-control': 'max-age=60' }, 10])) === true,
}

export const LAB_LIMITS = { steps: 20_000, ms: 2_000 }
