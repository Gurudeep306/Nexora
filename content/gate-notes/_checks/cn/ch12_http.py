"""Chapter 12, HTTP: every number of the lesson, its folded examples, tricks and practice, from message-level runs."""
from fractions import Fraction as F
from math import ceil

from _libapp import Practice, fetch


def count(objects, keep):
    """Requests and connections for a page on S1 with (name, server) objects: every different file once."""
    files = list(dict.fromkeys([("html", "S1"), *objects]))
    return len(files), len({s for _, s in files}) if keep else len(files)


on = lambda n, server="S1": [(f"{server}{i}", server) for i in range(n)]
assert count(on(6), False) == (7, 7) and count(on(6), True) == (7, 1)
assert count(on(3), False)[1] == 4 and count(on(2) + on(1, "S2"), True) == (4, 2)
assert count(on(1) + on(1), True)[0] == 2                                   # the same picture twice is one file

def at_once(log):
    """The largest number of connections in use at one moment, from the messages of a run."""
    ups = sorted(t for t, who, what in log if who == "browser" and what == "SYN")
    return max(sum(u <= t < u + 2 for u in ups) for t in ups)

t, conns, _, log = fetch(6, False, 3)
assert (conns, at_once(log)) == (7, 3)

time = lambda *a, **k: fetch(*a, **k)[0]
assert [time(4, False), time(4, False, 2), time(4, True), time(4, True, 1, True)] == [10, 6, 6, 3]
assert time(9, False, 3) == 8 and time(5, False, 2) == 8 and time(5, True, 3) == 5
assert time(2, False, size=F(80, 100)) * 100 == 840 and time(2, True, size=F(80, 100)) * 100 == 640
for n in range(1, 25):
    for k in range(1, 9):
        assert (time(n, False, k) < time(n, True)) == (2 * ceil(n / k) < n)   # the trick of comparing
        assert time(n, True, 1, True) <= time(n, False, k)                    # nothing is faster than pipelining
assert time(10, False, 2) == time(10, True) and time(10, False, 3) == time(10, True) - 2 and 2 * ceil(10 / 3) == 8

# Pipelining: ready at 90 and 10, sent in the order of the requests
ready, sent = [90, 10], []
for r in ready:
    sent.append(max([r, *sent]))
assert sent == [90, 90]

# The cache
mean = lambda h, hit, miss: h * hit + (1 - h) * miss
assert mean(F(6, 10), 10, 210) == 90 == 10 + F(4, 10) * 200


def cache(wants, fresh, edits=()):
    """[(what happened, which version is given out)] for times of one file; versions are counted from its edits."""
    taken = checked = None
    out = []
    for t in wants:
        now = sum(e <= t for e in edits)
        if checked is not None and t < checked + fresh:
            out.append(("hit", taken))
            continue
        out.append(("miss" if taken is None else "304" if taken == now else "200", now))
        taken, checked = now, t
    return out


assert [x for x, _ in cache([0, 15, 25], 20)] == ["miss", "hit", "304"]
assert cache([0, 12, 30], 20, [5]) == [("miss", 0), ("hit", 0), ("200", 1)]   # at 12 s the old version is given out
load = F(40 * 300_000, 15_000_000)
assert load == F(8, 10) and (1 - F(4, 10)) * load == F(48, 100)

p = Practice("12-application-layer", "03")
objects = on(4) + on(3, "S2") + on(1, "S3")
p.is_("03-q01", count(objects, False)[1] + count(objects, True)[1])
p.is_("03-q02", count([("logo", "S1"), ("a", "S1"), ("b", "S1"), ("logo", "S1")], True)[0])
p.is_("03-q03", next(k for k in range(1, 13) if time(12, False, k) < time(12, True)))
p.is_("03-q04", int(60 * (time(5, False) - time(5, True))))
p.is_("03-q05", {"A": False, "B": True, "C": False, "D": True})
p.is_("03-q06", {"A": sent == sorted(sent), "B": fetch(3, True, 1, True)[1] > 1, "C": False, "D": sent[1] < sent[0]})
p.is_("03-q07", next(h for h in range(101) if mean(F(h, 100), 20, 320) <= 80))
p.done()
