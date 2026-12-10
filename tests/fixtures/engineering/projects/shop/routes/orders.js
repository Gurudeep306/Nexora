import { placeOrder, findOrder } from '../services/orders.js'
import { orderPage } from '../views/pages.js'

export function create(req, res) {
  const order = placeOrder(req.body.item, req.body.price)
  res.redirect(303, `/orders/${order.id}`)
}

export function show(req, res) {
  const order = findOrder(req.params.id)
  if (!order) return res.status(404).send('No such order')
  res.send(orderPage(order))
}
