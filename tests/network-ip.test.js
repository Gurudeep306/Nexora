// The IPv4 rules that the networking animations run on, against the Python the lessons are proved with.
const test = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const { execFileSync } = require('node:child_process')

const ROOT = path.join(__dirname, '..')
const load = () => import('../client/src/motion/network/rules/ip.ts')

const PYTHON = `
import json, random, sys
sys.path.insert(0, "content/gate-notes/_checks/cn")
from _lib_ip import *
r = random.Random(11)
ip = lambda: dot(r.getrandbits(32))
out = dict(nets=[], covers=[], routes=[], frags=[], heads=[], joins=[])
for _ in range(400):
    a, n = ip(), r.randrange(33)
    first = num(net(a, n))
    out["nets"].append([a, n, dot(first), dot(first + 2 ** (32 - n) - 1), dot(mask(n))])
    s = r.randrange(2 ** 32 - 5000); e = s + r.randrange(5000)
    out["covers"].append([s, e, cover(s, e)])
    base = r.getrandbits(32) & mask(16)
    table = {}
    for i in range(r.randrange(1, 7)):
        k = r.randrange(16, 29)
        table[f"{dot((base | r.getrandbits(16)) & mask(k))}/{k}"] = f"R{i}"
    table = list(table.items())
    to = dot(base | r.getrandbits(16))
    out["routes"].append([table, to, forward(table, to)])
    out["joins"].append([[p for p, _ in table], aggregate([p for p, _ in table])])
    total, mtus = r.randrange(21, 9000), [r.randrange(68, 1600) for _ in range(r.randrange(1, 4))]
    out["frags"].append([total, mtus, [[p.total, p.more, p.offset] for p in along(total, mtus)]])
    h = [r.randrange(20, 65536), r.randrange(65536), r.randrange(4), r.randrange(8192), r.randrange(1, 256), r.randrange(256), ip(), ip()]
    out["heads"].append([h, header(*h)])
print(json.dumps(out))
`

test('addresses, blocks, routes, fragments and checksums agree with the proofs', async () => {
  const ipv4 = await load()
  const facts = JSON.parse(execFileSync('python3', ['-B', '-c', PYTHON], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }))
  const { parseIp, showIp, parseBlock, showBlock } = ipv4
  for (const [a, n, first, last, mask] of facts.nets) {
    assert.equal(showIp(ipv4.networkOf(parseIp(a), n)), first)
    assert.equal(showIp(ipv4.broadcastOf(parseIp(a), n)), last)
    assert.equal(showIp(ipv4.maskOf(n)), mask)
    assert.equal(ipv4.maskLength(parseIp(mask)), n)
  }
  for (const [s, e, blocks] of facts.covers) assert.deepEqual(ipv4.cover(s, e).map(showBlock), blocks)
  for (const [table, to, hop] of facts.routes) {
    const routes = table.map(([p, h]) => ({ block: parseBlock(p), hop: h }))
    assert.equal(routes[ipv4.lookUp(routes, parseIp(to)).winner]?.hop ?? null, hop)
  }
  for (const [blocks, joined] of facts.joins) assert.deepEqual(ipv4.aggregate(blocks.map(parseBlock)).map(showBlock), joined)
  for (const [total, mtus, rows] of facts.frags) {
    const pieces = ipv4.fragmentAlong(total, mtus)
    assert.deepEqual(pieces.map((p) => [ipv4.pieceTotal(p), Number(p.more), ipv4.pieceOffset(p)]), rows)
    assert.deepEqual(ipv4.reassembly([...pieces].reverse()), { size: total - 20, holes: [], complete: true })
    if (pieces.length > 1) assert.equal(ipv4.reassembly(pieces.slice(1)).complete, false)
  }
  for (const [[total, id, flags, offset, ttl, protocol, source, target], words] of facts.heads) {
    const h = { total, id, dontFragment: flags >= 2, moreFragments: flags % 2 === 1, offset, ttl, protocol, source: parseIp(source), target: parseIp(target) }
    assert.deepEqual(ipv4.headerWords(h), words)
    const next = ipv4.headerWords({ ...h, ttl: ttl - 1 })
    const updated = ipv4.checksumAfter(words[5], words[4], next[4])
    assert.equal(ipv4.onesSum([...next.slice(0, 5), updated, ...next.slice(6)]), 0xffff)
  }
})

test('subnets of different sizes, and input that is refused in plain words', async () => {
  const { planSubnets, parseBlock, showBlock, parseIp, maskLength, fragmentAlong } = await load()
  const needs = [{ name: 'Link', hosts: 2 }, { name: 'Office', hosts: 50 }, { name: 'Labs', hosts: 100 }, { name: 'Library', hosts: 25 }]
  assert.deepEqual(planSubnets(parseBlock('198.51.100.0/24'), needs).map((s) => showBlock(s.block)),
    ['198.51.100.0/25', '198.51.100.128/26', '198.51.100.192/27', '198.51.100.224/30'])
  assert.throws(() => planSubnets(parseBlock('198.51.100.0/25'), needs), /too small/)
  assert.throws(() => parseBlock('12.20.164.0/20'), /host bits set.*12\.20\.160\.0/)
  assert.throws(() => parseIp('10.0.0.256'), /four numbers/)
  assert.throws(() => maskLength(parseIp('255.255.31.0')), /ones/)
  assert.throws(() => fragmentAlong(100, [27]), /no room/)
})

test('a NAT keeps two laptops with the same port apart', async () => {
  const { natOut, natIn } = await load()
  const out = (source) => ({ source, sourcePort: 5000, target: '198.51.100.80', targetPort: 443 })
  const a = natOut([], out('192.168.10.37'), '203.0.113.9', 40001)
  const b = natOut(a.rows, out('192.168.10.38'), '203.0.113.9', 40001)
  assert.deepEqual([a.flow.sourcePort, b.flow.sourcePort], [40001, 40002])
  assert.equal(natOut(b.rows, out('192.168.10.37'), '203.0.113.9', 40001).rows.length, 2)
  const reply = (targetPort) => ({ source: '198.51.100.80', sourcePort: 443, target: '203.0.113.9', targetPort })
  assert.deepEqual(natIn(b.rows, reply(40002)).flow, { ...reply(40002), target: '192.168.10.38', targetPort: 5000 })
  assert.equal(natIn(b.rows, reply(41000)), null)
})
