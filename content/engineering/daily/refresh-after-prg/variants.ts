/* Refreshing the order page after Post/Redirect/Get: lesson 02-01's server-prg.js decides how many orders there are. */
import { itemName, stating, withShop, type Values } from '../shop.ts'
import type { VariantEngines } from '../../../../client/src/engineering/variants/variants.ts'

export const values = (v: Values): Values => ({ itemName: itemName(v.item), total: Number(v.refreshes) + 1 })

export async function answer(v: Values, engines: VariantEngines, files: Record<string, string>): Promise<string[]> {
  const found = await withShop(engines, files, 'code/server-prg.js', v.item, async (shop) => {
    const paid = await shop.pay()
    // the browser follows the 303 with a GET, then each refresh repeats that GET
    for (let i = 0; i <= Number(v.refreshes); i++) if (paid.location) await shop.open(paid.location)
    return shop.orders()
  })
  return stating({ a: 1, b: Number(v.refreshes), c: Number(v.total), d: 0 }, found)
}
