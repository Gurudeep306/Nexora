"""Chapter 13, digests, signatures, firewalls, TLS: every number of the lesson, its folded examples and practice."""
from fractions import Fraction as F
from math import exp, log, sqrt

from _libapp import Practice

toy = lambda text, values: sum(map(ord, text)) % values


def even_chance(N):
    """The first k with a clash more likely than not, counted with exact fractions."""
    none, k = F(1), 1
    while none > F(1, 2):
        none *= F(N - k, N)
        k += 1
    return k


assert even_chance(365) == 23 and even_chance(8) == 4 and even_chance(65536) in (301, 302) and round(1.18 * 256) == 302
assert round(sqrt(2 * log(2)), 2) == 1.18 and abs(exp(-23 ** 2 / 730) - 0.5) < 0.02
assert toy("Pay 12", 8) == toy("Pay 21", 8)

N, E, D = 33, 3, 7                                        # Asha's keys
assert (toy("Pay 100", 32), pow(27, D, N), pow(3, E, N)) == (27, 3, 27)
assert toy("Pay 900", 32) == 3 and toy("Pay 010", 32) == 27
assert pow(toy("Pay 900", 32), 43, 85) != 3 and pow(pow(toy("Pay 900", 32), 43, 85), E, N) != toy("Pay 900", 32)   # Eve's key does not help


def hops(path, src, dst):
    """The frames on a path: link addresses are written anew on every link."""
    return [{"mac": (a, b), "ip": (src, dst)} for a, b in zip(path, path[1:])]


def seen_at(node, path=("Q", "R1", "R2", "R3", "H")):
    frames = [f for f in hops(path, "Q", "H") if node in f["mac"]]
    return {m for f in frames for m in f["mac"]} & {"Q", "H"}, {f["ip"] for f in frames}


assert seen_at("R2") == (set(), {("Q", "H")}) and seen_at("R1")[0] == {"Q"} and seen_at("R3")[0] == {"H"}


def judge(rules, packet):
    """rules: (test, passes), read from the top."""
    return next(passes for test, passes in rules if test(packet))


FILTER = [(lambda p: p["way"] == "in" and p["kind"] == "TCP" and p["syn"] and not p["ack"], False),
          (lambda p: p["way"] == "in" and p["kind"] == "TCP" and p["port"] == 80, True),
          (lambda p: p["way"] == "out", True), (lambda p: True, False)]
seg = lambda way, port, syn, ack, kind="TCP": dict(way=way, port=port, syn=syn, ack=ack, kind=kind)
opens = lambda rules, way, port, client=50000: all(judge(rules, s) for s in (seg(way, port, 1, 0), seg("out" if way == "in" else "in", client, 1, 1)))

HTTPS = {"1.3": 1 + 1 + 1, "1.2": 1 + 2 + 1}
assert (40 * HTTPS["1.3"], 40 * 2, 40 * HTTPS["1.2"]) == (120, 80, 160) and 1500 - 36 - 20 == 1444

p = Practice("13-network-security", "02")
p.is_("02-q01", round(1.18 * 2 ** 10))
assert pow(pow(12, 27, 55), 3, 55) == 12
p.is_("02-q02", pow(12, 27, 55))
p.is_("02-q03", {"A": False, "B": True, "C": False, "D": True})
p.is_("02-q04", {"A": opens(FILTER, "in", 80), "B": judge(FILTER, seg("in", 80, 0, 1)), "C": opens(FILTER, "out", 80), "D": judge(FILTER, seg("in", 0, 0, 0, "ICMP"))})
p.is_("02-q05", 30 * (1 + HTTPS["1.3"] + 3))
p.is_("02-q06", next(m for m in range(1500, 0, -1) if m + 40 + 40 + 20 <= 1500))
p.done()
