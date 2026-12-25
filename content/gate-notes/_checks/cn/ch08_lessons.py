"""Chapter 8: every trick, every folded example and the trick of every past question, by cutting, counting and simulating."""
import ipaddress
import math
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib_ip import Nat, Piece, along, checksum_after, dot, fragment, header, net, num, ones_sum, reassemble  # noqa: E402
from _tricks import finish, proves  # noqa: E402
from cnlib import BANK, options  # noqa: E402

r = random.Random(7)
rows = lambda pieces: [p.row() for p in pieces]
data = lambda pieces: [p.data for p in pieces]
says = lambda qid, *words: all(w in BANK[qid]["text"] for w in words)

# What stands directly in IP (protocol field), what uses a port of TCP or UDP (IANA numbers).
IN_IP = {"ICMP": 1, "IGMP": 2, "TCP": 6, "UDP": 17, "OSPF": 89}
OVER = {"RIP": ("UDP", 520), "DHCP": ("UDP", 67), "DNS": ("UDP", 53), "BGP": ("TCP", 179), "SMTP": ("TCP", 25), "FTP": ("TCP", 21), "HTTP": ("TCP", 80)}
ROUTER, CUT, NAT_OUT = {"TTL", "checksum"}, {"length", "MF", "offset"}, {"source"}


# Lesson 1 ------------------------------------------------------------------------------------------------------------

