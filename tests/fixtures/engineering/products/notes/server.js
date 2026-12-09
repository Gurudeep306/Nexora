// A small notes product: a JSON API for the page in public/.
import { server, store } from 'nexora:server'

const app = server()
const notes = store('notes')

app.get('/api/notes', (req, res) => res.json(notes.list()))
app.post('/api/notes', (req, res) => {
  if (typeof req.body.text !== 'string' || !req.body.text.trim()) return res.status(422).json({ error: 'text is required' })
  res.status(201).json(notes.insert({ text: req.body.text.trim() }))
})
app.delete('/api/notes/:id', (req, res) => {
  notes.remove(req.params.id)
  res.status(204).send()
})
app.get('/about', (req, res) => res.send('<!doctype html><title>About</title><p id="about">A notes app.</p><a id="home" href="/">Back</a>'))

export default app
