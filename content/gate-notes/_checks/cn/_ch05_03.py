"""Chapter 5, lesson 3: the spanning tree. Trees by the standard's tie-break here, by the rule of GATE 2006 in _lib_mac."""
import random
from itertools import product

from _lib_mac import Network
from _tricks import proves
from cnlib import key


def tree(cables, cost=None):
    """cables: [(a, b)]. Returns (distance, {switch: cable upwards}, {(switch, cable) that is blocked}).
    By relaxation, with the order of the standard: distance, then the neighbour, then the cable (as the neighbour's port)."""
    cost = cost or [1] * len(cables)
    names = sorted({x for c in cables for x in c})
    dist, up = {names[0]: 0}, {}
    for _ in names:
        for i, c in enumerate(cables):
            for a, b in (c, c[::-1]):
                if a in dist and b != names[0]:
                    new = (dist[a] + cost[i], a, i)
                    if b not in dist or new < (dist[b], *up[b]):
                        dist[b], up[b] = new[0], new[1:]
    blocked = set()
    for i, (a, b) in enumerate(cables):
        far = max((dist[a], a), (dist[b], b))[1]
        if up.get(far, (0, None))[1] != i:
            blocked.add((far, i))
    return dist, {s: i for s, (_, i) in up.items()}, blocked


def toward(cables, blocked):
    return {(s, next(x for x in cables[i] if x != s)) for s, i in blocked}


def behind(cables, blocked, switch):
    """{neighbour: switches that are reached through it}, by cutting the tree at this switch."""
    open_ = [c for i, c in enumerate(cables) if not any(j == i for _, j in blocked)]
    out = {}
    for c in open_:
        if switch in c:
            first = next(x for x in c if x != switch)
            seen, todo = {switch, first}, [first]
            while todo:
                here = todo.pop()
                for d in open_:
                    if here in d:
                        new = next(x for x in d if x != here)
                        if new not in seen:
                            seen.add(new)
                            todo.append(new)
            out[first] = seen - {switch}
    return out


def ring(n):
    return [(i, i % n + 1) for i in range(1, n + 1)]


TRIANGLE, SQUARE = [(1, 2), (1, 3), (2, 3)], [(1, 2), (1, 3), (2, 4), (3, 4)]

r = random.Random(5)
for _ in range(400):  # against the messages of _lib_mac: same distances, always a tree
    n = r.randint(2, 7)
    cs = [(r.randint(1, i - 1), i) for i in range(2, n + 1)] + [tuple(sorted(r.sample(range(1, n + 1), 2))) for _ in range(r.randint(0, 5))]
    d, up, no = tree(cs)
    ports = {s: {i + 1: f"c{i}" for i, c in enumerate(cs) if s in c} for s in range(1, n + 1)}
    assert Network(ports, {"h": "c0"}).tree_by_messages(r.random())[0] == d
    assert len(no) == len(cs) - (n - 1) and len(up) == n - 1


def storm(cables, start, steps):
    """How many copies are on the cables at each crossing, and how many each switch has received."""
    air = [(i, s) for i, c in enumerate(cables) for s in [next(x for x in c if x != start)] if start in c]
    counts, got = [], {}
    for _ in range(steps):
        counts.append(len(air))
        new = []
        for i, s in air:
            got[s] = got.get(s, 0) + 1
            new += [(j, next(x for x in c if x != s)) for j, c in enumerate(cables) if s in c and j != i]
        air = new
    return counts, got


@proves("trick-too-many", "ex-loop-copies", "ex-loop-square", "ex-loop-three", "cse-2005-cs-26")
def loops():
    """Two copies for ever; 4 copies at B; 3, 6, 12, … on three cables; none left on a tree."""
    counts, got = storm([(1, 2), (1, 2)], 1, 4)
    assert counts == [2] * 4 and got[2] == 4
    assert storm(TRIANGLE, 1, 9)[0] == [2] * 9 and storm(SQUARE, 1, 9)[0] == [2] * 9
    many = storm([(1, 2)] * 3, 1, 10)[0]
    assert many[:2] == [3, 6] and many[-1] == 3 * 2**9 == 1536
    assert storm([(1, 2), (1, 3), (2, 4)], 1, 9)[0][-1] == 0
    assert 5 - (4 - 1) == 2
    key("cse-2005-cs-26", "B")


