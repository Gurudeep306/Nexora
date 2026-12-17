import { server, store } from 'nexora:server'
import { account } from './account.js'
import { readPatch, mergePatch } from './merge-patch.js'

const app = server()
const addresses = store('addresses')
const credit = store('credit')

app.get('/account', (req, res) => {
  res.send(account.page({ addresses: addresses.list() }))
})

app.get('/addresses/:id', (req, res) => {
  const address = addresses.get(req.params.id)
  if (!address) return res.status(404).send('There is no such address.')
  res.json(address)
})

app.post('/addresses', (req, res) => {
  const address = addresses.insert(req.body)
  res.status(201).header('Location', `/addresses/${address.id}`).json(address)
})

app.put('/addresses/:id', (req, res) => {
  const id = req.params.id
  const existed = addresses.get(id) !== undefined
  addresses.set(id, { ...req.body, id })
  res.status(existed ? 200 : 201).json(addresses.get(id))
})

app.patch('/addresses/:id', (req, res) => {
  const type = (req.header('Content-Type') ?? '').split(';')[0].trim().toLowerCase()
  if (type !== 'application/merge-patch+json') return res.status(415).header('Accept-Patch', 'application/merge-patch+json').send('Send a JSON merge patch.')
  const address = addresses.get(req.params.id)
  if (!address) return res.status(404).send('There is no such address.')
  const patch = readPatch(req.body)
  if (!patch) return res.status(400).send('A merge patch for an address is a JSON object.')
  const changed = { ...mergePatch(address, patch), id: address.id }
  addresses.set(address.id, changed)
  res.json(changed)
})

app.patch('/credit', (req, res) => {
  const now = credit.get('me') ?? { rupees: 0 }
  now.rupees += req.body.add
  credit.set('me', now)
  res.json(now)
})

export default app
