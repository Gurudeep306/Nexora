/*
  Seeded variants of lesson 02-01's check (VALUE.md V2, CONTRACTS.md C6):
  each learner gets their own item and number of refreshes, and the answer
  is found by running the lesson's first server (code/server.js, no
  redirect) in the Sandbox, never written by hand.
*/
import type { VariantEngines, Values } from '../../../../client/src/engineering/variants/variants.ts'
import { catalog } from './code/catalog.js'

/** The item's name in the shop, and the total the refreshes make. */
export function values(v: Values): Values {
  const name = catalog.item(String(v.item))?.name ?? String(v.item)
  return { itemName: name.charAt(0).toLowerCase() + name.slice(1), total: Number(v.refreshes) + 1 }
}

/** The number each option states. */
const stated = (v: Values): Record<string, number> => ({ a: 1, b: Number(v.refreshes), c: Number(v.total), d: 0 })

/** c7: pay once, refresh the "Thank you" page n times confirming each warning (each resends the POST), then count the orders. */
export async function c7(v: Values, engines: VariantEngines, files: Record<string, string>): Promise<string[]> {
  if (!engines.sandbox) return []
  const app = await engines.sandbox({ files, entry: 'code/server.js' })
  try {
    const pay = () =>
      app.handler({
        method: 'POST',
        url: 'https://shop.example/orders',
        headers: [['content-type', 'application/x-www-form-urlencoded']],
        body: new TextEncoder().encode(`item=${encodeURIComponent(String(v.item))}`),
      })
    for (let i = 0; i <= Number(v.refreshes); i++) await pay()
    const orders = app.events().filter((e) => e.kind === 'db.insert' && (e.data as { store?: string }).store === 'orders').length
    return Object.entries(stated(v))
      .filter(([, n]) => n === orders)
      .map(([option]) => option)
  } finally {
    app.stop()
  }
}
