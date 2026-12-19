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
