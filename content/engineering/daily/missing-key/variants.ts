/* A payment without the Idempotency-Key header: lesson 02-01's server-key.js decides the status. */
import { itemName, stating, withShop, type Values } from '../shop.ts'
import type { VariantEngines } from '../../../../client/src/engineering/variants/variants.ts'

export const values = (v: Values): Values => ({ itemName: itemName(v.item) })

export async function answer(v: Values, engines: VariantEngines, files: Record<string, string>): Promise<string[]> {
  const found = await withShop(engines, files, 'code/server-key.js', v.item, async (shop) => (await shop.pay()).status)
  return stating({ a: 303, b: 400, c: 200, d: 409 }, found)
}
