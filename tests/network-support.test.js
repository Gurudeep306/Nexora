// ARP, DHCP and ICMP rules: the facts of the standards, and the past questions that rest on them.
const test = require('node:test')
const assert = require('node:assert/strict')

const load = () => import('../client/src/motion/network/rules/support.ts')
const laptop = { name: 'Laptop', ip: '192.168.1.10', mac: '02:00:00:00:00:0a', length: 24, gateway: '192.168.1.1' }
const phone = { name: 'Phone', ip: '192.168.1.11', mac: '02:00:00:00:00:0b' }
const router = { name: 'Home router', ip: '192.168.1.1', mac: '02:00:00:00:01:01' }

test('a near host is asked for itself, a far one through the gateway', async () => {
  const { nextHop } = await load()
  assert.deepEqual([nextHop(laptop, '192.168.1.11').ask, nextHop(laptop, '198.51.100.80').ask], ['192.168.1.11', '192.168.1.1'])
  assert.throws(() => nextHop({ ...laptop, gateway: undefined }, '198.51.100.80'), /no gateway/)
})

test('ARP: the request goes to everybody, the reply to one, and only the two learn a new pair', async () => {
  const S = await load()
  const ask = S.arpRequest(laptop, router.ip)
  assert.equal(ask.to, S.BROADCAST_MAC)
  assert.equal(S.arpBytes(ask.arp).length, 28)
  assert.equal(Buffer.from(S.arpBytes(ask.arp)).toString('hex'), '00010800060400010200' + '0000000a' + 'c0a8010a' + '000000000000' + 'c0a80101')
  const other = S.arpReceive(phone, {}, ask.arp)
  assert.deepEqual(other, { cache: {}, answer: null })
  assert.deepEqual(S.arpReceive(phone, { [laptop.ip]: 'old' }, ask.arp).cache, { [laptop.ip]: laptop.mac })
  const owner = S.arpReceive(router, {}, ask.arp)
  assert.deepEqual(owner.cache, { [laptop.ip]: laptop.mac })
  assert.equal(owner.answer.to, laptop.mac)
  const back = S.arpReceive(laptop, {}, owner.answer.arp)
  assert.deepEqual(back, { cache: { [router.ip]: router.mac }, answer: null })
})

test('DHCP: four messages, the Request is broadcast and names one server', async () => {
  const { dhcpExchange, leaseState } = await load()
  const servers = [{ ...router, offers: '192.168.1.10' }, { name: 'Second', ip: '192.168.1.2', mac: '02:00:00:00:01:09', offers: '192.168.1.77' }]
  const run = dhcpExchange({ name: 'Laptop', mac: laptop.mac }, servers)
  assert.deepEqual(run.map((m) => m.type), ['Discover', 'Offer', 'Offer', 'Request', 'Ack'])
  for (const m of run) {
    const up = m.type === 'Discover' || m.type === 'Request'
    assert.deepEqual([m.sourcePort, m.targetPort], up ? [68, 67] : [67, 68])
    assert.equal(m.target, up ? '255.255.255.255' : m.address)
    if (up) assert.equal(m.source, '0.0.0.0')
  }
  assert.equal(run[3].server, '192.168.1.1')
  assert.ok(dhcpExchange({ name: 'Laptop', mac: laptop.mac }, servers, true).every((m) => m.target === '255.255.255.255'))
  assert.deepEqual([3.9, 4, 7, 8].map((h) => leaseState(h, 8)), ['bound', 'renewing', 'rebinding', 'expired'])
})

test('ICMP: who reports what, traceroute, the smallest MTU, and when to be silent', async () => {
  const S = await load()
  const path = [{ name: 'Home', ip: '192.168.1.1' }, { name: 'R1', ip: '203.0.113.1' }, { name: 'R2', ip: '203.0.113.130', mtu: 1400 }, { name: 'Server', ip: '198.51.100.80', mtu: 700 }]
  const p = { ttl: 64, size: 60, dontFragment: false }
  // GATE IT 2006 Q69: a closed UDP port brings ICMP, a closed TCP port a reset.
  assert.equal(S.sendAlong(path, { ...p, carries: 'udp' }).sent.name, 'Port unreachable')
  const tcp = S.sendAlong(path, { ...p, carries: 'tcp' })
  assert.deepEqual([tcp.sent, tcp.tcpReset], [null, true])
  assert.equal(S.sendAlong(path, { ...p, carries: 'udp', portOpen: true }).sent, null)
  const trace = S.traceroute(path)
  assert.deepEqual(trace.map((x) => [x.by.name, x.sent.type]), [['Home', 11], ['R1', 11], ['R2', 11], ['Server', 3]])
  assert.equal(S.traceroute(path, 'ping').at(-1).sent.type, 0)
  // A TTL equal to the number of routers still dies at the last one.
  assert.equal(S.sendAlong(path, { ...p, ttl: 3, carries: 'ping' }).by.name, 'R2')
  assert.equal(S.sendAlong(path, { ...p, ttl: 4, carries: 'ping' }).sent.name, 'Echo reply')
  assert.deepEqual(S.pathMtu(path).map((x) => [x.size, x.refusedBy?.name ?? null]), [[1500, 'R1'], [1400, 'R2'], [700, null]])
  assert.equal(S.sendAlong(path, { ...p, size: 1500, carries: 'ping' }).sent.name, 'Echo reply')
  assert.ok(S.icmpSilence({ icmpError: true }) && S.icmpSilence({ broadcast: true }) && S.icmpSilence({ offset: 185 }))
  assert.equal(S.icmpSilence({ offset: 0 }), null)
})
