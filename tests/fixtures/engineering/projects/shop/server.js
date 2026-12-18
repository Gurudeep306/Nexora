// The shop, in layers: routes call services, services call the data layer,
// pages are drawn by the views. The Project map's fixture (P11); it runs in
// the Sandbox, so its live flow comes from real engine events.
import { server } from 'nexora:server'
import { showCart } from './routes/cart.js'
import * as orders from './routes/orders.js'

const app = server()

app.get('/cart', showCart)
app.post('/orders', orders.create)
app.get('/orders/:id', orders.show)

export default app
