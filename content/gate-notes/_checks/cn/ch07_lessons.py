"""Chapter 7: every trick, every folded example and the trick of every past question, by looking at the addresses."""
import json
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib_ip import aggregate, bits, cover, dot, inside, is_block, length, mask, net, num, overlap, usable, vlsm  # noqa: E402
from _tricks import finish, proves  # noqa: E402
from cnlib import BANK, ROOT, options  # noqa: E402

r = random.Random(6)
size = lambda b: 2 ** (32 - int(b.split("/")[1]))
first = lambda b: num(b.split("/")[0])
span = lambda b: range(first(b), first(b) + size(b))
last_of = lambda a, m: num(net(a, m)) + 2 ** (32 - (m if isinstance(m, int) else length(m))) - 1
need = lambda hosts: math.ceil(math.log2(hosts + 2))
octet = lambda x: format(x, "08b")
same = lambda a, b, m: net(a, m) == net(b, m)


def cls(a):
    b = format(num(a), "032b")
    return next(c for c, lead in (("A", "0"), ("B", "10"), ("C", "110"), ("D", "1110"), ("E", "1111")) if b.startswith(lead))


def out(rows, address):
    fit = [(int(p.split("/")[1]), hop) for p, hop in rows if num(address) in span(p)]
    return max(fit)[1] if fit else None


def figure(name):
    return json.load(open(os.path.join(ROOT, "content/gate-notes/cn/machines", name + ".json"), encoding="utf-8"))["data"]


# Lesson 1 ------------------------------------------------------------------------------------------------------------

@proves("trick-near-256", "ex-bits-203", "ex-bits-write", "ex-bits-hex")
def writing():
    """Dotted decimal in both directions; the short way for mask octets, and an octet where it fails."""
    for ones in range(1, 9):
        o = int("1" * ones + "0" * (8 - ones), 2)
        assert o == 256 - (o & -o)
    hole = 0b11010000
    assert hole != 256 - (hole & -hole)
    for x in range(256):
        assert x == 255 - sum(2 ** i for i in range(8) if not x >> i & 1)
    assert octet(203) == "11001011" and 203 == 128 + 64 + 8 + 2 + 1
    assert [octet(x) for x in (10, 0, 255, 6)] == ["00001010", "00000000", "11111111", "00000110"]
    assert ".".join(str(int(x, 16)) for x in "C0 A8 01 0A".split()) == "192.168.1.10"
    assert ".".join(str(int(x, 2)) for x in "11000110 00110011 01100100 01010000".split()) == "198.51.100.80"


@proves("trick-class-halves", "ex-class-b", "ex-class-edge", "ex-class-share", "cse-2012-cs-23")
def classes():
    """Shares 1/2, 1/4, 1/8 by counting first octets; networks = share x 2^network bits."""
    octets = [cls(f"{x}.0.0.0") for x in range(256)]
    assert [octets.count(c) for c in "ABC"] == [128, 64, 32] and [octets.index(c) for c in "BCD"] == [128, 192, 224]
    assert 64 * 2 ** 8 == 2 ** 14 and 32 * 2 ** 16 == 2 ** 21
    assert [cls(a) for a in ("191.255.255.255", "192.0.0.0", "127.255.255.255", "223.255.255.255")] == list("BCAC")
    assert 2 ** 14 * 2 ** 16 == 2 * 2 ** 21 * 2 ** 8


