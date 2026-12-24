"""The rules and the worked numbers of docs/gate/cn/parts/ip-and-support.md, each tested by brute force."""
import itertools
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib_ip import (Nat, Piece, aggregate, along, block, checksum_after, cover, dot, forward, fragment, header, inside,  # noqa: E402
                     mask, net, num, ones_sum, overlap, reassemble, usable, vlsm)

rnd = random.Random(7)
PLAN = open("docs/gate/cn/parts/ip-and-support.md", encoding="utf-8").read()


def told(*texts):
    """The plan shows exactly these numbers."""
    for t in texts:
        assert str(t) in PLAN, f"not in the plan: {t}"


# Header: why 8, why 60, the checksum, the update at a router.
assert 2**16 // 2**13 == 8 and 15 * 4 == 60
w = header(84, 0x1C46, 2, 0, 64, 1, "192.168.10.37", "203.0.113.5")
assert ones_sum(w) == 0xFFFF
v = header(84, 0x1C46, 2, 0, 63, 1, "192.168.10.37", "203.0.113.5")
assert checksum_after(w[5], w[4], v[4]) == v[5] == ones_sum([w[5], 0x0100])
told(" ".join(f"{x:04x}" for x in w), f"`{w[5]:04x}`", f"`{v[5]:04x}`")
for _ in range(20000):
    a = header(rnd.randrange(20, 65536), rnd.randrange(65536), rnd.randrange(4), rnd.randrange(8192), rnd.randrange(2, 256), 6, dot(rnd.getrandbits(32)), dot(rnd.getrandbits(32)))
    b = a[:]
    b[4] -= 0x100
    b[5] = checksum_after(a[5], a[4], b[4])
    assert ones_sum(b) == 0xFFFF
told(f"{2**16 / (100e6 / 8 / 1500):.1f} s")  # identification wraps: 1,500-byte datagrams at 100 Mb/s

# Masks: the short way in one octet against the AND of all 32 bits.
for _ in range(20000):
    a, n = rnd.getrandbits(32), rnd.randrange(1, 31)
    k = (n - 1) // 8
    size = 1 << (8 * (k + 1) - n)
    octets = [int(x) for x in dot(a).split(".")]
    octets[k] -= octets[k] % size
    octets[k + 1:] = [0] * (3 - k)
    assert ".".join(map(str, octets)) == net(dot(a), n)
first, last = block("172.20.80.0/20")
assert net("172.20.90.200", 20) == dot(first) and dot(last) == "172.20.95.255" and usable(20) == 4094
told("172.20.90.200/20", "172.20.80.0", "172.20.95.255", "4094")
# A broadcast address allows every prefix length whose host bits are all 1.
for _ in range(3000):
    a = rnd.getrandbits(32) | (1 << rnd.randrange(2, 20)) - 1
    ones = len(f"{a:032b}") - len(f"{a:032b}".rstrip("1"))
    assert all((a | mask(n)) == 0xFFFFFFFF for n in range(32 - ones, 33)) and (ones == 32 or (a | mask(31 - ones)) != 0xFFFFFFFF)

# Two hosts with different masks: "same network" need not be mutual.
assert net("10.1.2.5", 16) == net("10.1.9.5", 16) and net("10.1.2.5", 24) != net("10.1.9.5", 24)

# Subnetting with different sizes, and the test whether it can work at all (sum of sizes).
plan = vlsm("198.51.100.0/24", {"Labs": 100, "Office": 50, "Library": 25, "Link": 2})
assert plan == {"Labs": "198.51.100.0/25", "Office": "198.51.100.128/26", "Library": "198.51.100.192/27", "Link": "198.51.100.224/30"}
told(*plan.values())
for sizes in itertools.product(range(5), repeat=4):  # powers of two in a block of 16
    fits = any(all(s % (1 << z) == 0 and s + (1 << z) <= 16 for s, z in zip(starts, sizes))
               and all(a + (1 << x) <= b or b + (1 << y) <= a for (a, x), (b, y) in itertools.combinations(zip(starts, sizes), 2))
               for starts in itertools.product(range(0, 16, 1), repeat=4)) if sum(1 << z for z in sizes) <= 16 else False
    assert fits == (sum(1 << z for z in sizes) <= 16)

# Aggregation: neighbours of one size join only when the first is a multiple of the double size.
for n in range(16, 25):
    for i in range(0, 64):
        a, size = i << (32 - n), 1 << (32 - n)
        joined = len(cover(a, a + 2 * size - 1)) == 1
        assert joined == (i % 2 == 0)