@proves("trick-first-byte", "ex-fields-pad", "ex-fields-options", "ex-fields-protocol", "it-2004-it-86", "cse-2025-2-cs-8")
def fields():
    """The second hexadecimal digit times 4 is the header; total length counts it; a protocol with a port is not in the protocol field."""
    for words in range(5, 16):
        h = header(100, 1, 0, 0, 64, 6, "192.168.1.10", "198.51.100.80", [0] * (2 * (words - 5)))
        assert int(f"{h[0]:04x}"[1], 16) * 4 == 2 * len(h)
    assert int("4500", 16) >> 8 & 15 == 5 and 15 * 4 == 60
    first = bytes.fromhex("460001f4")
    assert (first[0] & 15) * 4 == 24 and int.from_bytes(first[2:], "big") - 24 == 476
    assert max(46, 30) - 30 == 16
    head = 20 + math.ceil(11 / 4) * 4
    assert (head // 4, head + 1000) == (8, 1032)
    assert IN_IP["TCP"] == 6
    assert "port" in options("it-2004-it-86")["D"]
    assert [k for k, t in options("cse-2025-2-cs-8").items() if not any(f"({x})" in t for x in IN_IP)] == ["D"] and OVER["RIP"] == ("UDP", 520) and "BGP" not in IN_IP


@proves("ex-options-full", "cse-2017-2-cs-20")
def record_route():
    """Fill slots of 4 bytes until 60 bytes are full; with the time beside each address a slot has 8."""
    def slots(own, size):
        n = 0
        while 20 + own + size * (n + 1) <= 60:
            n += 1
        return n
    assert slots(3, 4) == 9 and min(12, slots(3, 4)) == 9 and slots(4, 8) == 4


@proves("trick-routers-only", "ex-loop-one", "ex-loop-three", "ex-loop-share", "ex-promise-hops", "cse-2006-cs-5", "cse-2010-cs-15", "cse-2014-2-cs-25")
def time_to_live():
    """Send a packet step by step; only routers count, and a loop ends."""
    def run(ttl, way):
        """(who drops it or None, sendings by routers, TTL at the end)"""
        sent = 0
        for box in way:
            if box.startswith("switch"):
                continue
            ttl -= 1
            if ttl == 0:
                return box, sent, 0
            sent += 1
        return None, sent, ttl
    ring = ["R1", "R2", "R3"] * 200
    assert run(64, ["switch", "home", "R1", "R2"]) == (None, 3, 61)
    assert run(1, ["R1"])[0] == "R1"
    assert run(10, ["home"] + ring)[0] == "R3"
    assert 1000 * run(61, ring)[1] == 60000
    assert run(5, ring)[0] is not None
    assert 64 - 57 == 7 and run(7, ["R"] * 7)[0] == "R" and run(8, ["R"] * 7) == (None, 7, 1)
    assert run(32, ["R"] * 5)[2] - 1 == 26  # the key counts the receiver too
    for ttl in range(1, 256):
        assert run(ttl, ring)[0] is not None


@proves("trick-always", "ex-change-narrow", "ex-change-nat", "ex-checksum-one", "cse-2014-3-cs-25", "cse-2015-1-cs-22", "cse-2020-cs-15", "cse-2024-2-cs-22")
def changes():
    """Compare the fields before and after; mend checksums by one addition and by a full new sum."""
    def diff(cut=False, nat=False, piece=0):
        p = Piece(0, 1480)
        q = fragment(p, 576)[piece] if cut else p
        a = header(p.total, 7238, p.more, p.offset, 64, 6, "192.168.1.10", "198.51.100.80")
        b = header(q.total, 7238, q.more, q.offset, 63, 6, "203.0.113.5" if nat else "192.168.1.10", "198.51.100.80")
        names = {"length": (a[1], b[1]), "MF": (a[3] >> 13, b[3] >> 13), "offset": (a[3] & 8191, b[3] & 8191), "TTL": (a[4] >> 8, b[4] >> 8), "protocol": (a[4] & 255, b[4] & 255),
                 "checksum": (a[5], b[5]), "source": (a[6:8], b[6:8]), "destination": (a[8:], b[8:])}
        return {k for k, (x, y) in names.items() if x != y}
    assert diff() == ROUTER and diff(cut=True) == ROUTER | {"length", "MF"} and diff(cut=True, piece=1) == ROUTER | CUT
    assert diff(nat=True) == ROUTER | NAT_OUT
    s = 0x4500 + 0xC0A8 + 0x3C1E
    assert s == 0x141C6 and ones_sum([s]) == 0x41C7 and 0xFFFF - 0x41C7 == 0xBE38
    assert ones_sum([0xFF4A, 0x0100]) == 0x004B
    for _ in range(3000):
        a = header(r.randrange(20, 65536), r.randrange(65536), 0, 0, r.randrange(2, 256), 6, dot(r.getrandbits(32)), dot(r.getrandbits(32)))
        assert ones_sum([a[5], 0x0100]) == checksum_after(a[5], a[4], a[4] - 0x100)
    # The past questions: may, not by a plain router, always.
    assert {"TTL", "checksum", "offset"} <= diff(cut=True, piece=1) and "source" not in diff(cut=True)
    assert diff(cut=True, piece=1) & diff() == ROUTER


@proves("trick-remember", "ex-promise-route", "ex-promise-piece", "ex-gather-lost", "ex-lost-chance", "cse-2003-cs-27")
def promise():
    """A missing piece leaves nothing to hand up; the chance that all seven arrive."""
    three = along(2420, [820])
    assert len(three) == 3 and reassemble(three) == 2400 and three[1].start == 800
    assert all(reassemble([p for p in three if p is not x]) is None for x in three)
    assert len(along(2820, [420])) == 7 and round(100 * (1 - 0.99 ** 7), 1) == 6.8
    assert "cannot set the route" in options("cse-2003-cs-27")["D"]  # the options Loose and Strict Source Route (RFC 791) can


# Lesson 2 ------------------------------------------------------------------------------------------------------------

@proves("trick-units-of-eight", "ex-count-three", "ex-count-exact", "ex-count-last", "cse-2016-1-cs-53", "cse-2015-2-cs-52", "cse-2025-2-cs-13", "cse-2018-cs-54")
def how_many():
    """The formula with the free last piece against real cutting, for many sizes; and blocks of 8 for the offsets."""
    def n(D, M, H=20):
        room = M - H
        return 1 if D <= room else 1 + math.ceil((D - room) / (room // 8 * 8))
    for _ in range(4000):
        D, M = r.randrange(1, 9000), r.randrange(28, 1600)
        cut = along(D + 20, [M])
        assert len(cut) == n(D, M) and [p.offset for p in cut] == [i * ((M - 20) // 8) for i in range(len(cut))]
    assert n(5008, 1500) == 4 and 5008 - 3 * 1480 == 568
    assert data(along(4000, [1500])) == [1480, 1480, 1020] and len(along(2980, [1500])) == 2 and math.ceil(2980 / 1480) == 3
    assert data(along(2776, [1400])) == [1376, 1380] and math.ceil(2756 / 1376) == 3
    assert [i * 185 for i in range(4)] == [0, 185, 370, 555] and Piece(0, 0, 0, 40).header == 40 and (1500 - 40) // 8 == 182
    assert n(980, 100) == 13 and n(980, 98) == 14
    p = along(8908, [1500])
    assert (len(p), p[-1].offset) == (7, 1110) and len(along(8900, [1500])) == 6
    p = along(7516, [1500])
    assert (len(p), p[-1].total) == (6, 116) and along(7508, [1500])[-1].total == 108
    assert 2 * (580 // 8) == 144 == along(4500, [600])[2].offset and 2 * 72.5 == 145


@proves("trick-two-bits", "ex-cut-offsets", "ex-read-last", "ex-read-hlen", "cse-2013-cs-37", "cse-2014-3-cs-28")
def read_a_piece():
    """The place from MF and offset; bytes from HLEN, length and offset; twice cut pieces break the reading of the place only for the parent."""
    assert rows(along(3820, [1400])) == [(1396, 1, 0), (1396, 1, 172), (1068, 0, 344)]
    assert [p.offset for p in along(2420, [820])] == [0, 100, 200] and along(2420, [820])[-1].more == 0
    for _ in range(500):
        ps = along(r.randrange(100, 9000), [r.randrange(60, 1500)])
        for i, p in enumerate(ps):
            place = "whole" if not p.more and not p.offset else "first" if not p.offset else "middle" if p.more else "last"
            assert place == ("whole" if len(ps) == 1 else "first" if i == 0 else "last" if p is ps[-1] else "middle")
    assert along(3820, [1400, 700])[2].more == 1  # the last part of the first piece
    assert 344 * 8 + 348 - 20 + 20 == 3100
    first = 100 * 8
    assert (first, first + 432 - 32 - 1, first + 432 - 20 - 1) == (800, 1199, 1211)
    assert 2400 + 400 - 40 - 1 == 2759 and 2400 + 400 - 20 - 1 == 2779
    third = along(4404, [1500])[2]
    assert third.row() == (1444, 0, 370) and (1500 - 40) // 8 == 182


@proves("trick-only-down", "ex-again-two", "ex-again-wide", "ex-again-mf", "it-2004-it-87", "cse-2024-1-cs-55", "cse-2025-1-cs-47")
def twice():
    """Leaving out MTUs that are not smaller than all before changes nothing; the smallest alone may give too few."""
    fewer = 0
    for _ in range(2000):
        total, mtus = r.randrange(100, 6000), [r.randrange(68, 1500) for _ in range(4)]
        falling = [m for i, m in enumerate(mtus) if all(m < x for x in mtus[:i])]
        assert rows(along(total, mtus)) == rows(along(total, falling))
        fewer += len(along(total, [min(mtus)])) < len(along(total, mtus))
    assert fewer
    assert len(along(3820, [1400, 700])) == 8 and len(along(3820, [700])) == 6
    assert data(along(1420, [820, 420])) == [400, 400, 400, 200] and len(along(1420, [420, 820])) == 4
    middle = along(3820, [1400])[1]
    assert [(p.more, p.offset) for p in fragment(middle, 700)] == [(1, 172), (1, 257), (1, 342)]
    assert data(along(2120, [1220, 420])) == [400, 400, 400, 400, 400, 100] and 20 * len(along(2120, [1200, 400])) == 140
    assert data(along(1420, [542])) == [520, 520, 360] and len(along(1420, [542, 360])) == 6 and len(along(1420, [360])) == 5
    assert data(along(15020, [5000])) == [4976, 4976, 4976, 72] and len(along(15020, [5000, 3000])) == 7 and len(along(15020, [3000])) == 6


@proves("trick-cost-per-piece", "ex-cost-small", "ex-cost-one", "ex-cost-where", "cse-2004-cs-56", "cse-2004-cs-57")
def cost():
    """Bytes on the link by adding up the pieces."""
    wire = lambda app, mtu: sum(p.total for p in along(app + 40, [mtu]))
    for _ in range(500):
        app, mtu = r.randrange(1, 1400), r.randrange(60, 1500)
        assert wire(app, mtu) == app + 20 + 20 * len(along(app + 40, [mtu]))
    assert wire(200, 120) == 280 and round(100 * 200 / 280, 1) == 71.4 and round(64 * 200 / 280, 1) == 45.7
    assert 100 * 40 / wire(40, 120) == 50 and 1000 * 960 / wire(960, 1500) == 960
    assert wire(180, 100) == 260 and round(512 * 180 / 260, 1) == 354.5 and round(512 * 180 / 220, 1) == 418.9


@proves("trick-ports-first", "ex-gather-df", "cse-2021-1-cs-45", "cse-2024-2-cs-18")
def joining():
    """Only the piece with offset 0 holds the first 4 bytes of data, where the ports are."""
    for _ in range(300):
        ps = along(r.randrange(100, 9000), [r.randrange(68, 1500)])
        assert [p for p in ps if p.start == 0] == ps[:1] and ps[0].data >= 4
    assert 1500 > 1400
    assert rows(along(1420, [1500, 820])) == [(820, 1, 0), (620, 0, 100)]
    assert "only at the source" in options("cse-2024-2-cs-18")["A"] and "all intermediate routers" in options("cse-2024-2-cs-18")["D"]


# Lessons 3 and 4 -----------------------------------------------------------------------------------------------------

@proves("trick-who-knows", "ex-arp-near", "ex-arp-known", "ex-arp-count", "cse-2005-cs-24", "cse-2016-1-cs-24", "cse-2019-cs-29", "cse-2021-1-cs-8", "cse-2025-2-cs-6")
def arp():
    """A small ARP: near or far by the mask, a broadcast when the table has no pair, both ends learn."""
    def send(me, bits, gateway, goal, table):
        """(address asked for or None)"""
        hop = goal if net(me, bits) == net(goal, bits) else gateway
        return None if hop in table else hop
    assert send("10.1.1.20", 24, "10.1.1.1", "10.1.2.20", {}) == "10.1.1.1"
    assert send("192.168.1.10", 24, "192.168.1.1", "192.168.1.12", {}) == "192.168.1.12"
    assert send("192.168.1.10", 24, "192.168.1.1", "198.51.100.80", {"192.168.1.1": "02:.."}) is None
    assert len(list(zip(["A", "R1", "R2"], ["R1", "R2", "B"]))) == 3
    resolves = {"DNS": ("name", "IP"), "ARP": ("IP", "MAC"), "RARP": ("MAC", "IP")}
    assert [k for k, t in options("cse-2016-1-cs-24").items() if t not in resolves] == ["C"]
    assert "MAC address that corresponds to an IP" in options("cse-2005-cs-24")["D"] and "broadcast MAC" in options("cse-2019-cs-29")["C"]


@proves("trick-delete-switches", "ex-hops-near", "ex-hops-back", "ex-hops-count", "cse-2024-2-cs-13")
def hops():
    """The frames of a path are the neighbours that are left when the switches are deleted."""
    def frames(way):
        real = [x for x in way if not x.startswith("S")]
        return list(zip(real, real[1:]))
    assert frames(["X", "S1", "R", "Y"])[0] == ("X", "R") and frames(["X", "S", "Y"]) == [("X", "Y")]
    assert frames(["X", "R1", "R2", "Y"])[1] == ("R1", "R2") and frames(["dns", "R1", "R2", "web"])[1] == ("R1", "R2")
    for _ in range(100):
        way = ["X"] + [r.choice(["S", "R"]) for _ in range(9)] + ["Y"]
        assert len(frames(way)) == way.count("R") + 1
    assert len(frames(["X", "S1", "R1", "R2", "S2", "R3", "R4", "S3", "Y"])) == 5


@proves("trick-why-broadcast", "ex-dhcp-one", "ex-dhcp-two", "ex-dhcp-flag", "trick-eighths", "ex-lease-8", "ex-lease-48", "ex-lease-choose", "cse-2026-2-cs-12")
def dhcp():
    """The timers in eighths, the hours of the clock, and a café simulated guest by guest."""
    for lease in range(8, 800, 8):
        assert (lease // 8 * 4, lease // 8 * 7) == (lease * 0.5, lease * 0.875)
    assert ((8 + 12) % 24, (8 + 21) % 24, (8 + 24) % 24) == (20, 5, 8) and 48 - 42 == 6 and 16 / 8 * 7 == 14
    def cafe(lease, guests=300, at_once=40, stay=1.0):
        """Largest number of addresses held at once; a new guest comes when one leaves."""
        came = [i // at_once * stay for i in range(guests)]
        held = []
        for t in came:
            end = t + stay
            renewed = t
            while renewed + lease / 2 < end:
                renewed += lease / 2
            held.append((t, renewed + lease))
        return max(sum(a <= t < b for a, b in held) for t in came)
    assert cafe(1) <= 100 < cafe(24)
    assert [k for k, t in options("cse-2026-2-cs-12").items() if OVER[t.strip()][0] == "UDP"] == ["C"] and OVER["DNS"][0] == "UDP"


# Lessons 5 and 6 -----------------------------------------------------------------------------------------------------

def trace(routers):
    """The ICMP types that come back for TTL 1, 2, 3, …"""
    out, ttl = [], 0
    while not out or out[-1] == 11:
        ttl += 1
        out.append(11 if ttl <= routers else 3)
    return out


@proves("trick-type-eleven", "ex-trace-dns", "ex-trace-star", "ex-trace-ways", "it-2005-cs-26")
def traceroute():
    """One router dies after the other; the last answer is of another type."""
    assert trace(3) == [11, 11, 11, 3] and len(trace(2)) == 3
    assert (3 * trace(4).count(11), 3 * len(trace(4))) == (12, 15)
    assert "ascending order" in options("it-2005-cs-26")["C"]


@proves("trick-how-far", "ex-trouble-host", "ex-trouble-tcp", "ex-trouble-piece", "ex-trouble-mtu", "it-2006-cs-69")
def errors():
    """Who reports: the machine at which the packet ends."""
    def fate(host_on, port_open, protocol):
        if not host_on:
            return "last router", (3, 1)
        if port_open:
            return None
        return ("host", (3, 3)) if protocol == "UDP" else ("host", "RST")
    assert fate(False, False, "TCP") == ("last router", (3, 1)) and fate(True, False, "TCP") == ("host", "RST")
    assert [name for name, p in (("Y", "UDP"), ("Z", "TCP")) if fate(True, False, p)[1] != "RST"] == ["Y"] and "Y but not Z" in options("it-2006-cs-69")["A"]
    size, refused = 1500, 0
    while any(size > m for m in (1500, 1400, 1300)):
        size, refused = next(m for m in (1500, 1400, 1300) if size > m), refused + 1
    assert (size, refused) == (1300, 2)
    three = along(2420, [820])
    assert reassemble([three[0], three[2]]) is None and three[0].start == 0


@proves("trick-inside-end", "ex-nat-ports", "ex-nat-stranger", "ex-nat-limit", "ex-nat-lookup", "cse-2024-1-cs-21")
def nat():
    """The translator run out and back: the inside end changes, the outside end never."""
    box, web = Nat("203.0.113.5", 40001), ("198.51.100.80", 80)
    for inside in (("192.168.1.10", 50000), ("192.168.1.11", 50000), ("192.168.1.12", 61000)):
        out = box.outgoing(*inside, *web)
        assert out[2:] == web and out[:2] != inside
        assert box.incoming(*web, *out[:2]) == (*web, *inside)
    assert box.incoming(*web, "203.0.113.5", 40002) == (*web, "192.168.1.11", 50000)
    assert box.incoming(*web, "203.0.113.5", 80) is None
    assert Nat("203.0.113.5", 40001).outgoing("192.168.1.10", 51000, "198.51.100.80", 443) == ("203.0.113.5", 40001, "198.51.100.80", 443)
    assert len(range(1024, 65536)) == 64512
    assert options("cse-2024-1-cs-21")["A"].startswith("Source") and options("cse-2024-1-cs-21")["C"] == "Header Checksum"


# Lesson 7 ------------------------------------------------------------------------------------------------------------

@proves("trick-eight-minus", "ex-six-back", "ex-six-two", "ex-six-wrong")
def short_addresses():
    """Against Python's own reading and writing of addresses."""
    v6 = ipaddress.IPv6Address
    for _ in range(2000):
        a = v6(int("".join(r.choice(["0000", "0000", f"{r.randrange(1, 65536):04x}"]) for _ in range(8)), 16))
        if "::" in str(a) and "." not in str(a):
            seen = [g for g in str(a).split(":") if g]
            left = str(a).split("::")[0].count(":") + 1 if str(a).split("::")[0] else 0
            groups = a.exploded.split(":")
            assert all(g == "0000" for g in groups[left:left + 8 - len(seen)])
    assert str(v6("2001:0db8:0000:0000:00a0:0000:0000:0001")) == "2001:db8::a0:0:0:1"
    assert v6("fe80::8a2e:370:7334").exploded.split(":").count("0000") == 5 - 1 and v6("fe80::1").exploded.count("0000") == 6
    assert str(v6("2001:db8:0:0:1:0:0:1")) == "2001:db8::1:0:0:1"
    assert v6("::ffff:192.0.2.1").exploded.split(":").count("0000") == 5  # 8 - (ffff and two groups)
    for text, fine in (("::1", True), ("2001::25de::cade", False), ("::", True)):
        try:
            v6(text)
            assert fine
        except ValueError:
            assert not fine


@proves("trick-router-work", "ex-over-small", "ex-over-big", "ex-headers-cut")
def six_header():
    """Bits of both headers, and the share of data."""
    six = {"version": 4, "class": 8, "flow": 20, "length": 16, "next": 8, "hops": 8, "source": 128, "destination": 128}
    assert sum(six.values()) == 320 and len(six) == 8 and not {"checksum", "offset", "hlen"} & set(six) and "hops" in six
    share = lambda d, h: round(100 * d / (d + h + 20), 1)
    assert (share(40, 20), share(40, 40), share(1440, 20), share(1440, 40)) == (50, 40, 97.3, 96)


@proves("trick-tunnel-hop", "ex-tunnel-1400", "ex-tunnel-1300", "ex-tunnel-reach")
def tunnel():
    """A packet in a packet: the outer one loses a hop at each router, the inner one only at the exit."""
    inner, outer = 64, 64
    for _ in range(5):
        outer -= 1
    inner -= 1
    assert (inner, outer) == (63, 59)
    assert 1500 - 20 - 40 - 20 == 1420 and 1400 - 20 == 1380 and min(m for m in range(1500) if m - 20 >= 1280) == 1300


@proves("trick-minus-128", "ex-group-home", "ex-group-mac", "ex-group-tcp")
def groups():
    """The last 23 bits; and frames counted link by link."""
    mac = lambda g: "01:00:5e:" + ":".join(f"{(num(g) & 0x7FFFFF) >> s & 255:02x}" for s in (16, 8, 0))
    assert mac("239.1.1.5") == "01:00:5e:01:01:05" == mac("224.129.1.5") == mac("224.1.1.5") and mac("224.200.7.9") == "01:00:5e:48:07:09"
    for _ in range(500):
        a, b, c, d = r.randrange(224, 240), r.randrange(256), r.randrange(256), r.randrange(256)
        assert mac(f"{a}.{b}.{c}.{d}") == f"01:00:5e:{b - 128 if b > 127 else b:02x}:{c:02x}:{d:02x}"
    assert len({f"{a}.{b}.1.5" for a in range(224, 240) for b in (1, 129) if mac(f"{a}.{b}.1.5") == mac("224.1.1.5")}) == 32
    ways = [["web", "R2", "R1", "home", "switch", h] for h in ("laptop", "phone")]
    links = [x for w in ways for x in zip(w, w[1:])]
    assert (len(links), len(set(links))) == (10, 6)


finish("08-ip-packets")
