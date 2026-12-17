import { server, store } from 'nexora:server'
import { pages } from './pages.js'
import { catalog } from './catalog.js'

const app = server()
const orders = store('orders')
const readable = ['application/x-www-form-urlencoded', 'application/json']

app.get('/cart', (req, res) => {
  res.send(pages.cart({ items: catalog.all() }))
})

app.post('/orders', (req, res) => {
  const type = (req.header('Content-Type') ?? '').split(';')[0].trim().toLowerCase()
  if (!readable.includes(type)) return res.status(415).send('Send the order as a form or as JSON.')
  const item = req.body.item
  if (!catalog.item(item)) return res.status(400).send('The order names no item this shop sells.')
  const order = orders.insert({ item, price: catalog.price(item) })
  res.send(pages.thanks({ order }))
})

export default app
