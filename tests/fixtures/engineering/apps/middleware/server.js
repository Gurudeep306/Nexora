// Middleware in order, cookies in and out, next(err) and an error handler.
import { server } from 'nexora:server'

const app = server()
const seen = []

app.use(function logRequests(req, res, next) {
  seen.push(`${req.method} ${req.path}`)
  next()
})

function requireLogin(req, res, next) {
  if (req.cookies.session === 'abc 123') return next()
  next(Object.assign(new Error('please sign in'), { status: 401 }))
}

app.post('/login', (req, res) => {
  res.cookie('session', 'abc 123', { httpOnly: true, sameSite: 'Lax', maxAge: 3600 }).cookie('theme', 'dark').send('signed in')
})
app.get('/account', requireLogin, (req, res) => {
  res.header('Cache-Control', 'no-store').send(`hello, ${req.header('X-Name') ?? 'friend'}; seen ${seen.length}`)
})
app.get('/boom', () => {
  throw new TypeError('the handler broke')
})
app.get('/async', async (req, res) => {
  await null
  res.json({ order: seen.slice(-2) })
})
app.get('/unsupported', (req, res) => res.sendFile('/etc/passwd'))

app.use(function onError(err, req, res, next) {
  res.status(err.status ?? 500).send(`error: ${err.message}`)
})

export default app
