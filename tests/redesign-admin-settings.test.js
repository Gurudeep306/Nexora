// Admin → Settings under Nexora Ink (docs/redesign/06 §F9): the tabs, the
// site status and the calls that move it, the character count, the email
// status, and the clock in India for "Back by".
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const src = (p) => path.join(__dirname, '..', 'client', 'src', p)
const load = () => import(src('components/admin/console/ink/settings.ts'))
const site = (pm, banner, full) => ({ private_mode: { enabled: pm, message: 'Soon' }, maintenance: { enabled: banner, message: 'Slow', full } })

test('tabs: five, general by default', async () => {
  const { SETTINGS_TABS, tabFrom } = await load()
  assert.deepEqual(SETTINGS_TABS.map((t) => t.label), ['General', 'Access', 'Email', 'Appearance', 'Integrations'])
  assert.equal(tabFrom(null), 'general')
  assert.equal(tabFrom('email'), 'email')
  assert.equal(tabFrom('nope'), 'general')
})

test('site status: private wins, then the banner or the full page', async () => {
  const { siteStatus } = await load()
  assert.equal(siteStatus(site(false, false, false)), 'public')
  assert.equal(siteStatus(site(true, true, false)), 'private')
  assert.equal(siteStatus(site(false, true, false)), 'maintenance')
  assert.equal(siteStatus(site(false, false, true)), 'maintenance')
})

test('moving the status sends only the calls needed, keeping the saved texts', async () => {
  const { statusCalls } = await load()
  assert.deepEqual(statusCalls(site(false, false, false), 'private'), [{ path: '/api/admin/site/private-mode', body: { enabled: true, message: 'Soon' } }])
  assert.deepEqual(statusCalls(site(true, false, false), 'maintenance'), [
    { path: '/api/admin/site/private-mode', body: { enabled: false, message: 'Soon' } },
    { path: '/api/admin/site/maintenance', body: { enabled: true, message: 'Slow', full: false } },
  ])
  assert.deepEqual(statusCalls(site(false, true, true), 'public'), [{ path: '/api/admin/site/maintenance', body: { enabled: false, message: 'Slow', full: false } }])
  assert.deepEqual(statusCalls(site(false, false, false), 'public'), [])
  // Going private ends maintenance first, so the two never show together.
  assert.deepEqual(statusCalls(site(false, true, false), 'private').map((c) => c.path), ['/api/admin/site/maintenance', '/api/admin/site/private-mode'])
})

test('character count reads "67 of 280" and warns past 95%', async () => {
  const { charCount } = await load()
  assert.deepEqual(charCount(67, 280), { text: '67 of 280', warn: false })
  assert.equal(charCount(267, 280).warn, true)
})

test('email status in words', async () => {
  const { emailStatus } = await load()
  assert.equal(emailStatus(undefined).label, 'Off')
  assert.match(emailStatus({ provider: null, configured: false, keyLast4: '' }).line, /ask staff for a link/)
  assert.equal(emailStatus({ provider: 'brevo', configured: false, keyLast4: '' }).label, 'Not finished')
  assert.deepEqual(emailStatus({ provider: 'resend', configured: true, keyLast4: 'a1b2' }), { tone: 'ok', label: 'Working', line: 'Sending through Resend (key ending a1b2).' })
})

test('"Back by" is India time; the next such time is always ahead', async () => {
  const { istClock, nextIst, defaultBackBy } = await load()
  assert.equal(istClock('2026-12-17T04:30:00.000Z'), '10:00')
  const now = Date.parse('2026-12-17T04:30:00.000Z') // 10:00 IST
  assert.equal(nextIst('11:15', now), '2026-12-17T05:45:00.000Z')
  assert.equal(nextIst('09:00', now), '2026-12-18T03:30:00.000Z')
  assert.equal(defaultBackBy(now), '11:00')
})

test('the page: Ink under the switch; appearance sends only the mode change; no native select', () => {
  const page = fs.readFileSync(src('components/admin/console/ink/SettingsInk.tsx'), 'utf8')
  assert.match(page, /api\.put\('\/api\/admin\/site\/theme-config', \{ \.\.\.cfg, mode: m \}\)/)
  assert.match(page, /Members not on the invite list will see the Coming soon page/)
  assert.ok(!/<select/.test(page))
  const admin = fs.readFileSync(src('pages/AdminPage.tsx'), 'utf8')
  assert.match(admin, /current\?\.id === 'site' &&\s*\(ink \? \(\s*<SettingsInk \/>/)
})
