// Admin on phones and the desktop dashboard (lane P-B, docs/redesign/polish/research/admin.md).
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const read = (p) => fs.readFileSync(path.join(__dirname, '..', 'client', 'src', p), 'utf8')

test('the dashboard says what its numbers are: "last 30 days" counts are the 30-day sums', () => {
  const s = read('components/admin/console/ink/DashboardInk.tsx')
  assert.match(s, /label: 'Code judged', value: sum\(data\.series\.submissions\), foot: 'last 30 days'/)
  assert.match(s, /label: 'GATE answers', value: sum\(data\.series\.gate\), foot: 'last 30 days'/)
  assert.doesNotMatch(s, /t\.submissions/, 'the all-time count is never shown as 30 days')
  // Every card is a toggle for the chart, and its sparkline can't take focus.
  assert.match(s, /aria-pressed=\{pick === m\.id\}/)
  // The sparkline is the kit's plain SVG with no label, so it is hidden from screen readers and holds no focusable part.
  assert.match(s, /<Sparkline values=\{m\.series\} width=\{\d+\} height=\{\d+\} \/>/)
  // Find a member opens Users with the search filled.
  assert.match(s, /\$\{adminPath\('users'\)\}\?q=\$\{encodeURIComponent\(v\)\}/)
  const css = read('components/admin/console/ink/dashboard-ink.css')
  assert.match(css, /\.adi \{ display: grid; grid-template-columns: minmax\(0, 1fr\);/, 'the column never grows past a phone')
})

test('on phones the Live comparison is one card per service, and runners and sources show their status under the name', () => {
  const live = read('components/admin/console/ink/LiveInk.tsx')
  assert.match(live, /<ul className="lvk-cards">/)
  assert.match(read('components/admin/console/ink/lvk-ink.css'), /max-width: 767\.98px\) \{\n  :root\[data-ui='ink'\] \.lvk-wide \{ display: none; \}/)
  for (const [file, css, k] of [
    ['RunnersInk.tsx', 'runners-ink.css', 'rni'],
    ['SourcesInk.tsx', 'sources-ink.css', 'spi'],
  ]) {
    assert.match(read(`components/admin/console/ink/${file}`), new RegExp(`<span className="${k}-phone">`))
    assert.match(read(`components/admin/console/ink/${css}`), new RegExp(`\\.${k}-table \\.${k}-statcol \\{ display: none; \\}`))
  }
})

test('the admin console has one look: no old sections left', () => {
  const page = read('pages/AdminPage.tsx')
  assert.doesNotMatch(page, /useInk|ink \?|AdminShell|Section \/>/)
  for (const f of ['OverviewSection', 'UsersSection', 'SiteSection', 'AiSection', 'LiveSection', 'SystemSection', 'AuditSection'])
    assert.ok(!fs.existsSync(path.join(__dirname, '..', 'client', 'src', 'components', 'admin', `${f}.tsx`)), `${f} is deleted`)
})
