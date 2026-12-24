/* IPv6 addresses, headers, tunnels and groups (client/src/motion/network/rules/ipv6.ts). */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isIPv6 } from 'node:net'
import { copies, fullIp6, HEADER4, HEADER6, multicastMac, parseIp6, shortIp6, tunnelMtu } from '../client/src/motion/network/rules/ipv6.ts'

test('addresses: the examples of RFC 5952 and the way back', () => {
  for (const [long, short] of [
    ['2001:db8:0:0:0:0:2:1', '2001:db8::2:1'],
    ['2001:db8:0:1:1:1:1:1', '2001:db8:0:1:1:1:1:1'], // one group of zeros is not shortened
    ['2001:0:0:1:0:0:0:1', '2001:0:0:1::1'], // the longest run
    ['2001:db8:0:0:1:0:0:1', '2001:db8::1:0:0:1'], // two equal runs: the first
    ['0:0:0:0:0:0:0:0', '::'],
    ['0:0:0:0:0:0:0:1', '::1'],
  ]) {
    assert.equal(shortIp6(parseIp6(long)), short)
    assert.deepEqual(parseIp6(short), parseIp6(long))
  }
  for (let i = 0; i < 500; i++) {
    const g = Array.from({ length: 8 }, (_, k) => ((i * 7919 + k * 104729) % 3 ? 0 : (i * 31 + k) % 65536))
    assert.ok(isIPv6(shortIp6(g)))
    assert.deepEqual(parseIp6(shortIp6(g)), g)
    assert.equal(fullIp6(g).length, 39)
  }
  for (const bad of ['1::2::3', '1:2:3', '12345::', 'g::1', '1:2:3:4:5:6:7:8:9', '']) assert.throws(() => parseIp6(bad))
})

test('headers, tunnels and groups', () => {
  const bits = (h) => h.reduce((s, f) => s + f.bits, 0)
  assert.equal(bits(HEADER4), 160)
  assert.equal(bits(HEADER6), 320)
  assert.equal(tunnelMtu(1500), 1480)
  assert.equal(multicastMac('224.129.1.5'), multicastMac('224.1.1.5')) // 32 groups share one address
  assert.equal(multicastMac('239.255.1.5'), '01:00:5e:7f:01:05')
  assert.throws(() => multicastMac('192.168.1.1'))
  assert.deepEqual(copies([['s', 'a', 'x'], ['s', 'a', 'y']]), { unicast: 4, multicast: 3 })
})
