import { saveOrder, loadOrder } from '../data/orders.js'
import { toPaise } from '../lib/money.js'

export function placeOrder(item, price) {
  return saveOrder({ item, paise: toPaise(price) })
}

export function findOrder(id) {
  return loadOrder(id)
}
