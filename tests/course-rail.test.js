// The lesson sidebar of DSA, the programming languages and the AI courses
// (client/src/learn/ui/courseRail.ts): the whole course, in order, with the
// lesson you are in open, for every written lesson in every language. And the
// list of page ids its counts rest on is current.
const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')
const { createRequire } = require('node:module')
const { pathToFileURL } = require('node:url')

const ROOT = path.join(__dirname, '..')
const CLIENT = path.join(ROOT, 'client')
let server
let load

before(async () => {
  const { createServer } = await import(pathToFileURL(createRequire(path.join(CLIENT, 'package.json')).resolve('vite')).href)
  server = await createServer({ root: CLIENT, configFile: path.join(CLIENT, 'vite.config.ts'), server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' })
  load = (p) => server.ssrLoadModule(`/src/learn/${p}.ts`)
})
after(() => server?.close())

test('every written lesson is in its course’s sidebar once, open, inside the current chapter', async () => {
  const { courseRail } = await load('ui/courseRail')
  const { DSA_TOPICS } = await load('content/dsa/syllabus')
  const { AI_TOPICS } = await load('content/ai/registry')
  const { PL_TOPICS } = await load('content/languages/registry')
  const { PL_LANGS } = await load('content/languages/langs')
  const { TOPIC_PAGES } = await load('content/pages.gen')
  const pages = [{ to: '/here', title: 'Here', state: 'none', current: true }]
  const langs = PL_LANGS.map((l) => l.id)
  let seen = 0
  for (const t of [...DSA_TOPICS, ...AI_TOPICS, ...PL_TOPICS].filter((x) => x.load)) {
    assert.ok(TOPIC_PAGES[t.id], `${t.id} has its page ids`)
    const done = TOPIC_PAGES[t.id].split(' ').map((p) => `page:${t.id}/${p}`)
    for (const lang of t.id.startsWith('pl-') ? langs : ['python']) {
      const rail = courseRail(t.id, lang, done, pages)
      const open = rail.groups.flatMap((g) => g.rows).filter((r) => r.open)
      assert.equal(open.length, 1, `${t.id} (${lang}) is in the list once`)
      assert.equal(open[0].state, 'done', `${t.id} is done once its pages are read`)
      assert.deepEqual(rail.groups.filter((g) => g.current).length, 1, `${t.id}: one current chapter`)
      assert.equal(rail.done, 1, `${t.id}: one lesson done`)
      assert.ok(rail.at < rail.total, `${t.id}: its place is inside the course`)
      const links = rail.groups.flatMap((g) => g.rows).map((r) => r.to)
      assert.equal(new Set(links).size, links.length, `${t.id} (${lang}): no lesson twice`)
      seen++
    }
  }
  assert.ok(seen > 200)
})

test('the page ids behind the counts are current', async () => {
  await promisify(execFile)(process.execPath, [path.join(ROOT, 'scripts/learn/build-pages.mjs'), '--check'])
})
