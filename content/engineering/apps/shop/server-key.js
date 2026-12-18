import { server, store } from 'nexora:server'
import { pages } from './pages.js'
import { catalog } from './catalog.js'

const app = server()
const orders = store('orders')
const keys = store('idempotency-keys')

app.post('/orders', (req, res) => {
  const key = req.header('Idempotency-Key')
  if (!key) return res.status(400).send('Idempotency-Key header required')
  const seen = keys.get(key)
  if (seen) return res.status(303).header('Location', seen.location).send()
  const item = req.body.item
  const order = orders.insert({ item, price: catalog.price(item) })
  keys.set(key, { location: `/orders/${order.id}` })
  res.status(303).header('Location', `/orders/${order.id}`).send()
})

app.get('/cart', (req, res) => {
  res.send(pages.cart({ items: catalog.all() }))
})

app.get('/orders/:id', (req, res) => {
  res.send(pages.order({ order: orders.get(req.params.id) }))
})

export default app
