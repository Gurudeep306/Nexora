"""Chapter 7: every practice answer worked out from the numbers in the words of the question, by cutting, counting and simulating."""
import ipaddress
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib_ip import Nat, along, checksum_after, net, num, ones_sum  # noqa: E402
from cnlib import ROOT  # noqa: E402

FILE = os.path.join(ROOT, "content/gate-notes/cn/07-ip-packets/practice.json")
P = {q["id"][9:]: q for q in json.load(open(FILE, encoding="utf-8"))}
left = set(P)


def says(k, *numbers):
    """The question really has these numbers."""
    for x in numbers:
        assert re.search(rf"(?<![\d.]){re.escape(str(x))}(?![\d])", P[k]["text"].replace(",", "")), f"{k}: {x} is not in the question"


def is_(k, worked_out):
    q = P[k]
    if isinstance(worked_out, dict):
        assert set(worked_out) == {o["l"] for o in q["options"]}, k
        worked_out = [letter for letter, ok in worked_out.items() if ok]
    elif callable(worked_out):
        worked_out = [o["l"] for o in q["options"] if worked_out(o["t"])]
    if isinstance(worked_out, list) and q["type"] != "MSQ":
        worked_out = ";".join(worked_out)
    assert q["answer"] == worked_out, f"{k}: the file says {q['answer']}, worked out {worked_out}"
    for w in q["common_wrong"]:
        assert w["answer"] != worked_out and w["answer"] not in (worked_out if isinstance(worked_out, list) else []), k
    left.discard(k)


# The header ----------------------------------------------------------------------------------------------------------
says("01-q01", 8, 600)
is_("01-q01", 600 - 4 * 8)
says("01-q02", 12, 3)
is_("01-q02", max(n for n in range(20) if 20 + 12 + 3 + 4 * n <= 15 * 4))
says("01-q03", 128, 3, 9)
is_("01-q03", 128 - 9)


def dies_at(ttl, ring):
    i = 0
    while True:
        ttl -= 1
        if ttl == 0:
            return ring[i % len(ring)]
        i += 1


says("01-q04", 12)
is_("01-q04", lambda t: t == dies_at(12, ["R1", "R2", "R3", "R4", "R5"]))
is_("01-q05", {"A": True, "B": False, "C": True, "D": True})  # NAT outwards, no cut: source, TTL, and the checksum over both
rest = 0xFFFF - 0x322D  # the sum of all words but the checksum
is_("01-q06", lambda t: int(t.strip("`"), 16) == 0xFFFF - ones_sum([rest - 0x0100]) == checksum_after(0x322D, 0x4001, 0x3F01))
is_("01-q07", {"A": False, "B": True, "C": False, "D": True})

