// The addressing figures: every step is short and gives a reason, every number on the picture is true, and any sensible
// input either draws or is refused in a plain sentence.
const test = require('node:test')
const assert = require('node:assert/strict')

const rules = () => import('../client/src/motion/network/rules/ip.ts')
const load = (f) => import(`../client/src/motion/network/ip/${f}.ts`)

/** The panel with this id on a step; the last step when none is given. */
const panel = (l, kind, i = -1) => l.panels.at(i).find((p) => p.kind === kind)
const text = (row) => row.cells.map((c) => c.v).join('')

/** What must hold for any lesson of these pictures. */
function sound(l, at) {
  assert.equal(l.panels.length, l.frames.length, at)
  assert.ok(l.frames.length >= 2 && l.frames.length <= 14, `${at}: ${l.frames.length} steps`)
  for (const { note } of l.frames) {
    assert.ok(note.title && note.title.length <= 60, `${at}: title “${note.title}”`)
    assert.ok(note.text && note.text.length <= 260, `${at}: “${note.title}” has ${note.text?.length} characters`)
    assert.doesNotMatch(`${note.title} ${note.text} ${note.result ?? ''}`, /undefined|NaN|Infinity/, at)
  }
  const shape = (ps) => ps.map((p) => `${p.id}:${p.kind}:${p.kind === 'line' ? p.rows.map((r) => r.id).join() : ''}`).join(' ')
  for (const ps of l.panels) {
    assert.equal(shape(ps), shape(l.panels[0]), `${at}: a panel, or a row of a line, appears or goes, so the page would move`)
    for (const p of ps) {
      if (p.kind === 'table') for (const r of p.rows) assert.equal(r.cells.length, p.cols.length, at)
      if (p.kind === 'map') {
        const ids = new Set(p.nodes.map((n) => n.id))
        assert.equal(ids.size, p.nodes.length, at)
        for (const k of p.packets ?? []) for (const x of [Array.isArray(k.at) ? k.at.slice(0, 2) : k.at, k.via ?? []].flat()) assert.ok(ids.has(x), `${at}: ${k.id} is at ${x}`)
      }
      if (p.kind !== 'line') continue
      for (const r of p.rows) {
        const bars = [...r.bars].sort((a, b) => a.from - b.from)
        assert.equal(new Set(bars.map((b) => b.id)).size, bars.length, `${at}: two bars with one id`)
        bars.forEach((b, i) => {
          assert.ok(b.from >= 0 && b.to <= p.max && b.from < b.to, `${at}: ${b.id} leaves the line`)
          if (i) assert.ok(b.from >= bars[i - 1].to, `${at}: ${bars[i - 1].id} and ${b.id} overlap`)
        })
      }
    }
  }
}
const random = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647

test('the mask and same-network figures are right for every edge', async () => {
  const [P, I] = await Promise.all([load('addressing'), rules()])
  const r = random(5)
  const ip = () => I.showIp(Math.floor(r() * 2 ** 32))
  for (let length = 1; length <= 30; length++) {
    const [a, b] = [ip(), I.showIp((I.parseIp(ip()) & 0xffff) >>> 0)]
    const l = P.maskLesson(a, length)
    sound(l, `${a}/${length}`)
    const rows = panel(l, 'bits').rows
    assert.equal(text(rows[2]), I.ipBits(I.networkOf(I.parseIp(a), length)))
    assert.equal(text(rows[3]), text(rows[2]).slice(0, length) + '1'.repeat(32 - length))
    for (const c of [b, I.showIp((I.parseIp(a) ^ 5) >>> 0)]) {
      const s = P.sameLesson(a, c, length)
      sound(s, `${a} ${c} /${length}`)
      assert.equal(s.frames.at(-1).note.result.startsWith('the same'), I.networkOf(I.parseIp(a), length) === I.networkOf(I.parseIp(c), length))
    }
  }
})

