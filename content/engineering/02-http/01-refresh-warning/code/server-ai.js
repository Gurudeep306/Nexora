import { server, store } from 'nexora:server'
import { pages } from './pages.js'
import { catalog } from './catalog.js'
import { payments } from './payments.js'

const app = server()
const orders = store('orders')
const db = { orders: { insert: async (row) => orders.insert(row) } }

app.use((req, res, next) => {
  req.user = { card: 'card-4242' }
  next()
})

app.get('/cart', (req, res) => {
  res.send(pages.cart({ items: catalog.all() }))
})

app.post('/orders', async (req, res) => {
  const charge = await payments.charge(req.user.card, req.body.amount)
  const order = await db.orders.insert({ item: req.body.item, chargeId: charge.id })
  res.status(201).json(order)
})

export default app
