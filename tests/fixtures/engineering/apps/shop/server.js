// A tiny shop: a cart, an order form posted as a form, Post/Redirect/Get.
import { server, store } from 'nexora:server'
import { pages } from './pages.js'

const app = server()
const orders = store('orders')

app.get('/cart', (req, res) => {
  res.send(pages.cart(['book']))
})

app.post('/orders', (req, res) => {
  const order = orders.insert({ item: req.body.item, price: Number(req.body.price) })
  res.redirect(303, `/orders/${order.id}`)
})

app.get('/orders/:id', (req, res) => {
  const order = orders.get(req.params.id)
  if (!order) return res.status(404).send('No such order')
  res.send(pages.order(order))
})

export default app
