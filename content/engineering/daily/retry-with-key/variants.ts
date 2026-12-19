/* The app retried with the same Idempotency-Key: lesson 02-01's server-key.js decides how many orders there are. */
import { itemName, stating, withShop, type Values } from '../shop.ts'
import type { VariantEngines } from '../../../../client/src/engineering/variants/variants.ts'

export const values = (v: Values): Values => ({ itemName: itemName(v.item), total: Number(v.retries) + 1 })

export async function answer(v: Values, engines: VariantEngines, files: Record<string, string>): Promise<string[]> {
  const found = await withShop(engines, files, 'code/server-key.js', v.item, async (shop) => {
    for (let i = 0; i < Number(v.total); i++) await shop.pay({ key: 'checkout-7f3a' })
    return shop.orders()
  })
  return stating({ a: 1, b: Number(v.total), c: Number(v.retries), d: 0 }, found)
}
