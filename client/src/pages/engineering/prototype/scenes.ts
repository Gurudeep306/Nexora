/*
  The prototype lesson's stage (lesson 02-01, the pilot), drawn by Nexora
  Motion like every animation on the site. Two views of the same run:

  - Wire: the requests and responses between the browser and the shop's
    server, as a sequence (time flows downward, VISUALS.md §2).
  - Server: the shop's orders store, filling as orders arrive.

  The run follows the pilot's Explore and Break sections: open the cart,
  pay, refresh the "Thank you" page (the browser asks first), resend: a
  second order for one book. Sample data, as the real engines don't exist yet.
*/
import { motion } from '@/motion/record'
import type { Frame, Structure } from '@/motion/model'

export interface StageStep {
  title: string
  /** 1-based line of server.js this step runs, when it runs one. */
  line?: number
  /** The browser window's state at this step. */
  browser: { url: string; page: 'cart' | 'thanks' | 'confirm' }
}

/** The steps of the run (the step bar counts these). */
export const STEPS: StageStep[] = [
  { title: 'Open the cart', line: 8, browser: { url: '/cart', page: 'cart' } },
  { title: 'Pay ₹499', line: 12, browser: { url: '/orders', page: 'thanks' } },
  { title: 'The order is stored', line: 14, browser: { url: '/orders', page: 'thanks' } },
  { title: 'Refresh: the browser asks first', browser: { url: '/orders', page: 'confirm' } },
  { title: 'Resend: the POST goes again', line: 12, browser: { url: '/orders', page: 'thanks' } },
  { title: 'Two orders for one book', line: 14, browser: { url: '/orders', page: 'thanks' } },
]

type Msg = NonNullable<Structure['messages']>[number]

/** The Wire view's messages at each step (time units are just order on the wire). */
const WIRE: Msg[][] = [
  [
    { id: 'm1', from: 'Browser', to: 'Server', t0: 0, t1: 1, label: 'GET /cart', tone: 'active' },
    { id: 'm2', from: 'Server', to: 'Browser', t0: 1, t1: 2, label: '200 OK', tone: 'done' },
  ],
  [{ id: 'm3', from: 'Browser', to: 'Server', t0: 2, t1: 3, label: 'POST /orders', tone: 'active' }],
  [{ id: 'm4', from: 'Server', to: 'Browser', t0: 3, t1: 4, label: '200 OK', tone: 'done' }],
  [],
  [{ id: 'm5', from: 'Browser', to: 'Server', t0: 5, t1: 6, label: 'POST /orders again', tone: 'warn' }],
  [{ id: 'm6', from: 'Server', to: 'Browser', t0: 6, t1: 7, label: '200 OK', tone: 'done' }],
]

/** One frame per step: the Wire view and the orders store side by side. */
export function stageFrames(): Frame[] {
  const m = motion({ id: 'proto-02-01', eyebrow: 'HTTP in depth', title: 'Why does refreshing a payment page warn you?' })
  const orders = m.table('orders', ['id', 'item', 'price'], [], { title: 'Server: the orders store' })
  m.step(STEPS[0].title)
  m.step(STEPS[1].title)
  const first = orders.add([1, 'book', '₹499'])
  m.step(STEPS[2].title)
  m.step(STEPS[3].title)
  m.step(STEPS[4].title)
  orders.add([2, 'book', '₹499'])
  orders.mark(first, 'warn')
  m.step(STEPS[5].title)
  const frames = m.done().frames
  // Add the Wire view to every frame: the actors and every message so far.
  let sent: Msg[] = []
  return frames.map((f, i) => {
    sent = [...sent.map((x) => ({ ...x, tone: x.tone === 'active' || x.tone === 'warn' ? 'base' : x.tone }) as Msg), ...WIRE[i]]
    const wire: Structure = { id: 'wire', kind: 'sequence', title: 'Wire', actors: ['Browser', 'Server'], messages: sent }
    const blocks = { ...f.blocks }
    for (const a of ['Browser', 'Server']) blocks[`wire:${a}`] = { id: `wire:${a}`, of: 'wire', shape: 'cell', fields: [{ key: 'v', value: a }], tone: 'base', group: 'actor' }
    return { ...f, structures: [wire, ...f.structures], blocks }
  })
}
