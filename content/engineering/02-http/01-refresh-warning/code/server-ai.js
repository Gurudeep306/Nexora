import { server, store } from 'nexora:server'
import { pages } from './pages.js'
import { catalog } from './catalog.js'
import { payments } from './payments.js'

const app = server()
const rows = store('orders')
const db = { orders: { insert: async (row) => [rows.insert(row)] } }

app.get('/cart', (req, res) => {
  res.send(pages.cart({ items: catalog.all() }))
})

app.post("/orders", async (req, res) => {
  try {
    const { amount, currency = "usd", paymentMethodId, items } = req.body;

    const payment = await payments.charge({
      amount,
      currency,
      paymentMethodId,
    });

    const [order] = await db.orders.insert({
      items,
      amount,
      currency,
      paymentId: payment.id,
      status: "paid",
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default app
