// The project starts and serves its first page. Run with: npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from '../main.js'

test('the server starts and serves the first page', async () => {
  const server = createServer()
  await new Promise((resolve) => server.listen(0, resolve))
  try {
    const res = await fetch(`http://localhost:${server.address().port}/`)
    assert.equal(res.status, 200)
    assert.match(res.headers.get('content-type'), /text\/html/)
  } finally {
    server.close()
  }
})