test('blocks: valid or not, shared, joined, and ranges', async () => {
  const [P, I] = await Promise.all([load('addressing'), rules()])
  const said = (block) => {
    const l = P.alignLesson('202.61.0.0/17', block)
    sound(l, block)
    return l.frames.at(-1).note.result === 'valid'
  }
  // GATE 2020: II and III, not I and IV.
  assert.deepEqual(['84', '104', '64', '144'].map((x) => said(`202.61.${x}.0/21`)), [false, true, true, false])
  for (let x = 0; x < 256; x += 3) for (const length of [17, 18, 20, 22, 24, 27]) assert.equal(said(`202.61.${x}.0/${length}`), x < 128 && (x * 256) % 2 ** (32 - length) === 0)

  const needs = P.readNeeds('Labs 100\nOffice 50\nLibrary 25\nLink 2')
  const best = P.shareLesson('198.51.100.0/24', needs, 'largest')
  const worst = P.shareLesson('198.51.100.0/24', needs, 'smallest')
  sound(best, 'largest first')
  sound(worst, 'smallest first')
  assert.deepEqual(panel(best, 'table').rows.map((x) => x.cells[2]), ['198.51.100.0/25', '198.51.100.128/26', '198.51.100.192/27', '198.51.100.224/30'])
  assert.ok(!panel(best, 'line').rows[1].bars.some((b) => b.tone === 'gone') && panel(worst, 'line').rows[1].bars.some((b) => b.tone === 'gone'))

  const r = random(9)
  for (let i = 0; i < 300; i++) {
    const blocks = [...new Set(Array.from({ length: 2 + Math.floor(r() * 7) }, () => {
      const length = 21 + Math.floor(r() * 4)
      return I.showBlock({ first: I.networkOf(I.parseIp('12.20.160.0') + Math.floor(r() * 4096), length), length })
    }))]
    if (blocks.length < 2) continue
    const l = P.joinLesson(blocks)
    sound(l, blocks.join())
    assert.equal(l.frames.at(-1).note.result, I.aggregate(blocks.map(I.parseBlock)).map(I.showBlock).join(', '), blocks.join())
    const from = Math.floor(r() * 200), to = from + Math.floor(r() * 55)
    const s = P.rangeLesson(`198.51.100.${from}`, `198.51.100.${to}`)
    sound(s, `${from} to ${to}`)
  }
})

test('routes: the winner and what each route owns, by counting every address', async () => {
  const [P, I] = await Promise.all([load('addressing'), rules()])
  const r = random(21)
  for (let i = 0; i < 60; i++) {
    const table = [...new Set(Array.from({ length: 2 + Math.floor(r() * 5) }, () => {
      const length = 22 + Math.floor(r() * 7)
      return I.showBlock({ first: I.networkOf(I.parseIp('10.1.0.0') + Math.floor(r() * 4096), length), length })
    }))].map((b, j) => `${b} R${j}`)
    if (i % 2) table.push('default R9')
    if (table.length < 2) continue
    const routes = P.readRoutes(table.join('\n'))
    const address = I.showIp(I.parseIp('10.1.0.0') + Math.floor(r() * 4096))
    const l = P.routeLesson(routes, address)
    sound(l, `${table.join('; ')} for ${address}`)
    const w = I.lookUp(routes, I.parseIp(address)).winner
    assert.equal(l.frames.at(-1).note.result, w < 0 ? undefined : `${address} goes to ${routes[w].hop}`)
    const owns = {}
    for (let a = 0; a < 4096; a++) {
      const x = I.lookUp(routes, I.parseIp('10.1.0.0') + a).winner
      if (x >= 0) owns[routes[x].hop] = (owns[routes[x].hop] ?? 0) + 1
    }
    for (const { cells } of panel(l, 'table').rows) if (cells[0] !== 'default') assert.equal(cells[3], (owns[cells[1]] ?? 0).toLocaleString('en-US'), table.join('; '))
  }
})