@proves("trick-first-octet", "ex-special-link", "ex-special-172", "ex-special-source")
def special():
    """First octets that hold any special block of the lesson; every other one is free of them."""
    blocks = ["0.0.0.0/8", "10.0.0.0/8", "127.0.0.0/8", "169.254.0.0/16", "172.16.0.0/12", "192.168.0.0/16", "224.0.0.0/3"]
    look = {x for x in range(256) if any(overlap(f"{x}.0.0.0/8", b) for b in blocks)}
    assert look == {0, 10, 127, 169, 172, 192} | set(range(224, 256))
    private = lambda a: any(num(a) in span(b) for b in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"))
    assert [private(f"172.{x}.0.1") for x in (15, 20, 31, 32)] == [False, True, True, False]
    assert num("169.254.7.9") in span("169.254.0.0/16") and num("224.0.0.5") in span("224.0.0.0/4")


@proves("trick-unique-sum", "ex-unique-48", "ex-unique-1025", "ex-unique-back", "cse-2014-3-cs-27")
def unique():
    """The counter's bits are the first power of two that is enough; the clock gets the rest."""
    c = lambda rate: next(k for k in range(40) if 2 ** k >= rate)
    assert [c(x) for x in (100, 1000, 4000, 300, 500, 1024, 1025)] == [7, 10, 12, 9, 9, 10, 11]
    T = lambda total, rate: 2 ** (total - 32 - c(rate))
    assert (T(50, 1000), T(48, 1000), T(52, 1024), T(52, 1025), T(56, 300)) == (256, 64, 1024, 512, 32768)
    assert min(b for b in range(42, 64) if T(b, 500) >= 86400) == 58
    # A small copy of the generator really repeats first after 2^clock seconds.
    seen, repeat = set(), None
    for second in range(20):
        for i in range(5):
            x = (second % 2 ** 3, i)
            repeat = second if x in seen and repeat is None else repeat
            seen.add(x)
    assert repeat == 2 ** 3


# Lesson 2 ------------------------------------------------------------------------------------------------------------

@proves("trick-256", "ex-hosts-26", "ex-last-28", "ex-split-b", "ex-old-62", "cse-2026-2-cs-23", "cse-2015-3-cs-38", "cse-2008-cs-57", "cse-2007-cs-67", "cse-2005-cs-27", "it-2004-it-26")
def steps():
    """The step 256 - octet gives start and end of every network; the hosts are counted from the list of patterns."""
    for m in range(17, 31):
        k = (m - 1) // 8
        o = mask(m) >> (24 - 8 * k) & 255
        for _ in range(200):
            a = r.randrange(2 ** 32)
            mine, start = a >> (24 - 8 * k) & 255, num(net(dot(a), m)) >> (24 - 8 * k) & 255
            assert start == mine - mine % (256 - o)
    for h in range(2, 13):
        patterns = [p for p in range(2 ** h) if 0 < p < 2 ** h - 1]
        assert len(patterns) == 2 ** h - 2 == usable(32 - h)
    assert (net("198.51.100.130", 26), dot(last_of("198.51.100.130", 26)), usable(26)) == ("198.51.100.128", "198.51.100.191", 62)
    assert dot(last_of("198.51.100.100", 28) - 1) == "198.51.100.110"
    assert min(s for s in range(16) if 2 ** s >= 20) == 5 and dot(mask(21)) == "255.255.248.0" and usable(21) == 2046
    # The past questions.
    assert (256 - 240) * 256 - 2 == 4094 and (256 - 248) * 256 - 2 == 2046 and 256 - 192 - 2 == 62
    assert dot(last_of("200.10.11.144", 27) - 1) == "200.10.11.158" and 144 // 32 * 32 + 30 == 158
    assert [l for l, t in options("cse-2007-cs-67").items() if "1022" in t] == ["C"]
    assert [l for l, t in options("cse-2005-cs-27").items() if num(t) == mask(16 + 6)] == ["D"]


@proves("trick-quotient", "ex-same-27", "ex-same-own", "ex-same-three", "cse-2019-cs-28", "cse-2010-cs-47", "cse-2006-cs-45", "cse-2003-cs-82")
def neighbours():
    """Whole quotients by the step agree exactly when the networks agree; a mask with a hole breaks this."""
    for m in range(24, 31):
        for _ in range(300):
            x, y = r.randrange(256), r.randrange(256)
            assert (x // 2 ** (32 - m) == y // 2 ** (32 - m)) == same(f"10.0.0.{x}", f"10.0.0.{y}", m)
    assert not same("198.51.100.30", "198.51.100.33", 27) and same("198.51.100.33", "198.51.100.60", 27)
    assert not same("203.0.113.70", "203.0.113.140", 25) and same("203.0.113.70", "203.0.113.140", 24)
    three = [f"198.51.100.{x}" for x in (10, 17, 22)]
    assert max(m for m in range(33) if len({net(a, m) for a in three}) == 1) == 27
    assert [net(a, 28) for a in three].count("198.51.100.0") == 1 and same(three[1], three[2], 28)
    assert [x // 4 for x in (2, 5, 6)] == [0, 1, 1]
    assert [bool(113 // s == 91 // s) for s in (256, 128, 64, 32)] == [True, True, True, False]
    assert same("203.197.2.53", "203.197.75.201", "255.255.128.0") and not same("203.197.2.53", "203.197.75.201", "255.255.192.0") and 75 // 64 == 1 and 75 // 128 == 0
    # A hole in the mask: 129 and 161 are far apart and still agree in the last five bits of the octet.
    assert 129 % 32 == 161 % 32 == 1 and same("128.8.129.43", "128.8.161.55", "255.255.31.0") and [28 % 32, 29 % 32] == [28, 29]


@proves("trick-plus-one", "ex-masks-63", "ex-masks-191", "ex-masks-net", "it-2006-cs-70")
def from_the_broadcast():
    """Every prefix for which the address is the last one, by trying all."""
    could = lambda a: [m for m in range(1, 31) if last_of(a, m) == num(a)]
    for _ in range(500):
        m = r.randrange(8, 31)
        a = dot(last_of(dot(r.randrange(2 ** 32 - 2 ** 24)), m))
        after = num(a) + 1
        assert min(could(a)) == 32 - ((after & -after).bit_length() - 1)
    assert could("203.0.113.127") == list(range(25, 31)) and min(could("198.51.100.63")) == min(could("198.51.100.191")) == 26
    assert min(could("172.16.79.255")) == 20 and [m for m in could("172.16.79.255") if net("172.16.79.255", m) == "172.16.64.0"] == [20]
    assert min(could("144.16.95.255")) == 19 and {19, 20, 21} <= set(could("144.16.95.255"))


@proves("trick-count-cables", "ex-count-two", "ex-count-switches", "ex-count-gateway", "cse-2022-cs-12", "it-2008-it-84", "it-2008-it-85")
def counting():
    """Take the routers out: the pieces that hang together are the subnets."""
    def pieces(links, routers):
        at = {}
        for i, (a, b) in enumerate(links):
            for x in (a, b):
                at.setdefault(x if x not in routers else (x, i), set()).add(i)
        groups = [set(v) for v in at.values()]
        done = []
        for g in groups:
            touch = [d for d in done if d & g]
            done = [d for d in done if not d & g] + [set().union(g, *touch)]
        return len(done)
    fig = figure("cn-07-drawing")
    links = [(l["a"], l["b"]) for l in fig["links"]]
    routers = {n["id"] for n in fig["nodes"] if n["part"] == "router"}
    assert pieces(links, routers) == len({l["subnet"] for l in fig["links"]}) == 7
    for name, n in (("cn-07-ex-count-two", 3), ("cn-07-ex-count-switches", 2)):
        f = figure(name)
        assert pieces([(l["a"], l["b"]) for l in f["links"]], {x["id"] for x in f["nodes"] if x["part"] == "router"}) == n
    assert pieces([("s", "a"), ("s", "r1"), ("r1", "r2"), ("r2", "r3"), ("r3", "r1")], {"r1", "r2", "r3"}) == 4
    # GATE 2022: the firewall routes too, and its cable to the Internet is outside.
    inside_ = [("fw", "top"), ("fw", "left"), ("top", "web"), ("top", "right"), ("left", "seg1"), ("right", "seg2")]
    assert pieces(inside_, {"fw", "top", "left", "right"}) == 6
    near = [p for p in ("62", "46", "50", "78") if same("198.51.100.41", "198.51.100." + p, 28)]
    assert near == ["46"] and len({net(f"198.51.100.{x}", 28) for x in (20, 35, 44, 50)}) == 3
    X = [97, 80, 135, 110, 67, 155]
    assert sorted({x // 32 * 32 for x in X}) == [64, 96, 128] and [x for x in (67, 110, 135, 155) if x // 32 == 97 // 32] == [110]


@proves("trick-share-strike", "ex-share-60", "ex-share-full", "ex-share-overlap", "it-2005-cs-76")
def sharing():
    """Plans by largest first; the two looks on the options of 2005."""
    assert vlsm("203.0.113.0/24", dict(Sales=60, Stores=110, Desk=30)) == dict(Stores="203.0.113.0/25", Sales="203.0.113.128/26", Desk="203.0.113.192/27")
    assert [need(h) for h in (64, 62, 30)] == [7, 6, 5]
    plan = ["198.51.100.0/25", "198.51.100.64/26", "198.51.100.128/26"]
    assert all(map(is_block, plan)) and overlap(plan[0], plan[1]) and not any(overlap("198.51.100.192/26", p) for p in plan)
    assert vlsm("198.51.100.0/24", {c: h for c, h in zip("abcd", (60, 60, 60, 20))})["d"] == "198.51.100.192/27"
    good = []
    for l, t in options("it-2005-cs-76").items():
        blocks = [f"{a}/{length(m)}" for a, m in (line.split(" / ") for line in t.split("\n") if line.strip())]
        if all(map(is_block, blocks)):
            good.append(l)
    assert good == ["D"]  # the start alone strikes the other three


# Lesson 3 ------------------------------------------------------------------------------------------------------------

@proves("trick-size-start", "ex-front-23", "ex-front-bad", "ex-range", "cse-2024-2-cs-28")
def ranges():
    """One prefix exactly when the size is a power of two and the start a multiple of it."""
    for _ in range(2000):
        a = r.randrange(512)
        z = a + r.randrange(1, 200)
        n = z - a + 1
        assert (len(cover(a, z)) == 1) == (n & (n - 1) == 0 and a % n == 0)
    ex = lambda a, b: cover(num(a), num(b))
    assert ex("172.20.48.0", "172.20.63.255") == ["172.20.48.0/20"] and ex("10.4.6.0", "10.4.7.255") == ["10.4.6.0/23"]
    assert ex("10.4.5.0", "10.4.6.255") == ["10.4.5.0/24", "10.4.6.0/24"] and len(ex("198.51.100.0", "198.51.107.255")) > 1
    assert [x.split("/")[1] for x in ex("198.51.100.32", "198.51.100.159")] == ["27", "26", "27"]
    assert ex("10.12.2.0", "10.12.3.255") == ["10.12.2.0/23"]


@proves("trick-divide-octet", "ex-align-22", "ex-align-half", "ex-cut-need", "cse-2026-1-cs-46", "cse-2020-cs-38", "cse-2012-cs-34")
def cutting():
    """A block exists exactly when the octet is a multiple of the step."""
    for m in range(17, 25):
        for x in range(256):
            assert is_block(f"10.0.{x}.0/{m}") == (x % 2 ** (24 - m) == 0)
    assert is_block("172.16.12.0/22") and not is_block("172.16.10.0/22") and not is_block("198.51.70.0/22")
    free = [f"198.51.{x}.0/22" for x in range(64, 80) if is_block(f"198.51.{x}.0/22") and not overlap(f"198.51.{x}.0/22", "198.51.64.0/21")]
    assert free == ["198.51.72.0/22", "198.51.76.0/22"]
    ok = lambda b, big, n: is_block(b) and size(b) >= n + 2 and inside(b, big)
    assert [b for b in ("172.16.48.0/21", "172.16.40.0/20", "172.17.0.0/20", "172.16.96.0/20") if ok(b, "172.16.0.0/16", 3000)] == ["172.16.96.0/20"]
    assert "".join(l for l, t in options("cse-2026-1-cs-46").items() if ok(t.strip(), "202.16.0.0/15", 6000)) == "ABC"
    assert [x % 8 for x in (84, 104, 64, 144)] == [4, 0, 0, 0] and not inside("202.61.144.0/21", "202.61.0.0/17")
    fits = []
    for l, t in options("cse-2012-cs-34").items():
        a, b = t.split(" and ")
        if is_block(a) and is_block(b) and size(a) == 2048 and size(b) == 1024 and not overlap(a, b):
            fits.append(l)
    assert fits == ["A"]


@proves("trick-smallest-unit", "ex-join-pair", "ex-join-mix", "ex-join-extra", "cse-2022-cs-45")
def joining():
    """The list of smallest pieces decides whether one prefix is left."""
    for _ in range(1500):
        pieces = sorted(r.sample(range(16), r.randrange(1, 9)))
        n = len(pieces)
        one = pieces == list(range(pieces[0], pieces[0] + n)) and n & (n - 1) == 0 and pieces[0] % n == 0
        assert one == (len(aggregate([f"10.4.{x}.0/24" for x in pieces])) == 1)
    assert aggregate(["10.4.1.0/24", "10.4.2.0/24"]) == ["10.4.1.0/24", "10.4.2.0/24"]
    assert aggregate(["172.16.4.0/23", "172.16.6.0/24", "172.16.7.0/24", "172.16.0.0/22"]) == ["172.16.0.0/21"]
    assert aggregate(["10.4.8.0/22", "10.4.12.0/23", "10.4.14.0/24", "10.4.15.0/24"]) == ["10.4.8.0/21"]
    assert aggregate([f"172.16.{x}.0/24" for x in range(3)]) == ["172.16.0.0/23", "172.16.2.0/24"] and inside("172.16.3.0/24", "172.16.0.0/22")
    got = aggregate(["12.20.164.0/22", "12.20.170.0/23", "12.20.168.0/23", "12.20.166.0/23"])
    assert got == ["12.20.164.0/22", "12.20.168.0/22"]


# Lesson 4 ------------------------------------------------------------------------------------------------------------

@proves("trick-longest-first", "trick-row-range", "ex-route-order", "ex-route-none", "ex-route-near", "cse-2025-1-cs-30", "cse-2023-cs-55", "cse-2015-2-cs-41", "cse-2014-3-cs-26", "it-2006-cs-63", "cse-2004-cs-55")
def forwarding():
    """Longest first and ranges against the AND for random tables; order of rows never matters, but the first match does fail."""
    wrong = 0
    for _ in range(1500):
        rows = list({f"{net(dot(num('10.1.0.0') + r.randrange(4096)), m)}/{m}" for m in (r.randrange(20, 30) for _ in range(5))})
        a = dot(num("10.1.0.0") + r.randrange(4096))
        fit = [p for p in rows if net(a, int(p.split("/")[1])) == p.split("/")[0]]
        assert fit == [p for p in rows if num(a) in span(p)]
        best = next((p for p in sorted(rows, key=lambda p: -int(p.split("/")[1])) if p in fit), None)
        assert best == (max(fit, key=lambda p: int(p.split("/")[1])) if fit else None)
        wrong += bool(fit) and fit[0] != best
    assert wrong
    assert out([("10.0.0.0/8", "R1"), ("10.4.0.0/16", "R2"), ("10.4.6.0/23", "R3"), ("0.0.0.0/0", "R4")], "10.4.7.9") == "R3"
    assert out([("198.51.100.0/24", "R1"), ("198.51.96.0/22", "R2")], "198.51.101.5") is None
    assert out([("10.1.0.0/16", "A"), ("10.1.64.0/18", "B"), ("10.1.96.0/19", "C")], "10.1.95.1") == "B"
    assert out([("172.16.0.0/16", "e0"), ("172.16.32.0/19", "e1"), ("172.16.40.0/24", "e2"), ("172.16.40.32/27", "e3")], "172.16.40.77") == "e2"
    # The past questions, by ranges.
    assert 109 in range(64, 128) and 109 not in range(128, 256)
    assert 118 not in range(64, 96) and 117 not in range(64, 96)
    assert 171 in range(170, 172) and 167 in range(166, 168) and 165 in range(164, 168) and 163 not in range(164, 172)
    assert 23 in range(22, 24) and 23 in range(16, 32) and 23 not in range(28, 32) and 23 != 19
    assert 16 in range(0, 128) and 10 != 5


@proves("trick-cut-line", "ex-owns-hole", "ex-owns-all", "ex-owns-nested", "cse-2024-1-cs-48")
def owners():
    """What each route serves, counted address by address."""
    def owns(rows):
        got = {}
        for a in span(rows[0][0]):
            hop = out(rows, dot(a))
            got[hop] = got.get(hop, 0) + 1
        return got
    assert owns([("198.51.100.0/24", "R1"), ("198.51.100.64/26", "R2")])["R1"] == 192
    assert "R1" not in owns([("198.51.100.0/24", "R1"), ("198.51.100.0/25", "R2"), ("198.51.100.128/25", "R3")])
    assert owns([("198.51.100.0/22", "R1"), ("198.51.101.0/24", "R2"), ("198.51.101.0/26", "R3")]) == dict(R1=768, R2=192, R3=64)
    rows = [("198.51.100.0/22", "R1"), ("198.51.100.0/23", "R2"), ("198.51.103.0/25", "R3")]
    assert [out(rows, "198.51." + a) for a in ("100.9", "101.200", "102.1", "103.130")] == ["R2", "R2", "R1", "R1"]
    line = [("10.1.1.0/24", "R1"), ("10.1.1.128/25", "R2"), ("10.1.1.64/26", "R3"), ("10.1.1.192/26", "R4")]
    assert {x for x in range(256) if out(line, f"10.1.1.{x}") == "R2"} == set(range(128, 192))
    assert sum(20 for x in (16, 72, 132, 191, 205) if 128 <= x < 192) == 40


# Lesson 5 ------------------------------------------------------------------------------------------------------------

@proves("trick-bits-ladder", "ex-need-30", "ex-need-255", "ex-need-router")
def needs():
    """The rule for h against a search, and the ladder."""
    for hosts in range(2, 9000):
        assert need(hosts) == min(h for h in range(2, 20) if 2 ** h - 2 >= hosts)
    assert [usable(p) for p in (26, 25, 24, 23, 22, 21)] == [62, 126, 254, 510, 1022, 2046]
    assert [32 - need(x) for x in (30, 31, 254, 255, 256, 500, 700, 2000, 127)] == [27, 26, 24, 23, 23, 23, 22, 21, 24]


@proves("trick-middle-bits", "ex-hands-org", "ex-hands-isp", "ex-hands-table")
def hands():
    """Customer k gets the k-th block; the figure's blocks lie inside each other."""
    customers = [f"{dot(num('203.0.112.0') + k * 64)}/26" for k in range(64)]
    assert customers[5] == "203.0.113.64/26" and aggregate(customers) == ["203.0.112.0/20"] and usable(26) == 62
    assert num("198.51.100.200") in span("198.51.100.128/25")
    assert [f"198.51.{96 + k}.0/24" for k in range(32)][2] == "198.51.98.0/24" and aggregate([f"198.51.{96 + k}.0/24" for k in range(32)]) == ["198.51.96.0/19"]
    assert len(aggregate([f"203.0.{112 + k}.0/24" for k in range(16)])) == 1
    for name in ("cn-07-hands", "cn-07-ex-hands-org", "cn-07-ex-hands-isp"):
        for way in figure(name)["ways"]:
            blocks = [h["block"] for h in way["hands"]]
            assert all(inside(b, a) and a != b for a, b in zip(blocks, blocks[1:])), name


@proves("trick-which-setting", "ex-device-gateway", "ex-device-mask", "ex-device-twice")
def device():
    """What a host reaches with one wrong value: near by its own mask, far by a gateway that is near."""
    world = ["192.168.1.12", "192.168.7.20", "198.51.100.80"]

    def reaches(bits_, gateway):
        return [same(a, "192.168.1.10", 24) if same(a, "192.168.1.10", bits_) else same(gateway, "192.168.1.10", bits_) and gateway == "192.168.1.1" for a in world]
    assert reaches(24, "192.168.1.1") == [True] * 3
    assert reaches(24, "192.168.2.1") == [True, False, False]  # gateway: only near
    assert reaches(16, "192.168.1.1") == [True, False, True]   # mask: only some fail
    assert dot(num(net("198.51.100.94", 27)) + 1) == "198.51.100.65" and dot(last_of("198.51.100.94", 27) - 1) == "198.51.100.94"


assert all(BANK[q]["subject"] == "cn" for q in ("cse-2024-1-cs-48",)) and bits
finish("07-ip-addressing")
