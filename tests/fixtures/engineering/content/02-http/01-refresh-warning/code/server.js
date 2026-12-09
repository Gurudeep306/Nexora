import { server } from 'nexora:server'
const app = server()
app.post('/orders', (req, res) => {
  res.send('ok')
})