@proves("trick-distances", "ex-build-ring", "ex-build-diagonal", "ex-build-double", "cse-2006-cs-82")
def build():
    """The blocked ports of the triangle, the ring, the square with a diagonal and the double cable; the 2006 order."""
    assert toward(TRIANGLE, tree(TRIANGLE)[2]) == {(3, 2)}
    d, _, no = tree(ring(5))
    assert d == {1: 0, 2: 1, 5: 1, 3: 2, 4: 2} and toward(ring(5), no) == {(4, 3)}
    dia = [(4, 2), (4, 3), (2, 1), (3, 1), (2, 3)]
    assert toward(dia, tree(dia)[2]) == {(4, 3), (3, 2)}
    # cable i leaves S1 through port i + 1; it arrives at S2's port 2 - i
    assert tree([(1, 2), (1, 2)])[2] == {(2, 1)} and 2 - 1 == 1
    crossed = Network({1: {1: "x", 2: "y"}, 2: {2: "x", 1: "y"}}, {"h": "x"})
    assert crossed.tree()[1] == {2: 1}  # by the own lower index it is the other way round
    # 2006: B3 serves the LANs of B4 and B2 (the network itself is checked in mac_ethernet.py)
    key("cse-2006-cs-82", "A")


@proves("trick-cut-here", "ex-behind-root", "ex-behind-ring", "ex-behind-detour", "cse-2006-cs-83")
def tables():
    """S4 of the square finds S1, S2 and S3 behind one port; so does S4 of the ring; the detour passes 5 switches."""
    at = lambda cs, s: behind(cs, tree(cs)[2], s)
    assert at(SQUARE, 4) == {2: {1, 2, 3}} and at(SQUARE, 3) == {1: {1, 2, 4}}
    assert at(TRIANGLE, 1) == {2: {2}, 3: {3}}
    assert at(ring(5), 4) == {5: {1, 2, 3, 5}}
    way, here = [3], 3
    while here != 4:
        here = next(n for n, who in at(ring(5), here).items() if 4 in who)
        way.append(here)
    assert way == [3, 2, 1, 5, 4]
    key("cse-2006-cs-83", "A")


@proves("trick-was-it-used", "ex-break-spare", "ex-break-other", "ex-break-time")
def breaks():
    """Without S1–S2, S3–S4 or S1–S3: the tree again; 50 s."""
    without = lambda cut: [c for c in SQUARE if c != cut]
    d, _, no = tree(without((1, 2)))
    assert d == {1: 0, 3: 1, 4: 2, 2: 3} and not no  # ex-break
    before = tree(SQUARE)
    assert toward(SQUARE, before[2]) == {(4, 3)}
    assert tree(without((3, 4)))[0] == before[0]
    cs = without((1, 3))
    d, up, _ = tree(cs)
    assert d[3] == 3 and cs[up[3]] == (3, 4)
    assert 20 + 15 + 15 == 50


# ---- practice
for cs in ([p for p in product(range(1, 7), repeat=2) if p[0] < p[1]][:9],):
    assert len(tree(cs)[2]) == 9 - 5 == 4  # q01
six = [(1, 4), (1, 5), (4, 2), (5, 2), (5, 6), (2, 3), (6, 3)]
d, _, no = tree(six)
assert d == {1: 0, 4: 1, 5: 1, 2: 2, 6: 2, 3: 3} and toward(six, no) == {(2, 5), (3, 6)}  # q02
assert tree([(1, 2), (1, 3), (3, 2), (2, 4)], [100, 19, 19, 4])[0][4] == 42  # q03
assert behind(ring(6), tree(ring(6))[2], 2)[3] == {3, 4}  # q04
d, _, no = tree([(1, 2), (2, 3)])
assert d[3] == 2 and not no  # q05
