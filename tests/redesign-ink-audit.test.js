// Fixes from the site-wide Ink audit (2026-12): things a member noticed on
// real pages, held here so they don't come back.
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const read = (p) => fs.readFileSync(path.join(__dirname, '..', 'client', 'src', p), 'utf8')

test('a profile under Ink keeps Posts, Message, Mute, Block and Report', () => {
  const s = read('pages/ink/ProfileInk.tsx')
  // The Posts tab (it carries the post count) and the tab links built from each id.
  assert.match(s, /\{ id: 'posts', label: `Posts/, 'Posts tab')
  assert.match(s, /to=\{`\?tab=\$\{t\.id\}`\}/, 'tabs link to ?tab=<id>')
  assert.match(s, /\/api\/social\/users\/\$\{encodeURIComponent\(username\)\}\/posts/, 'Posts come from the member’s own list')
  assert.match(s, /tab=messages&peer=\$\{encodeURIComponent\(p\.username\)\}/, 'Message opens a chat with them')
  assert.match(s, /'Unmute' : 'Mute'/, 'Mute')
  assert.match(s, /'Unblock' : 'Block'/, 'Block')
  assert.match(s, /<ConfirmDialog[\s\S]*?title=\{`Block @\$\{p\.username\}\?`\}/, 'Block asks first')
  assert.match(s, /<ReportDialog[^\n]*contentType="profile"/, 'Report profile')
  // Errors answer inline, not in a toast (00-decisions).
  assert.doesNotMatch(s, /toast\./)
  // The edit and share sheets unmount as they close: focus goes back to the button.
  assert.match(s, /opener\.current\?\.focus\(\)/)
})

test('the phone top bar names the place only when it fits whole', () => {
  const nav = read('lib/backNav.ts')
  const body = nav.match(/export function shortPlace\(label: string\) \{([\s\S]*?)\n\}/)
  assert.ok(body, 'shortPlace exists')
  const shortPlace = new Function('label', body[1])
  assert.equal(shortPlace('Back to the DSA course'), 'DSA course')
  assert.equal(shortPlace('Back to practice'), 'Practice')
  assert.equal(shortPlace('Back to @asha'), '@asha')
  const bar = read('components/shell/PhoneTopBar.tsx')
  // Never half a word ("‹ S"): the arrow alone, named by aria-label, when the name doesn't fit.
  assert.match(bar, /showPlace && <span className="tb-back-label">/)
  assert.match(bar, /aria-label=\{back\.label\}/)
})

test('GATE past questions by subject fit a phone', () => {
  // One row per subject since the sweep (2026-12-19): the text column can shrink, and on a phone the
  // actions drop under the name instead of squeezing it.
  const css = read('pages/gate/ink/pyqs-ink.css')
  assert.match(css, /\.pqr \{ display: grid; grid-template-columns: 40px minmax\(0, 1fr\) auto;/)
  assert.match(css, /\.pqr-acts \{ grid-column: 2; \}/)
})

test('GATE home previews the question of the day as it really reads, never as raw markup', () => {
  // A plain-text preview turned matrices into "bmatrix2&0&…" (found 2026-12-19); the preview now renders
  // the question with the same Markdown + KaTeX as the question page, clipped to a few lines.
  const s = read('pages/gate/ink/GateHomeInk.tsx')
  assert.match(s, /<div className="ghi-daily-stem ghi-daily-md">\s*<Markdown md=\{q\.text\} \/>/)
  assert.match(read('pages/gate/ink/gate-home-ink.css'), /\.ghi-daily-md \{ max-block-size: 9\.5em; overflow: hidden; \}/)
})

test('pages that have nothing to act on hide the action', () => {
  assert.match(read('pages/problems/ProblemsInk.tsx'), /emptyCatalogue \? undefined :/)
  assert.match(read('pages/saved/SavedPageInk.tsx'), /\(total > 0 \|\| draft\) &&/)
  // Messages hides the page header to fit the chat, but the page keeps its one h1.
  assert.match(read('pages/social/SocialPageInk.tsx'), /tab === 'messages' && <h1 className="sr-only">Messages<\/h1>/)
})

// The last full-site pass (2026-12-18).
test('Staff access has one "Add staff member" and a quiet Access header', () => {
  const s = read('components/admin/console/ink/StaffInk.tsx')
  assert.equal((s.match(/Add staff member</g) || []).length, 1, 'only the header button')
  const css = read('components/admin/console/ink/staff-ink.css')
  assert.match(css, /td\.sti-c-access \{ color: var\(--text\); \}/)
  assert.doesNotMatch(css, /\.sti-c-access \{[^}]*!important/)
})

// One ladder (owner, 2026-12-18): what was counted as skills is counted as lessons.
test('GATE Lessons counts lessons as done of total', () => {
  assert.match(read('pages/gate/ink/GateLessonsInk.tsx'), /`\$\{r\.finished\} \/ \$\{r\.total\} lessons`/)
})

test('Settings never reopens Danger zone by itself', () => {
  const s = read('pages/settings/SettingsInk.tsx')
  assert.match(s, /page && page !== 'danger'/)
  assert.match(s, /last && last !== 'danger' && PAGE_IDS\.has\(last\)/)
})

test('phone GATE pages: whole words in question tables, one-line action bar', () => {
  assert.match(read('components/question/question.css'), /\.qc-text \.md-table-wrap :is\(th, td\) \{\s*overflow-wrap: normal;/)
  const css = read('gate/ink/gate-ink.css')
  assert.match(css, /\.gfi-actionbar > \* \{ flex: 1; min-inline-size: 0; \}/)
  assert.match(css, /\.gfi-label \{[^}]*text-overflow: ellipsis/)
  assert.match(read('pages/gate/ink/pyqs-ink.css'), /\.pqi-primary \{\s*display: inline-flex; align-items: center; justify-content: center;/)
})

test('the editor preview measures again once its font arrives', () => {
  assert.match(read('pages/settings/EditorPreview.tsx'), /document\.fonts\?\.ready\.then\(\(\) => view\.requestMeasure\(\)\)/)
})

test('Engineering hub pages have no in-page Back under Ink', () => {
  for (const f of ['LabsPage', 'InterviewPage', 'ModulePage']) {
    assert.match(read(`pages/engineering/hub/${f}.tsx`), /\{!ink && \(\s*<div>\s*<BackButton \/>/, f)
  }
})
