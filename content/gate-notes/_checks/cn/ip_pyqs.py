"""Every past question on IPv4 addressing, fragmentation, ARP, DHCP, ICMP and NAT.

Keys that can be computed are worked out again from the words of the question. Keys that rest on a fact of a
standard are listed in FACTS with that fact, so none is taken over silently.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib_ip import (Piece, along, aggregate, block, forward, inside, is_block, key, length, mask, net, num,  # noqa: E402
                     overlap, question, usable)

done = set()


def same(qid, found):
    k = key(qid)
    assert (abs(k - found) < 1e-9 if isinstance(k, float) else k == set(found)), f"{qid}: bank {k}, found {found}"
    done.add(qid)


def pick(options, test):
    return [k for k, v in options.items() if test(v)]


# Masks ----------------------------------------------------------------------------------------------------------
pairs = dict(A=("172.57.88.62", "172.56.87.233"), B=("10.35.28.2", "10.35.29.4"), C=("191.203.31.87", "191.234.31.88"), D=("128.8.129.43", "128.8.161.55"))
same("cse-2003-cs-82", pick(pairs, lambda p: net(p[0], "255.255.31.0") == net(p[1], "255.255.31.0")))

c1, c2 = ("203.197.2.53", "255.255.128.0"), ("203.197.75.201", "255.255.192.0")
one, two = net(c1[0], c1[1]) == net(c2[0], c1[1]), net(c1[0], c2[1]) == net(c2[0], c2[1])
same("cse-2006-cs-45", {(True, True): "A", (False, True): "B", (True, False): "C", (False, False): "D"}[one, two])

masks = dict(A="255.255.255.0", B="255.255.255.128", C="255.255.255.192", D="255.255.255.224")
same("cse-2010-cs-47", pick(masks, lambda m: net("10.105.1.113", m) != net("10.105.1.91", m)))

nets = [net(f"100.10.5.{x}", 30) for x in (2, 5, 6)]
assert nets[0] != nets[1] == nets[2]
same("cse-2019-cs-28", "C")

same("it-2004-it-26", pick(dict(A=14, B=30, C=62, D=126), lambda v: v == usable(length("255.255.255.192"))))
same("cse-2008-cs-57", pick(dict(A=1022, B=1023, C=2046, D=2047), lambda v: v == usable(length("255.255.248.0"))))
same("cse-2026-2-cs-23", usable(length("255.255.240.0")))
same("cse-2015-3-cs-38", (block("200.10.11.144/28")[0] & mask(27)) % 256 + 31 - 1)
same("cse-2012-cs-23", pick(dict(A=2**14, B=2**7, C=2**21, D=2**24), lambda v: v == 2 ** (24 - 3)))

could = [n for n in (19, 20, 21) if num("144.16.95.255") & ~mask(n) & 0xFFFFFFFF == ~mask(n) & 0xFFFFFFFF]
assert could == [19, 20, 21]
same("it-2006-cs-70", "D")

# Subnetting -----------------------------------------------------------------------------------------------------
# 64 departments: only D has at least 64 bit patterns, so the all-0 and all-1 subnets are counted here.
same("cse-2005-cs-27", pick(dict(A="255.255.0.0", B="255.255.64.0", C="255.255.128.0", D="255.255.252.0"),
                            lambda m: 2 ** (bin(num(m)).count("1") - 16) >= 64))
# 6 subnet bits: 2^10 - 2 hosts decides it. Only C has them, and C counts 62 subnets, the old convention.
same("cse-2007-cs-67", pick(dict(A=262142, B=262142, C=1022, D=1024), lambda h: h == usable(16 + 6)))

plans = dict(A=[(128, 192), (0, 128), (64, 128)], B=[(0, 192), (192, 128), (64, 128)], C=[(128, 128), (192, 192), (224, 192)], D=[(128, 128), (64, 192), (0, 192)])


def fits(plan):
    cidrs = [f"204.204.204.{a}/{length('255.255.255.' + str(m))}" for a, m in plan]
    if not all(map(is_block, cidrs)) or any(overlap(x, y) for i, x in enumerate(cidrs) for y in cidrs[:i]):
        return False
    room = sorted((usable(int(c[-2:])) for c in cidrs), reverse=True)
    return all(r >= n for r, n in zip(room, (100, 50, 50)))


same("it-2005-cs-76", pick(plans, fits))
assert question("it-2005-cs-76")["text"].count("204.204.201.0") == 1  # the misprint: the options are in 204.204.204.0

ports = dict(X=[97], Y=[80], R1=[135, 110], R2=[67, 155])
where = {(h, a): net(f"192.168.1.{a}", 27) for h, v in ports.items() for a in v}
same("it-2008-it-84", pick(dict(A=1, B=2, C=3, D=4), lambda v: v == len(set(where.values()))))
same("it-2008-it-85", pick(dict(A=("R2", 67), B=("R1", 110), C=("R1", 135), D=("R2", 155)), lambda p: where[p] == where["X", 97]))

# The drawing of 2022 Q12: every link between two layer-3 boxes and every Ethernet segment, the Internet link left out.
links = [("firewall", "top"), ("firewall", "left"), ("top", "web server"), ("top", "right"), ("left", "segment 1"), ("right", "segment 2")]
same("cse-2022-cs-12", pick(dict(A=3, B=12, C=6, D=8), lambda v: v == len(links)))

# CIDR -----------------------------------------------------------------------------------------------------------
same("cse-2024-2-cs-28", pick(dict(A="10.12.2.0/23", B="10.12.2.0/24", C="10.12.0.0/22", D="10.12.2.0/22"),
                              lambda c: is_block(c) and block(c) == (num("10.12.2.0"), num("10.12.3.255"))))

deals = dict(A=("245.248.136.0/21", "245.248.128.0/22"), B=("245.248.128.0/21", "245.248.128.0/22"),
             C=("245.248.132.0/22", "245.248.132.0/21"), D=("245.248.136.0/24", "245.248.132.0/21"))
same("cse-2012-cs-34", pick(deals, lambda d: d[0].endswith("/21") and d[1].endswith("/22") and all(map(is_block, d))
                            and all(inside(x, "245.248.128.0/20") for x in d) and not overlap(*d)))

offers = {"I": "202.61.84.0/21", "II": "202.61.104.0/21", "III": "202.61.64.0/21", "IV": "202.61.144.0/21"}
good = pick(offers, lambda c: is_block(c) and inside(c, "202.61.0.0/17"))
same("cse-2020-cs-38", {("I", "II"): "A", ("II", "III"): "B", ("III", "IV"): "C", ("I", "IV"): "D"}[tuple(good)])

offers = dict(A="202.16.0.0/19", B="202.17.64.0/19", C="202.16.32.0/19", D="202.17.24.0/19")
same("cse-2026-1-cs-46", pick(offers, lambda c: is_block(c) and inside(c, "202.16.0.0/15") and 2**13 >= 6000 > 2**12))

rows = ["12.20.164.0/22", "12.20.170.0/23", "12.20.168.0/23", "12.20.166.0/23"]
assert aggregate(rows) == ["12.20.164.0/22", "12.20.168.0/22"]
options = dict(A="12.20.164.0/20", B="12.20.164.0/22", C="12.20.164.0/21", D="12.20.168.0/22")
same("cse-2022-cs-45", pick(options, lambda c: c in aggregate(rows)))
assert not is_block(options["A"]) and not is_block(options["C"])

# Longest prefix match -------------------------------------------------------------------------------------------
t = [("128.75.43.0/24", "Eth0"), ("128.75.43.0/25", "Eth1"), ("192.12.17.5/32", "Eth3"), ("default", "Eth2")]
same("cse-2004-cs-55", pick(dict(A=("Eth1", "Eth2"), B=("Eth0", "Eth2"), C=("Eth0", "Eth3"), D=("Eth1", "Eth3")),
                            lambda v: v == (forward(t, "128.75.43.16"), forward(t, "192.12.17.10"))))
t = [("144.16.0.0/16", "A"), ("144.16.64.0/19", "B"), ("144.16.68.0/24", "C"), ("144.16.68.64/27", "D")]
same("it-2006-cs-63", forward(t, "144.16.68.117"))
t = [("200.150.0.0/16", 1), ("200.150.64.0/19", 2), ("200.150.68.0/24", 3), ("200.150.68.64/27", 4), ("default", 0)]
same("cse-2023-cs-55", forward(t, "200.150.68.118"))
t = [("131.16.0.0/12", 3), ("131.28.0.0/14", 5), ("131.19.0.0/16", 2), ("131.22.0.0/15", 1)]
same("cse-2014-3-cs-26", forward(t, "131.23.151.76"))
t = [("145.36.0.0/16", "B"), ("145.36.128.0/17", "C"), ("145.36.64.0/18", "A"), ("145.36.255.0/24", "E4"), ("default", "D")]
same("cse-2025-1-cs-30", forward(t, "145.36.109.70"))
t = [("128.96.170.0/23", "a"), ("128.96.168.0/23", "b"), ("128.96.166.0/23", "c"), ("128.96.164.0/22", "d"), ("default", "e")]
found = "".join(forward(t, f"128.96.{x}") for x in ("171.92", "167.151", "163.151", "165.121"))
same("cse-2015-2-cs-41", pick(dict(A="aced", B="adbe", C="bcde", D="bced"), lambda v: v == found))
t = [("10.1.1.0/24", 1), ("10.1.1.128/25", 2), ("10.1.1.64/26", 3), ("10.1.1.192/26", 4)]
same("cse-2024-1-cs-48", 20 * sum(forward(t, f"10.1.1.{h}") == 2 for h in (16, 72, 132, 191, 205)))

# Fragmentation --------------------------------------------------------------------------------------------------
same("cse-2014-3-cs-28", pick(dict(A=(1444, 0, 370), B=(1424, 1, 185), C=(1500, 1, 370), D=(1424, 0, 2960)), lambda r: r == along(4404, [1500])[2].row()))
f = along(8880 + 8 + 20, [1500])
same("cse-2015-2-cs-52", pick(dict(A=(6, 925), B=(6, 7400), C=(7, 1110), D=(7, 8880)), lambda v: v == (len(f), f[-1].offset)))
same("cse-2016-1-cs-53", len(along(1000, [100])))
same("cse-2018-cs-54", along(4500, [600])[2].offset)
f = along(7488 + 8 + 20, [1500])
same("cse-2025-2-cs-13", pick(dict(A=(5, 1488), B=(6, 88), C=(6, 108), D=(6, 116)), lambda v: v == (len(f), f[-1].total)))
same("cse-2024-1-cs-55", len(along(1420, [542, 360])))
same("cse-2025-1-cs-47", len(along(15020, [5000, 3000])))
f = along(200 + 20, [1000, 100, 1000])
arrived = sum(p.total for p in f)
same("cse-2004-cs-56", pick(dict(A=200, B=220, C=240, D=260), lambda v: v == arrived))
same("cse-2004-cs-57", pick(dict(A=325.5, B=354.5, C=409.6, D=512.0), lambda v: abs(v - 512 * 180 / arrived) < 0.06))
# "payload per frame, excluding overhead": the 20 bytes are not part of the 1200 and 400.
f = along(2100 + 20, [1220, 420])
same("it-2004-it-87", pick(dict(A=40, B=80, C=120, D=160), lambda v: v == 20 * len(f)))
assert 20 * len(along(2100 + 20, [1200, 400])) == 140  # the other reading is not among the options

p = Piece(300 * 8, 400 - 10 * 4, 0, 40)
last = p.start + p.data - 1
same("cse-2013-cs-37", pick(dict(A=("Last", 2400, 2789), B=("First", 2400, 2759), C=("Last", 2400, 2759), D=("Middle", 300, 689)), lambda v: v == ("Last", p.start, last)))
f = along(1420, [1500, 820])
assert [x.row() for x in f] == [(820, 1, 0), (620, 0, 100)]
same("cse-2021-1-cs-45", "AC")  # B: a router keeps no copy; D: the ports are in the first 4 data bytes, so in fragment 1

# The header -----------------------------------------------------------------------------------------------------
same("cse-2017-2-cs-20", (15 * 4 - 20 - 3) // 4)
same("cse-2014-3-cs-27", 2 ** (50 - 32) // 2 ** 10)
same("cse-2014-2-cs-25", 32 - 5 - 1)  # 5 routers, and the key also counts the receiver

FACTS = {
    "cse-2003-cs-27": ("D", "source routing is an IP option, so the sender can fix the route"),
    "it-2004-it-86": ("D", "ports are in the TCP and UDP headers"),
    "cse-2025-2-cs-8": ("D", "RIP travels inside UDP; ICMP is protocol 1, IGMP 2, OSPF 89"),
    "cse-2006-cs-5": ("C", "TTL ends a loop"),
    "cse-2010-cs-15": ("D", "TTL ends a loop"),
    "cse-2014-3-cs-25": ("D", "TTL and checksum change at every router; the offset changes when a router fragments"),
    "cse-2015-1-cs-22": ("B", "a plain router never touches the addresses; the length changes when it fragments"),
    "cse-2020-cs-15": ("D", "I: TTL and checksum change; II: static routes are enough; III: only the destination reassembles"),
    "cse-2024-2-cs-22": ("CD", "always changed: TTL, and so the checksum"),
    "cse-2024-2-cs-18": ("BC", "any router may fragment, only the destination reassembles"),
    "cse-2024-2-cs-13": ("B", "IP destination is Y; the MAC destination is the router R, a switch is never addressed"),
    "cse-2005-cs-24": ("D", "ARP: IP address in, MAC address out"),
    "cse-2019-cs-29": ("C", "an ARP request goes to the broadcast MAC address"),
    "cse-2021-1-cs-8": ("C", "ARP request: broadcast; reply: unicast"),
    "cse-2025-2-cs-6": ("B", "ARP as above; a TCP segment may carry data and an acknowledgement"),
    "cse-2016-1-cs-24": ("C", "DHCP hands out an address, it does not translate one"),
    "it-2006-cs-69": ("A", "a closed UDP port gives ICMP port unreachable, a closed TCP port a TCP reset"),
    "it-2005-cs-26": ("C", "TTL 1, 2, 3, … makes each router in turn send an ICMP message back; see the note in the plan"),
    "cse-2026-2-cs-12": ("C", "a client without an address can only broadcast"),
    "cse-2024-1-cs-21": ("AC", "outgoing: the source address, so also the checksum"),
}
for qid, (letters, fact) in FACTS.items():
    assert fact
    same(qid, letters)

import json  # noqa: E402
import pathlib  # noqa: E402

bank = json.loads(pathlib.Path("src/gate/questions.json").read_text(encoding="utf-8"))["questions"]
mine = {q["id"] for q in bank if q["subject"] == "cn" and q["topic"] in ("ip", "support")} | {"cse-2021-1-cs-8"}
assert done == mine, sorted(done ^ mine)
print(f"{len(done)} keys agree: {len(done) - len(FACTS)} worked out, {len(FACTS)} from a stated fact")