assert aggregate(["198.51.101.0/24", "198.51.102.0/24"]) == ["198.51.101.0/24", "198.51.102.0/24"]
assert aggregate([f"198.51.{x}.0/24" for x in (100, 101, 102, 103)]) == ["198.51.100.0/22"]
got = cover(num("198.51.100.0") + 5, num("198.51.100.0") + 20)
assert got == ["198.51.100.5/32", "198.51.100.6/31", "198.51.100.8/29", "198.51.100.16/30", "198.51.100.20/32"]
told("5 prefixes")
for a, b in itertools.combinations(range(33), 2):  # cover() is never beaten, by dynamic programming
    blocks = [(s, s + (1 << z)) for z in range(6) for s in range(0, 64, 1 << z)]
    best = {b: 0}
    for x in range(b - 1, a - 1, -1):
        best[x] = 1 + min(best[e] for s, e in blocks if s == x and e <= b)
    assert len(cover(a, b - 1)) == best[a]

# Two prefixes are nested or apart, never half over each other. This is why "longest" is well defined.
every = [f"{dot(i << (32 - n))}/{n}" for n in range(5) for i in range(1 << n)]
assert all(not overlap(x, y) or inside(x, y) or inside(y, x) for x in every for y in every)
t = [("198.51.100.0/22", "R1"), ("198.51.102.0/23", "R2"), ("198.51.102.128/25", "R3"), ("default", "R4")]
owned = {}
for a in range(num("198.51.100.0"), num("198.51.104.0")):
    owned[forward(t, dot(a))] = owned.get(forward(t, dot(a)), 0) + 1
assert owned == {"R1": 512, "R2": 384, "R3": 128}
told("512", "384", "128", "198.51.102.200")
assert forward(t, "198.51.102.200") == "R3"

# Fragments of the main example, also cut a second time and put together in any order.
one = along(3820, [1400])
assert [p.row() for p in one] == [(1396, 1, 0), (1396, 1, 172), (1068, 0, 344)]
two = along(3820, [1400, 700])
assert [p.row() for p in two] == [(700, 1, 0), (700, 1, 85), (36, 1, 170), (700, 1, 172), (700, 1, 257), (36, 1, 342), (700, 1, 344), (388, 0, 429)]
told("(1396, 1, 0) (1396, 1, 172) (1068, 0, 344)", " ".join(str(p.row()) for p in two))
rnd.shuffle(two)
assert reassemble(two) == 3800 and reassemble(two[1:]) is None
assert 8 * 429 + 368 == 3800

# How many fragments: the usual ceiling is wrong when the last piece is not a multiple of 8.
wrong = 0
for mtu in range(28, 200):
    for total in range(21, 700):
        d, room = total - 20, mtu - 20
        step = room // 8 * 8
        n = len(along(total, [mtu]))
        assert n == (1 if d <= room else 1 + math.ceil((d - room) / step))
        wrong += n != math.ceil(d / step)
assert wrong > 0
assert len(along(1398, [1400])) == 1 and math.ceil(1378 / 1376) == 2
assert len(along(2776, [1400])) == 2 and math.ceil(2756 / 1376) == 3
told("2776")
# No past question depends on the difference (one link after the other).
for total, mtus in [(4404, [1500]), (8908, [1500]), (1000, [100]), (4500, [600]), (7516, [1500]), (1420, [542, 360]), (15020, [5000, 3000]), (220, [100]), (2120, [1220, 420]), (1420, [820])]:
    pieces = [Piece(0, total - 20)]
    for m in mtus:
        assert all(len(fragment(p, m)) == math.ceil(p.data / ((m - 20) // 8 * 8)) for p in pieces)
        pieces = [f for p in pieces for f in fragment(p, m)]
# Splitting twice never gives fewer pieces than one cut for the smallest link, and it can give more.
assert all(len(along(t_, [a, b])) >= len(along(t_, [min(a, b)])) for t_ in range(300, 900, 7) for a in range(100, 300, 9) for b in range(60, 300, 9))
assert len(along(3820, [700])) == 6 and len(two) == 8
told("6 fragments", "8 fragments")
# A lost fragment costs the whole datagram.
told(f"{1 - 0.99**3:.4f}")

# ARP: 28 bytes in a frame that must hold 46.
assert 6 + 6 + 2 + 28 + (46 - 28) + 4 == 64 and 2 + 2 + 1 + 1 + 2 + 6 + 4 + 6 + 4 == 28

# DHCP: renewal times of an 8-hour lease.
assert 0.5 * 8 == 4 and 0.875 * 8 == 7

# NAT: two hosts with the same source port.
n = Nat("203.0.113.9", 40001)
a = n.outgoing("192.168.10.37", 5000, "198.51.100.80", 443)
b = n.outgoing("192.168.10.38", 5000, "198.51.100.80", 443)
assert a == ("203.0.113.9", 40001, "198.51.100.80", 443) and b[1] == 40002
assert n.incoming("198.51.100.80", 443, "203.0.113.9", 40002) == ("198.51.100.80", 443, "192.168.10.38", 5000)
assert n.incoming("198.51.100.80", 443, "203.0.113.9", 41000) is None
print("every rule and every number of the plan holds")
