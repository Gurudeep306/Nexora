// A JSON API: create, read, replace, patch and delete notes; errors as JSON.
import { server, store } from 'nexora:server'

const app = server()
const notes = store('notes')

app.get('/notes', (req, res) => res.json(notes.list()))
app.post('/notes', (req, res) => {
  if (typeof req.body.text !== 'string') return res.status(422).json({ error: 'text is required' })
  res.status(201).json(notes.insert({ text: req.body.text, done: false }))
})
app.get('/notes/:id', (req, res) => {
  const n = notes.get(req.params.id)
  n ? res.json(n) : res.status(404).json({ error: 'not found' })
})
app.put('/notes/:id', (req, res) => {
  notes.update(req.params.id, { text: req.body.text, done: Boolean(req.body.done) })
  res.json(notes.get(req.params.id))
})
app.patch('/notes/:id', (req, res) => {
  notes.update(req.params.id, req.body)
  res.json(notes.get(req.params.id))
})
app.delete('/notes/:id', (req, res) => {
  notes.remove(req.params.id)
  res.status(204).send()
})
app.get('/search', (req, res) => res.json({ q: req.query.q ?? null, page: Number(req.query.page ?? 1) }))
app.use((err, req, res, next) => res.status(500).json({ error: err.message }))

export default app
