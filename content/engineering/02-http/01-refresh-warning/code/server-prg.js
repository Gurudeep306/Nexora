import { server, store } from 'nexora:server'
import { pages } from './pages.js'
import { catalog } from './catalog.js'

const app = server()
const orders = store('orders')

app.get('/cart', (req, res) => {
  res.send(pages.cart({ items: catalog.all() }))
})

app.post('/orders', (req, res) => {
  const item = req.body.item
  const order = orders.insert({ item, price: catalog.price(item) })
  res.status(303).header('Location', `/orders/${order.id}`).send()
})

app.get('/orders/:id', (req, res) => {
  res.send(pages.order({ order: orders.get(req.params.id) }))
})

export default app
