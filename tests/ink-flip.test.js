// The flip (docs/redesign/07 phase 13): at the first boot after it ships the
// site switch goes to `on` for everyone, once. A later choice in Admin → Site
// (Off is the way back) survives every restart after that.
process.env.DB_PATH = ':memory:'
const test = require('node:test')
const assert = require('node:assert/strict')
const { run, initDb } = require('../src/db')

test('the flip turns Nexora Ink on once, then respects Admin → Site', async () => {
  await initDb()
  const site = require('../src/authz/site-settings')
  // Before the flip the live site showed Ink to staff only.
  await site.setSetting('ui_ink', 'staff', 'owner')
  assert.equal((await site.getSettings()).ui_ink, 'staff')

  assert.equal(await site.flipInkOnce(), true, 'the first boot flips')
  assert.equal((await site.getSettings()).ui_ink, 'on')

  // The owner turns it off again (the way back); a restart must not undo that.
  await site.setSetting('ui_ink', 'off', 'owner')
  assert.equal(await site.flipInkOnce(), false, 'later boots leave it alone')
  assert.equal((await site.getSettings()).ui_ink, 'off')
})

test('an unset or unknown value means on; staff and off are kept', async () => {
  const site = require('../src/authz/site-settings')
  await run("DELETE FROM site_settings WHERE key = 'ui_ink'")
  assert.equal((await site.getSettings()).ui_ink, 'on')
  await site.setSetting('ui_ink', 'purple', 'x')
  assert.equal((await site.getSettings()).ui_ink, 'on')
  await site.setSetting('ui_ink', 'staff', 'x')
  assert.equal((await site.getSettings()).ui_ink, 'staff')
})

test('the first paint always shows Ink (the only look since phase 13b) and forgets the old switch', () => {
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'client', 'index.html'), 'utf8')
  assert.match(html, /var ink = true;/)
  assert.doesNotMatch(html, /sessionStorage\.setItem\('nexora:ink'/, 'no ?ink=0 way back to the old look')
  for (const key of ['nexora:ink-site', 'nexora:ink-staff']) assert.match(html, new RegExp(`localStorage\\.removeItem\\('${key}'\\)`))
})

test('the client switch always answers Ink', async () => {
  const { inkOn } = await import(require('node:url').pathToFileURL(require('node:path').join(__dirname, '..', 'client', 'src', 'lib', 'ink.ts')).href)
  assert.equal(inkOn(), true)
})
