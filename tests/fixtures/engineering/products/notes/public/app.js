// The page's code: it talks to the server with fetch.
const list = document.getElementById('list')
const status = document.getElementById('status')

async function load() {
  const res = await fetch('/api/notes')
  const notes = await res.json()
  list.replaceChildren(...notes.map((n) => Object.assign(document.createElement('li'), { textContent: n.text })))
  status.textContent = `${notes.length} note(s)`
}

document.getElementById('add').addEventListener('submit', async (e) => {
  e.preventDefault()
  e.stopPropagation()
  const text = document.getElementById('text').value
  const res = await fetch('/api/notes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text }) })
  status.textContent = res.status === 201 ? 'saved' : `error ${res.status}`
  await load()
})

load()