test('cutting and joining: the table is what the routers send', async () => {
  const [P, I] = await Promise.all([load('addressing'), rules()])
  let drawn = 0
  for (let total = 21; total < 9000; total += 97)
    for (const mtus of [[576], [1500], [1400, 700], [1006, 1500, 576]]) {
      const pieces = I.fragmentAlong(total, mtus)
      if (pieces.length > P.PIECES) {
        assert.throws(() => P.cutLesson(total, mtus), /pieces/)
        continue
      }
      // More than 14 steps are refused; the test below keeps every figure of the lessons under that.
      let l
      try {
        l = P.cutLesson(total, mtus)
      } catch (e) {
        assert.match(e.message, /too many steps/)
        continue
      }
      sound(l, `${total} over ${mtus}`)
      const cells = panel(l, 'table').rows.map((x) => x.cells.slice(1).map((c) => Number(c.replace(/,/g, ''))))
      assert.deepEqual(cells, pieces.map((p) => [I.pieceTotal(p), Number(p.more), I.pieceOffset(p)]))
      drawn++
    }
  assert.ok(drawn > 200)
  for (const lost of [false, true]) sound(P.joinPiecesLesson(3820, 1020, lost), `lost: ${lost}`)
})

test('every figure file of chapters 7 and 8 runs on everything it offers', async () => {
  const fs = require('node:fs')
  const path = require('node:path')
  const { offered } = await import('../client/src/motion/compiler/view.ts')
  const dir = path.join(__dirname, '../content/gate-notes/cn/machines')
  const files = fs.readdirSync(dir).filter((f) => /^cn-0[78]-/.test(f))
  assert.ok(files.length > 50)
  for (const f of files) {
    const spec = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
    if (spec.acts) {
      for (const a of spec.acts) assert.ok(files.includes(`${a}.json`), `${f}: no act ${a}`)
      continue
    }
    const [file, name] = spec.view.split('/')
    const v = (await import(`../client/src/motion/network/views/${file}.ts`)).views[name]
    assert.ok(v, `${f}: no view ${spec.view}`)
    if (v.task) {
      const task = v.task(spec.data)
      assert.ok(task.check(task.answer).ok && !task.check({}).ok, f)
    } else for (const input of offered(v.controls?.(spec.data) ?? [])) sound(v.make(spec.data, input), `${f} ${JSON.stringify(input)}`)
  }
})

test('making an address: octets, host patterns, needs and hands', async () => {
  const [M, S, I] = await Promise.all([load('making'), load('spaces'), rules()])
  for (let x = 0; x < 256; x++) {
    const l = M.toBitsLesson(x)
    sound(l, `${x}`)
    assert.equal(parseInt(text(panel(l, 'bits').rows[0]), 2), x)
  }
  for (const h of [2, 3, 4]) assert.equal(panel(M.patternsLesson(h), 'bits').rows.length, 2 ** h)
  const r = random(33)
  for (let i = 0; i < 200; i++) {
    const hosts = 2 + Math.floor(r() * 59000)
    const l = M.needLesson(hosts)
    sound(l, `${hosts} hosts`)
    const length = Number(l.frames.at(-1).note.result.match(/^\/(\d+)/)[1])
    assert.ok(I.usableHosts(length) >= hosts && (length === 30 || I.usableHosts(length + 1) < hosts), `${hosts}`)
    const a = Math.floor(r() * 2 ** 32), at = I.broadcastOf(a, 10 + Math.floor(r() * 21))
    const fits = S.masksFor(at)
    for (let p = 0; p <= 30; p++) assert.equal(fits.includes(p), I.broadcastOf(at, p) === at, I.showIp(at))
    sound(S.specialLesson(I.showIp(a)), I.showIp(a))
    sound(S.classLesson(I.showIp(a)), I.showIp(a))
  }
  assert.throws(() => M.handsLesson([{ by: 'A', to: 'B', block: '10.0.0.0/8', why: '' }, { by: 'B', to: 'C', block: '11.0.0.0/16', why: '' }]), /does not lie inside/)
})