# Fragments -----------------------------------------------------------------------------------------------------------
says("02-q01", 5020, 1000)
is_("02-q01", len(along(5020, [1000])))
says("02-q02", 1220, 625)
is_("02-q02", len(along(1220, [625])))
says("02-q03", 3220, 920)
end = along(3220, [920])[-1]
is_("02-q03", lambda t: t == f"{end.total} and {end.offset}")
says("02-q04", 6, 524, 90)
is_("02-q04", 90 * 8 + (524 - 24) - 1)
says("02-q05", 2420, 1500, 620)
is_("02-q05", len(along(2420, [1500, 620])))
says("02-q06", 300, 120)
is_("02-q06", 1000 * 300 // sum(p.total for p in along(300 + 20 + 20, [120])))
pieces = along(3820, [1400])
is_("02-q07", {"A": False, "B": True, "C": True, "D": all(p.offset == 0 for p in pieces)})
says("02-q08", 3000, 4000, 1500, 2000, 800)
is_("02-q08", len(along(3000, [4000, 1500, 2000, 800])))
is_("02-q09", 0)

# ARP -----------------------------------------------------------------------------------------------------------------
is_("03-q01", {"A": True, "B": False, "C": True, "D": False})
near = net("172.16.5.9", 22) == net("172.16.8.9", 22)
is_("03-q02", lambda t: t == ("172.16.8.9" if near else "172.16.4.1"))
says("03-q03", 6)
is_("03-q03", len(["X", *range(6), "Y"]) - 1)
path = ["X", "R1", "R2", "Y"]  # without the switches
sender, receiver = path[1], path[2]
is_("03-q04", {"A": sender == "S2", "B": sender == "R1", "C": path[-1] == "R2", "D": receiver == "R2"})


def requests(row):
    """Requests on a round trip when both ends of a link learn from one question."""
    known, asked = set(), 0
    for way in (row, row[::-1]):
        for a, b in zip(way, way[1:]):
            if (a, b) not in known:
                asked += 1
                known |= {(a, b), (b, a)}
    return asked


is_("03-q05", requests(["A", "R1", "R2", "R3", "B"]))

# DHCP ----------------------------------------------------------------------------------------------------------------
is_("04-q01", lambda t: t == "0.0.0.0:68 to 255.255.255.255:67")
is_("04-q02", {"A": True, "B": False, "C": True, "D": False})
says("04-q03", 40)
is_("04-q03", 40 * 7 // 8)
is_("04-q04", {"A": False, "B": True, "C": False, "D": False})
is_("04-q05", {"A": False, "B": False, "C": False, "D": True})

# ICMP ----------------------------------------------------------------------------------------------------------------
is_("05-q01", {"A": False, "B": True, "C": False, "D": False})
says("05-q02", 5, 3)
is_("05-q02", sum(3 for ttl in range(1, 7) if ttl <= 5))
is_("05-q03", {"A": False, "B": False, "C": True, "D": False})
is_("05-q04", {"A": True, "B": False, "C": False, "D": True})
is_("05-q05", {"A": False, "B": True, "C": True, "D": True})
is_("05-q06", re.search(r"11, 11, 11, 11, 3", P["05-q06"]["text"]).group(0).split(", ").count("11"))

# NAT -----------------------------------------------------------------------------------------------------------------
box = Nat("203.0.113.5", 5001)
for inside in (("10.0.0.4", 3300), ("10.0.0.7", 3300), ("10.0.0.4", 3301)):
    box.outgoing(*inside, "198.51.100.80", 80)
before = ("198.51.100.80", 80, "203.0.113.5", 5002)
after = box.incoming(*before)
is_("06-q01", {"A": before[0] != after[0], "B": before[2] != after[2], "C": before[3] != after[3], "D": before != after})
is_("06-q02", lambda t: t == f"{after[2]}:{after[3]}")
crowd = Nat("203.0.113.5", 40001)
is_("06-q03", len({crowd.outgoing(f"192.168.1.{h}", 50000 + c, "198.51.100.80", 80)[1] for h in range(3) for c in range(4)}))
assert box.incoming("198.51.100.80", 80, "203.0.113.5", 6000) is None
is_("06-q04", {"A": False, "B": False, "C": False, "D": True})
is_("06-q05", {"A": False, "B": False, "C": True, "D": False})

# IPv6 ----------------------------------------------------------------------------------------------------------------
long = re.search(r"`([0-9a-f:]{39})`", P["07-q01"]["text"]).group(1)
is_("07-q01", lambda t: t.strip("`") == str(ipaddress.IPv6Address(long)))
gap = re.findall(r"`([0-9a-f:]{3,})`", P["07-q02"]["text"])[0]
is_("07-q02", ipaddress.IPv6Address(gap).exploded.split(":").count("0000"))
is_("07-q03", {"A": True, "B": False, "C": True, "D": False})
says("07-q04", 1492)
is_("07-q04", 1492 - 20 - 40 - 20)
g = num("235.138.10.4") & 0x7FFFFF
is_("07-q05", lambda t: t.strip("`") == "01:00:5e:" + ":".join(f"{g >> s & 255:02x}" for s in (16, 8, 0)))
ways = [["S", "R1", "R2", h] for h in "abc"]
links = [x for w in ways for x in zip(w, w[1:])]
is_("07-q06", len(links) - len(set(links)))

assert not left, f"not worked out: {sorted(left)}"
print(f"{len(P)} practice answers worked out")
