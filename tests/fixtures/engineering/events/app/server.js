// The views' fixture shop (P06): the pilot lesson's story (pay, refresh, the
// browser asks first, resend: two orders), with middleware, a session
// cookie, a cached stylesheet and a route that fails.
import { server, store } from 'nexora:server'

const app = server()
const orders = store('orders')

function logRequest(req, res, next) {
  next()
}

function session(req, res, next) {
  if (!req.cookies.sid) res.cookie('sid', 'a1', { httpOnly: true, sameSite: 'Lax', path: '/' })
  next()
}

app.use(logRequest)
app.use(session)

app.get('/cart', (req, res) => {
  res.send('<title>Cart</title><h1>Cart</h1><p>book, ₹499</p><form id="pay" method="post" action="/orders"><input name="item" value="book"><input name="price" value="499"><button>Pay ₹499</button></form><a href="/style.css">Style</a>')
})

app.post('/orders', function placeOrder(req, res) {
  const order = orders.insert({ item: req.body.item, price: Number(req.body.price) })
  res.send(`<title>Thank you</title><h1>Thank you</h1><p>Order ${order.id}: ${order.item}</p>`)
})

app.get('/style.css', (req, res) => {
  res.header('Content-Type', 'text/css')
  res.header('Cache-Control', 'max-age=60')
  res.send('h1 { font-size: 2rem }')
})

app.get('/broken', function report(req, res) {
  throw new Error('the report is not ready')
})

export default app
