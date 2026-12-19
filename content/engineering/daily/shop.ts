/*
  What the daily incidents share (CONTRACTS.md C6): they run lesson 02-01's
  shop in the Sandbox and count what its server did. Every case's answer
  comes from these runs, never from its text.
*/
import type { Values, VariantEngines } from '../../../client/src/engineering/variants/variants.ts'
import { catalog } from '../02-http/01-refresh-warning/code/catalog.js'

/** "a book", from the shop's own catalogue. */
export function itemName(item: unknown): string {
  const name = catalog.item(String(item))?.name ?? String(item)
  return name.charAt(0).toLowerCase() + name.slice(1)
}

export interface ShopRun {
  pay(options?: { key?: string }): Promise<{ status: number; location: string | null }>
  open(path: string): Promise<{ status: number }>
  /** how many orders the server stored */
  orders(): number
}

/** Run one of the shop's servers (a file of lesson 02-01) for the length of `fn`. */
export async function withShop<T>(engines: VariantEngines, files: Record<string, string>, entry: string, item: unknown, fn: (shop: ShopRun) => Promise<T>): Promise<T | null> {
  if (!engines.sandbox) return null
  const app = await engines.sandbox({ files, entry })
  const header = (h: [string, string][], name: string) => h.find(([k]) => k.toLowerCase() === name)?.[1] ?? null
  try {
    return await fn({
      async pay(options = {}) {
        const headers: [string, string][] = [['content-type', 'application/x-www-form-urlencoded']]
        if (options.key) headers.push(['idempotency-key', options.key])
        const r = await app.handler({ method: 'POST', url: 'https://shop.example/orders', headers, body: new TextEncoder().encode(`item=${encodeURIComponent(String(item))}`) })
        return { status: r.status, location: header(r.headers, 'location') }
      },
      async open(path) {
        const r = await app.handler({ method: 'GET', url: `https://shop.example${path}`, headers: [], body: new Uint8Array() })
        return { status: r.status }
      },
      orders: () => app.events().filter((e) => e.kind === 'db.insert' && (e.data as { store?: string }).store === 'orders').length,
    })
  } finally {
    app.stop()
  }
}

/** The options whose stated number is the one the run found. */
export const stating = (stated: Record<string, number>, found: number | null): string[] =>
  found === null ? [] : Object.entries(stated).filter(([, n]) => n === found).map(([o]) => o)

export type { Values }
