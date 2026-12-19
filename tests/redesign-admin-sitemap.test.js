// Admin → Site map under Nexora Ink (06 §F10): why an option is shut, state words, paths, search and the tree's rows.
const test = require('node:test')
const assert = require('node:assert/strict')

const load = () => import('../client/src/components/admin/console/ink/sitemap.ts')
const P = (id, o = {}) => ({ id, label: id[0].toUpperCase() + id.slice(1), parent: null, core: false, adminSection: false, pages: null, api: null, mode: 'visible', effective: 'visible', files: [], ...o })
const PARTS = [
  P('learn'),
  P('courses', { parent: 'learn', mode: 'staff', effective: 'staff' }),
  P('digital', { label: 'Digital Logic', parent: 'courses', effective: 'staff' }),
  P('gate'),
  P('social'),
  P('messages', { parent: 'social' }),
  P('admin', { core: true }),
]

test('an option more open than the part it sits in is shut, with the reason', async () => {
  const { shutReason } = await load()
  const parent = { label: 'Courses', effective: 'staff' }
  assert.equal(shutReason('visible', parent), "Courses is Staff, so this can't be Everyone.")
  assert.equal(shutReason('soon', parent), "Courses is Staff, so this can't be Coming soon.")
  assert.equal(shutReason('staff', parent), null)
  assert.equal(shutReason('hidden', parent), null)
  assert.equal(shutReason('visible', null), null)
})

test('state words', async () => {
  const { stateText } = await load()
  assert.equal(stateText({ core: true, adminSection: false, mode: 'visible', effective: 'visible' }, null), 'Always on')
  assert.equal(stateText({ core: false, adminSection: true, mode: 'hidden', effective: 'hidden' }, null), 'Owner only')
  assert.equal(stateText({ core: false, adminSection: false, mode: 'visible', effective: 'staff' }, { label: 'Courses', effective: 'staff' }), 'Staff, because Courses is')
  assert.equal(stateText({ core: false, adminSection: false, mode: 'soon', effective: 'soon' }, null), 'Coming soon')
})

test('readable paths', async () => {
  const { readablePaths } = await load()
  assert.equal(readablePaths('^/(learn/dsa|solve/learn)(/|$)'), '/learn/dsa, /solve/learn')
  assert.equal(readablePaths('^/admin/moderation(/|$)'), '/admin/moderation')
  assert.equal(readablePaths('^/social\\?tab=messages'), '/social · messages tab')
  assert.equal(readablePaths(null), null)
  assert.equal(readablePaths('^/$'), '/')
  assert.equal(readablePaths('^/(gate/notes(/|$)|courses/(?!dsa/)[^/]+/(?!skill(/|$))[^/?#]+/?$)'), '/gate/notes, /courses/*/*')
  assert.equal(readablePaths('^/(kit|engineering-(studio|design))(/|$)'), '/kit, /engineering-studio, /engineering-design')
  assert.equal(readablePaths('^/(nexus(/|$)|courses\\?(.*&)?view=ranks(&|$))'), '/nexus, /courses?view=ranks')
})

test('every top-level part of the server site map has an area, so none drops out of the tree', async () => {
  const { AREAS } = await load()
  const placed = new Set(AREAS.flatMap((a) => a.ids))
  const top = require('../src/sitemap').PARTS.filter((p) => !p.parent).map((p) => p.id)
  assert.deepEqual(top.filter((id) => !placed.has(id)), [])
  assert.deepEqual([...placed].filter((id) => !top.includes(id)), [])
})

test('search and "changed" keep the matches and the parts they sit in', async () => {
  const { keepSet } = await load()
  assert.equal(keepSet(PARTS, { q: '', changed: false }), null)
  assert.deepEqual([...keepSet(PARTS, { q: 'digital', changed: false })].sort(), ['courses', 'digital', 'learn'])
  assert.deepEqual([...keepSet(PARTS, { q: '', changed: true })].sort(), ['courses', 'learn'])
  assert.deepEqual([...keepSet(PARTS, { q: 'nothing', changed: false })], [])
})

test('the visible rows: areas in order, levels, folding, and a search opens what it shows', async () => {
  const { visibleRows, keepSet } = await load()
  const all = visibleRows(PARTS, { folded: new Set(), keep: null })
  assert.deepEqual(all.map((r) => `${r.part.id}:${r.level}`), ['learn:1', 'courses:2', 'digital:3', 'gate:1', 'social:1', 'messages:2', 'admin:1'])
  assert.deepEqual(all.filter((r) => r.areaStart).map((r) => r.area), ['Learning', 'Community', 'Admin'])
  assert.deepEqual(all.map((r) => r.index), [0, 1, 2, 3, 4, 5, 6])
  const folded = visibleRows(PARTS, { folded: new Set(['learn']), keep: null })
  assert.deepEqual(folded.map((r) => r.part.id), ['learn', 'gate', 'social', 'messages', 'admin'])
  assert.equal(folded[0].expanded, false)
  const searched = visibleRows(PARTS, { folded: new Set(['learn']), keep: keepSet(PARTS, { q: 'digital', changed: false }) })
  assert.deepEqual(searched.map((r) => r.part.id), ['learn', 'courses', 'digital'])
})

test('the row menu keeps every label inside a group (Base UI throws on a lone label, and the page fell over)', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '../client/src/components/admin/console/ink/SiteMapInk.tsx'), 'utf8')
  const labels = (src.match(/<DropdownMenuLabel>/g) || []).length
  assert.ok(labels > 0)
  assert.equal((src.match(/<DropdownMenuGroup>/g) || []).length, labels)
})
