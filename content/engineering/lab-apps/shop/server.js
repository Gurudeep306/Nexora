// The lab's shop (phase P05): the pilot's server, served at /lab/shop/ on the
// live site and run in the Sandbox by the lessons. Each visitor has their own
// orders. Paying only records a pretend order: no money, no email, nothing
// leaves the server.
import { server, store } from 'nexora:server'

const app = server()
const orders = store('orders')

const page = (title, body) =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${title}</title></head><body><h1>${title}</h1>${body}<p class="note">A teaching demonstration: nothing here is real.</p></body></html>`
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

app.get('/', (req, res) => {
  res.send(page('Shop', '<p><a id="to-cart" href="/cart">Your cart</a> · <a id="to-orders" href="/orders">Your orders</a> · <a id="old" href="/old-cart">Old cart link</a></p>'))
})

app.get('/cart', (req, res) => {
  res.header('Cache-Control', 'no-store')
  res.send(
    page(
      'Cart',
      `<p>One book, ₹499.</p>
<form id="pay" method="post" action="/pay"><input type="hidden" name="item" value="book"><input type="hidden" name="price" value="499"><button id="pay-button">Pay (no redirect)</button></form>
<form id="pay-prg" method="post" action="/pay-prg"><input type="hidden" name="item" value="book"><input type="hidden" name="price" value="499"><button id="pay-prg-button">Pay (Post/Redirect/Get)</button></form>
<form id="search" method="get" action="/search"><input name="q" value="pen"><button id="search-button">Search</button></form>
<form id="pay-307" method="post" action="/pay-307"><input type="hidden" name="item" value="book"><input type="hidden" name="price" value="499"><button id="pay-307-button">Pay (307)</button></form>
<form id="pay-302" method="post" action="/pay-302"><input type="hidden" name="item" value="book"><input type="hidden" name="price" value="499"><button id="pay-302-button">Pay (302)</button></form>`,
    ),
  )
})

// Without a redirect: the answer to the POST is the page, so a reload sends the POST again.
app.post('/pay', (req, res) => {
  const order = orders.insert({ item: req.body.item, price: Number(req.body.price) })
  res.header('Cache-Control', 'no-store')
  res.send(page('Paid', `<p id="result">Order ${order.id} placed. Orders so far: ${orders.list().length}.</p><p><a id="to-orders" href="/orders">Your orders</a></p>`))
})

// Post/Redirect/Get: the POST answers 303, and the browser loads the order with GET.
app.post('/pay-prg', (req, res) => {
  const order = orders.insert({ item: req.body.item, price: Number(req.body.price) })
  res.redirect(303, `/orders/${order.id}`)
})

app.get('/orders/:id', (req, res) => {
  const order = orders.get(req.params.id)
  if (!order) return res.status(404).send(page('Not found', '<p>No such order.</p>'))
  res.header('Cache-Control', 'no-store')
  res.send(page(`Order ${order.id}`, `<p id="result">Order ${order.id}: ${esc(order.item)}, ₹${order.price}. Orders so far: ${orders.list().length}.</p>`))
})

app.get('/orders', (req, res) => {
  res.header('Cache-Control', 'no-store')
  res.send(page('Orders', `<p id="result">Orders so far: ${orders.list().length}.</p><ul>${orders.list().map((o) => `<li>${o.id}: ${esc(o.item)}</li>`).join('')}</ul>`))
})

app.get('/search', (req, res) => {
  res.header('Cache-Control', 'no-store')
  res.send(page('Search', `<p id="result">You searched for ${esc(req.query.q ?? '')}.</p>`))
})

// A moved page: 301 to the cart.
app.get('/old-cart', (req, res) => res.redirect(301, '/cart'))
// 307 and 308 keep the method and body; 302 turns a POST into a GET in browsers.
app.post('/pay-307', (req, res) => res.redirect(307, '/pay'))
app.post('/pay-302', (req, res) => res.redirect(302, '/orders'))
// A redirect loop, for "too many redirects".
app.get('/loop', (req, res) => res.redirect(302, '/loop'))

export default app
