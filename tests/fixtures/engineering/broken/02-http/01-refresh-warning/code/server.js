import { server } from 'nexora:server'
const app = server()
app.post('/orders', (req, res) => {
  res.send('<p>Thank you</p>')
})
app.get('/cart', (req, res) => {
  res.send('<form id="pay" method="post" action="/orders"><button>Pay</button></form>')
})
