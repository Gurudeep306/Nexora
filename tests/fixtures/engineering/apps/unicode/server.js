// Text beyond ASCII: rupees, Hindi, an emoji, in paths, forms and bodies.
import { server } from 'nexora:server'

const app = server()
app.get('/price/:item', (req, res) => res.send(`${req.params.item}: ₹499 — गुरु 😀`))
app.post('/echo', (req, res) => res.json({ got: req.body, length: req.body.name.length }))
app.post('/raw', (req, res) => res.send(req.body))

export default app
