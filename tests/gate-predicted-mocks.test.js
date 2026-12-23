// The predicted GATE 2027 papers (GATE → Tests → Predicted mocks): every file is
// a whole valid paper with checked solutions, no question is in two papers, and
// a whole mock is served, graded and reviewed like a past paper.
const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const express = require('express')

const root = path.join(__dirname, '..')
const DIR = path.join(root, 'src/gate/mocks')
const papers = fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')))
const { createGateRouter, loadGateBank } = require('../src/routes/gate')
const { subjects } = require('../src/gate/questions.json')

test('there are three best predictions and at least 100 full mocks', () => {
  assert.equal(papers.filter((p) => p.paper.kind === 'best').length, 3)
  assert.ok(papers.filter((p) => p.paper.kind === 'mock').length >= 100)
})

test('every paper passes the paper check and has the real shape', async () => {
  const { checkPaper } = await import('../scripts/gate/predicted/check-paper.mjs')
  for (const P of papers) {
    const id = P.paper.id
    assert.deepEqual(checkPaper(P, path.join(root, 'public/gate-fig')).errors, [], id)
    const n = (section, marks) => P.questions.filter((q) => q.section === section && q.marks === marks).length
    assert.deepEqual([n('ga', 1), n('ga', 2), n('cs', 1), n('cs', 2)], [5, 5, 25, 30], id)
    for (const q of P.questions) {
      assert.ok(q.subject !== 'legacy' && subjects.CSE[q.subject]?.topics[q.topic], `${q.id}: ${q.subject}/${q.topic}`)
      assert.ok(q.level >= 1 && q.level <= 5 && q.basis.why, q.id)
    }
  }
})

test('no question is in two papers, and none is outside the 2027 syllabus', () => {
  const seen = new Map()
  const OUT = /\b(UDP|ARP|ICMP|DHCP|OSI|SMTP|FTP|IPv6|SNMP|NP-?(complete|hard)|RSA|RAID|HDLC)\b/
  for (const P of papers) for (const q of P.questions) {
    const key = JSON.stringify([q.text, q.options.map((o) => o.t).sort(), q.figures[0]?.alt])
    assert.equal(seen.get(key), undefined, `${q.id} repeats ${seen.get(key)}`)
    seen.set(key, q.id)
    assert.doesNotMatch([q.text, ...q.options.map((o) => o.t)].join(' '), OUT, q.id)
  }
})

let server
let base
before(async () => {
  const app = express()
  app.use(express.json({ limit: '1mb' }))
  app.use(createGateRouter())
  await new Promise((done) => { server = app.listen(0, '127.0.0.1', done) })
  base = `http://127.0.0.1:${server.address().port}`
})
after(() => server?.close())

test('a whole mock is served without answers and graded by its key', async () => {
  const meta = await (await fetch(`${base}/api/gate/meta`)).json()
  assert.equal(meta.mocks.length, papers.length)
  assert.ok(!meta.papers.some((p) => p.id.startsWith('pred-')), 'mocks are never listed as past papers')
  for (const id of ['pred-2027-1', 'pred-2027-m001']) {
    const paper = await (await fetch(`${base}/api/gate/paper/${id}`)).json()
    assert.equal(paper.totalQuestions, 65)
    assert.equal(paper.totalMarks, 100)
    for (const q of paper.questions) assert.ok(!('answer' in q) && !('basis' in q) && !('tags' in q), q.id)
    const byId = loadGateBank().byId
    const responses = Object.fromEntries(paper.questions.map((q) => {
      const key = byId.get(q.id).answer
      return [q.id, q.type === 'MSQ' ? key.split('; ') : q.type === 'NAT' ? key.split(' to ')[0] : key]
    }))
    const r = await fetch(`${base}/api/gate/evaluate`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ paperId: id, responses }) })
    const result = await r.json()
    assert.equal(result.totalScore, 100, `${id}: the key scores full marks`)
    const sol = await (await fetch(`${base}/api/gate/questions/${id}-cs-1/solution`)).json()
    assert.ok(sol.ok && JSON.stringify(sol).includes('steps'))
  }
})
