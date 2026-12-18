import { rupees } from '../lib/money.js'

export function cartPage(items) {
  return `<h1>Cart</h1><ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`
}

export function orderPage(order) {
  return `<h1>Order ${order.id}</h1><p>${order.item} for ${rupees(order.paise)}</p>`
}
