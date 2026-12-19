// The global rate limit counts the API and sign-in, never the site's own files.
const { test } = require('node:test')
const assert = require('node:assert')
const { isLimitedPath } = require('../src/rate-paths')

test('the API and sign-in are rate limited', () => {
  for (const p of ['/api', '/api/courses/tree', '/api/user/login', '/auth/google']) assert.ok(isLimitedPath(p), p)
})

test("the site's own files and pages are never counted", () => {
  for (const p of ['/', '/assets/index-abc123.js', '/assets/style.css', '/avatars/asha.svg', '/brand/ngmark-flat.svg', '/courses/os', '/version.json', '/apiary', '/sw.js']) {
    assert.ok(!isLimitedPath(p), p)
  }
})

const { limitKey, authKey } = require('../src/rate-paths')

test('a signed-in member is counted as themselves, not their shared address', () => {
  const a = limitKey({ ip: '49.36.1.2', session: { user: { username: 'asha' } } })
  const b = limitKey({ ip: '49.36.1.2', session: { user: { username: 'ravi' } } })
  assert.notStrictEqual(a, b, 'two members on one carrier address get their own counts')
  assert.strictEqual(a, limitKey({ ip: '10.0.0.9', session: { user: { username: 'asha' } } }), 'one member keeps one count on any network')
})

test('visitors are counted by address', () => {
  assert.strictEqual(limitKey({ ip: '49.36.1.2' }), limitKey({ ip: '49.36.1.2', session: {} }))
  assert.notStrictEqual(limitKey({ ip: '49.36.1.2' }), limitKey({ ip: '49.36.1.3' }))
})

test('sign-in attempts count per address and per account typed', () => {
  const ip = '49.36.1.2'
  assert.notStrictEqual(authKey({ ip, body: { username: 'asha' } }), authKey({ ip, body: { username: 'ravi' } }))
  assert.strictEqual(authKey({ ip, body: { username: 'Asha ' } }), authKey({ ip, body: { username: 'asha' } }), 'guessing one account stays limited')
  assert.ok(authKey({ ip }).startsWith('ip:'))
})
