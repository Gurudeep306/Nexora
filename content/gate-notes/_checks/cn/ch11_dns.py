"""Chapter 11, DNS: every number of the lesson, its folded examples, tricks and practice, worked out by running lookups."""
from fractions import Fraction as F

from _libapp import Practice, Resolver, zones_of

n = lambda name, **k: len(Resolver(**k).ask(name))


def recursive(zones):
    """Messages each machine sends when every server hands the question on: a dict of sent, and who waits."""
    sent, waits, chain = {}, [], ["resolver", *zones]
    for i, who in enumerate(chain):
        if i + 1 < len(chain):
            sent[who] = sent.get(who, 0) + 1   # the question to the next
            waits.append(who)
        sent[who] = sent.get(who, 0) + 1       # its answer to the one before
    return sent, waits


# Who asks whom?
assert zones_of("www.example.com") == [".", "com", "example.com"] and n("www.example.com") == 3
sent, waits = recursive(zones_of("www.example.com"))
assert waits == ["resolver", ".", "com"] and sent["."] == 2 and sent["example.com"] == 1
assert (1000 * 1, 1000 * sent["."]) == (1000, 2000)

# How many? The number of pairs is the number of parts, as long as every part right of the host is a zone.
assert n("www.cse.example.edu") == 4 and n("ftp.lab.example.org") == 4 and n("www.example.com") + 1 == 4
import random
r = random.Random(1)
for _ in range(500):
    name = ".".join(r.choice("abcxyz") + str(i) for i in range(r.randint(3, 7)))
    assert n(name) == len(name.split("."))
shared = lambda name: [z for z in zones_of(name) if z != "cs.example.edu"]
assert len(Resolver(zones=shared).ask("mail.cs.example.edu")) == 3 != len("mail.cs.example.edu".split("."))
assert 40 + 30 + 20 + 2 == 92

# The cache
x = Resolver()
x.ask("www.example.com")
assert x.ask("mail.example.com") == ["example.com"] and x.ask("www.sample.com") == ["com", "sample.com"]
x = Resolver(a=60, ns=1000)
assert [len(x.ask("www.example.com", t)) for t in (0, 50, 70)] == [3, 0, 1]
assert F(8, 10) * 5 + F(2, 10) * (5 + 3 * 40) == 29 == 5 + F(2, 10) * 120
# The trick: what is left after the longest known ending is what the resolver asks.
for _ in range(300):
    x, seen = Resolver(), []
    for _ in range(5):
        name = ".".join(r.choice(p) for p in ("ab", "cd", "ef"))
        ends = [z for z in zones_of(name) if z == "." or any(o == z or o.endswith("." + z) for o in seen for o in [o.split(".", 1)[1]])]
        got = x.ask(name)
        assert got == ([] if name in seen else zones_of(name)[len(ends) - 1:]), (name, seen, got)
        seen.append(name)

# Records: MX of a domain, then A of its mail server. The domain is a zone itself, so its zones are given.
x = Resolver(zones=lambda name: [".", "com", "example.com"])
assert len(x.ask("example.com", type="MX")) + len(x.ask("mail.example.com")) == 3 + 1 == 4

# From address to name
turn = lambda a: ".".join(a.split(".")[::-1]) + ".in-addr.arpa"
assert turn("192.0.2.44") == "44.2.0.192.in-addr.arpa" and turn("203.0.113.7") == "7.113.0.203.in-addr.arpa" and turn("172.20") == "20.172.in-addr.arpa"
assert zones_of(turn("172.20.4.9")).index("20.172.in-addr.arpa") == 4
z = zones_of(turn("192.0.2.44"))
assert z.index("192.in-addr.arpa") < z.index("0.192.in-addr.arpa")

p = Practice("11-application-layer", "02")
p.is_("02-q01", {"A": False, "B": Resolver().ask("lib.example.org")[1] == "org", "C": False, "D": False})
x = Resolver()
x.known["NS", "example"] = 10**9
p.is_("02-q02", 4 + sum({".": 50, "example": 30, "shop.example": 16}[z] for z in x.ask("www.shop.example")))
p.is_("02-q03", n("a.b.example.co.in"))
x = Resolver(ns=86400, a=100)
p.is_("02-q04", sum(len(x.ask(name, t)) for t, name in ((0, "www.example.com"), (30, "www.example.org"), (90, "www.example.com"), (95, "ftp.example.com"))))
GIVES = {"A": "address", "CNAME": "name", "MX": "name", "NS": "name", "PTR": "name"}
p.is_("02-q05", {"A": GIVES["CNAME"] == "name", "B": GIVES["MX"] == "address", "C": GIVES["PTR"] == "address", "D": True})
p.is_("02-q06", {k: v == ("PTR", turn("203.0.113.9")) for k, v in {"A": ("PTR", "203.0.113.9.in-addr.arpa"), "B": ("PTR", "9.113.0.203.com"), "C": ("PTR", "9.113.0.203.in-addr.arpa"), "D": ("A", "9.113.0.203.in-addr.arpa")}.items()})
p.done()
