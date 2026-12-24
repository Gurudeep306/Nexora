"""Chapter 6: every practice answer worked out from the words of the question, mostly by looking at every address."""
import json
import math
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib_ip import aggregate, block, cover, dot, forward, inside, is_block, length, net, num, overlap, smallest_block, usable  # noqa: E402
from cnlib import ROOT  # noqa: E402

FILE = os.path.join(ROOT, "content/gate-notes/cn/06-ip-addressing/practice.json")
P = {q["id"][9:]: q for q in json.load(open(FILE, encoding="utf-8"))}
left = set(P)


def is_(k, worked_out):
    q = P[k]
    if callable(worked_out):
        got = [o["l"] for o in q["options"] if worked_out(o["t"])]
        worked_out = got if q["type"] == "MSQ" else ";".join(got)
    assert q["answer"] == worked_out, f"{k}: the file says {q['answer']}, worked out {worked_out}"
    for w in q["common_wrong"]:
        assert w["answer"] != worked_out and w["answer"] not in (worked_out if isinstance(worked_out, list) else []), k
    left.discard(k)


bits = lambda n: math.ceil(math.log2(n))
size = lambda b: 2 ** (32 - int(b.split("/")[1]))
first = lambda b: num(b.split("/")[0])
span = lambda b: range(first(b), first(b) + size(b))
table = lambda text: [tuple(c.strip() for c in row) for row in re.findall(r"^\| ([^|]+) \| (R\d) \|$", text, re.M)]


def out(rows, address):
    """The longest row that holds the address, tried by hand."""
    fit = [(0 if p == "default" else int(p.split("/")[1]), hop) for p, hop in rows if p == "default" or num(address) in span(p)]
    return max(fit)[1] if fit else None


is_("01-q01", lambda a: format(num(a), "032b").startswith("10"))
is_("01-q02", 2.0 ** -2 + 2.0 ** -3)
is_("01-q03", lambda a: any(num(a) in span(b) for b in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")))
is_("01-q04", 2 ** (54 - 32 - bits(2000)))
is_("01-q05", 32 + bits(5000) + bits(1000))
is_("01-q06", lambda a: format(num(a), "032b") == re.search(r"`([01 ]+)`", P["01-q06"]["text"]).group(1).replace(" ", ""))

is_("02-q01", usable(length("255.255.252.0")))
is_("02-q02", lambda a: num(a) == num(net("10.20.77.200", 21)) + 2 ** 11 - 1)
is_("02-q03", lambda a: net(a, "255.255.252.0") == net("172.16.35.7", "255.255.252.0"))
A = net("10.1.200.5", "255.255.0.0") == net("10.1.90.7", "255.255.0.0")
B = net("10.1.200.5", "255.255.128.0") == net("10.1.90.7", "255.255.128.0")
is_("02-q04", {(True, True): "A", (True, False): "B", (False, True): "C", (False, False): "D"}[A, B])
is_("02-q05", lambda m: num("172.20.47.255") != num(net("172.20.47.255", m)) + 2 ** (32 - length(m)) - 1)
is_("02-q06", 3 + 3)
is_("02-q07", len({net(f"192.168.5.{x}", 26) for x in (5, 70, 66, 130, 199)}))


def plan(text):
    parts = [("198.51.100" + x) for x in text.split(", ")]
    return (all(is_block(p) for p in parts) and all(size(p) - 2 >= h for p, h in zip(parts, (90, 40, 60)))
            and not any(overlap(a, b) for i, a in enumerate(parts) for b in parts[:i]))


is_("02-q08", plan)

is_("03-q01", lambda b: is_block(b) and set(span(b)) == set(range(num("10.8.16.0"), num("10.8.23.255") + 1)))
is_("03-q02", len(cover(num("198.51.100.64"), num("198.51.101.127"))))
is_("03-q03", lambda b: is_block(b) and size(b) >= 3002 and inside(b, "198.18.0.0/15"))
rest = set(span("203.0.112.0/21")) - set(span("203.0.116.0/22")) - set(span("203.0.112.0/23"))
is_("03-q04", lambda b: is_block(b) and set(span(b)) == rest)
joined = set(aggregate(["10.6.4.0/24", "10.6.5.0/24", "10.6.6.0/23", "10.6.8.0/23"]))
is_("03-q05", lambda b: b in joined)
is_("03-q06", len(aggregate([f"10.4.{x}.0/24" for x in (1, 2, 3, 4)])))

rows = table(P["04-q01"]["text"])
assert len(rows) == 5
is_("04-q01", lambda hop: hop == out(rows, "10.20.57.3"))
is_("04-q02", sum(out(rows, a) == "R5" for a in ("10.20.31.1", "10.20.40.1", "10.21.0.1", "10.20.64.1", "10.19.255.1")))
old = [("172.16.0.0/16", "A"), ("172.16.128.0/17", "B"), ("default", "C")]
is_("04-q03", lambda a: out(old, a) != out(old + [("172.16.160.0/19", "D")], a))
is_("04-q04", sum(out([("192.0.0.0/20", "R1"), ("192.0.4.0/22", "R2"), ("192.0.6.0/24", "R3"), ("192.0.8.0/21", "R4")], dot(a)) == "R1" for a in span("192.0.0.0/20")))
r5 = [("10.1.8.0/22", "R1"), ("10.1.8.0/24", "R2"), ("10.1.10.0/23", "R3"), ("10.1.11.128/25", "R4")]
is_("04-q05", 50 * sum(out(r5, a) == "R3" for a in ("10.1.8.200", "10.1.9.1", "10.1.10.7", "10.1.11.5", "10.1.11.127", "10.1.11.130")))

is_("05-q01", max(p for p in range(33) if usable(p) >= 1002))
is_("05-q02", lambda b: is_block(b) and first(b) == num("203.0.112.0") + 5 * 128)
sub = max(p for p in range(33) if usable(p) >= 28)
is_("05-q03", 2 ** (23 - 18) * 2 ** (sub - 23))
is_("05-q04", lambda a: num(a) in span("198.51.100.32/27")[1:-1] and a != "198.51.100.33")
is_("05-q05", "C")  # near works: address and mask are fine. An address fails too: not the DNS server.

assert not left, f"not worked out: {sorted(left)}"
print(f"{len(P)} practice questions worked out")
