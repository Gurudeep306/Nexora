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
  const order = orders.insert({ item, price: catalog.prise(item) })
  res.send(pages.thanks({ order }))
})

export default app
