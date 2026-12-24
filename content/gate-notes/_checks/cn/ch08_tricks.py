"""Chapter 8: every trick works where it says and fails where it says; every folded example is worked out."""
import os
import random
import sys
from itertools import product

sys.path.insert(0, os.path.dirname(__file__))
from _lib_routing import INF, Net, broken, key, walk
from _tricks import finish, proves

r = random.Random(8)


# ------------------------------------------------------------- lesson 1: forwarding and routing
@proves("trick-one-packet", "ex-who-sort")
def jobs():
    """Sorted by what they change: this packet, or the table."""
    changes = {"send vector": "table", "look up": "packet", "Dijkstra": "table", "lower TTL": "packet"}
    assert [j for j, c in changes.items() if c == "table"] == ["send vector", "Dijkstra"]


@proves("ex-who-break")
def gap():
    """Before the next vector A still points to B; afterwards the direct link of cost 5 is best."""
    g = Net("A B 1, B C 1, A C 5")
    assert g.hop("A", "C") == {"B"} and g.but("B", "C").dist()["A", "C"] == 5 and g.but("B", "C").hop("A", "C") == {"C"}


@proves("ex-who-static", "ex-trace-line", "ex-trace-loop", "ex-trace-back", "trick-arrows")
def chains():
    """The chains and rings of next hops in the examples."""
    assert walk({"A": "B", "B": "A"}, "A", "C", 4) == list("ABABA")
    assert walk({"P": "Q", "Q": "S", "S": "T"}, "P", "T", 8) == list("PQST")
    ring = walk({"A": "B", "B": "C", "C": "A"}, "A", "D", 6)
    assert len(ring) == 7 and ring[-1] == "A" and all(walk({"A": "B", "B": "C", "C": "A"}, x, "D", 50)[-1] != "D" for x in "ABC")
    there, back = walk({"A": "B", "B": "D"}, "A", "D", 9), walk({"D": "C", "C": "A"}, "D", "A", 9)
    links = lambda p: {frozenset(x) for x in zip(p, p[1:])}
    assert len(links(there) | links(back)) == 4
    # Any set of next hops: a start delivers exactly when its chain meets no router twice.
    for _ in range(500):
        t = {x: r.choice([y for y in "ABCDZ" if y != x]) for x in "ABCD"}
        for x in t:
            p = walk(t, x, "Z", 40)
            assert (p[-1] == "Z") == (len(set(p)) == len(p))


# ------------------------------------------------------------- the past questions
SIX = Net("R1 R2 6, R1 R3 3, R2 R3 2, R2 R4 7, R3 R5 9, R4 R5 1, R4 R6 8, R5 R6 4")
FIVE = Net("N1 N2 1, N5 N2 3, N5 N4 4, N2 N3 6, N4 N3 2")
K4 = Net("A B, A C, A D, B C, B D, C D")
TABLES = Net("A B, A C, B C, B D, C D, C E, D E, D F, E F")


def link(a, b):
    return frozenset((a, b))


def around(g, a, b):
    """The cheapest way between two ends without their own link."""
    return g.but(a, b).dist()[a, b]


def invent(n=6, more=0.4, top=9):
    names = "ABCDEFG"[:n]
    links = {(names[i], names[r.randrange(i)]) for i in range(1, n)} | {(a, b) for a in names for b in names if a > b and r.random() < more}
    return Net(", ".join(f"{a} {b} {r.randint(1, top)}" for a, b in sorted(links)))


@proves("cse-2010-cs-54")
def own_ends():
    """A link is unused exactly when its own ends have a cheaper way around; one pair of routers alone is another question."""
    assert around(SIX, "R1", "R2") == 5 and around(SIX, "R4", "R6") == 5
    for g in [SIX] + [invent() for _ in range(150)]:
        assert g.unused() == {l for l, w in g.cost.items() if around(g, *l) < w}
    d, best = SIX.dist(), SIX.dist()["R1", "R6"]
    used = {l for l, w in SIX.cost.items() for a, b in (tuple(l), tuple(l)[::-1]) if d["R1", a] + w + d[b, "R6"] == best}
    assert len(SIX.cost) - len(used) == 5, used


@proves("cse-2010-cs-55")
def costs_fell():
    """After falls only, a link that drops out has its cheaper way around over a changed link; after a rise the raised one can drop out."""
    after = SIX.but("R1", "R2", 2).but("R4", "R6", 2)
    assert after.unused() == {link("R5", "R6")} and around(after, "R5", "R6") == 3
    for _ in range(150):
        g = invent()
        l = r.choice(sorted(g.cost, key=sorted))
        h = g.but(*l, r.randint(1, g.cost[l]))
        assert all(l == x or around(h.but(*l), *x) >= h.cost[x] for x in h.unused() - g.unused())
    tri = Net("A B 1, B C 1, A C 3")
    assert tri.unused() == {link("A", "C")} and tri.but("A", "B", 5).unused() == {link("A", "B")}


@proves("cse-2021-2-cs-45")
def one_sum_each():
    """The smallest sum, not the smallest report."""
    cost, p, q = dict(X=3, Y=2, Z=5), dict(X=7, Y=6, Z=5), dict(X=4, Y=6, Z=8)
    sums = lambda t: {n: cost[n] + t[n] for n in cost}
    assert sums(p) == dict(X=10, Y=8, Z=10) and sums(q) == dict(X=7, Y=8, Z=13)
    assert min(p, key=p.get) == "Z" and min(sums(p), key=sums(p).get) == "Y"


@proves("it-2007-cs-60")
def bounds_on_an_entry():
    """Three bounds refuse three options."""
    cost = dict(A=8, E=10, D=12, G=6)
    to_b = dict(A=40, E=27, D=8, G=24)
    refused = {"C": 16 != 0, "B": 21 > cost["A"], "D": 8 < min(cost.values()) + min(to_b.values())}
    assert all(refused.values()) and min(cost.values()) + min(to_b.values()) == 14 and key("it-2007-cs-60") == {"A"}


@proves("it-2005-cs-85-1")
def count_links():
    """The three wrong costs, and a network where more links are cheaper."""
    d = TABLES.dist()
    assert d["A", "D"] == d["C", "F"] == d["D", "A"] == 2
    assert SIX.dist()["R1", "R2"] == 5 < SIX.c("R1", "R2")


@proves("cse-2011-cs-52", "cse-2011-cs-53")
def five_nodes():
    """Two entries decide; N4's old word gives 10; the truth is infinite; two rounds need new vectors."""
    d = FIVE.dist()
    v = {a: {b: d[a, b] for b in FIVE.nodes} for a in FIVE.nodes}
    g = FIVE.but("N2", "N3", 2)
    v["N2"]["N3"] = v["N3"]["N2"] = 2
    one = g.round(v)
    assert (min(2 + 1, 2 + 8), min(2 + 3, 2 + 4)) == (one["N3"]["N1"], one["N3"]["N5"]) == (3, 5)
    assert one["N4"] != v["N4"]
    gone = g.but("N1", "N2")
    one["N2"]["N1"] = INF
    assert one["N4"]["N1"] == 8 and gone.round(one)["N3"]["N1"] == 10 and gone.dist()["N3", "N1"] == INF


@proves("cse-2022-cs-47")
def first_to_speak():
    """Equal rates give 1/2, a double rate gives 2/3."""
    for rate, want in ((1, 1 / 2), (2, 2 / 3)):
        assert abs(sum(r.expovariate(rate) < r.expovariate(1) for _ in range(60000)) / 60000 - want) < 0.01


@proves("it-2005-cs-85-2")
def count_climbs():
    """101 after 100 rounds; with 16 as infinity it ends long before."""
    d, down = TABLES.dist(), TABLES.but("A", "B").but("A", "C")
    v = w = {a: {b: d[a, b] for b in TABLES.nodes} for a in TABLES.nodes}
    ended = None
    for k in range(1, 101):
        v, w = down.round(v), down.round(w, 16)
        ended = ended or (w["F"]["A"] == INF and k)
    assert v["F"]["A"] == 101 and ended == 15


FACTS = dict(
    RIP=dict(family="distance vector", algorithm="Bellman-Ford", carrier="UDP 520", inside=True, areas=False),
    OSPF=dict(family="link state", algorithm="Dijkstra", carrier="IP 89", inside=True, areas=True),
    BGP=dict(family="path vector", algorithm="policy", carrier="TCP 179", inside=False, areas=False),
)


@proves("it-2005-cs-29", "cse-2025-2-cs-7", "cse-2014-2-cs-23", "cse-2017-2-cs-9", "cse-2023-cs-15")
def names_and_facts():
    """What each family builds on, from RFC 2453, 2328 and 4271; BGP is the case where each trick stops."""
    assert key("it-2005-cs-29") == {"B"} and key("cse-2025-2-cs-7") == {"A"} == key("cse-2014-2-cs-23")
    true = {i for i, ok in dict(I=FACTS["RIP"]["family"] == "distance vector", II="UDP" in FACTS["RIP"]["carrier"], III="TCP" in FACTS["OSPF"]["carrier"], IV=FACTS["OSPF"]["family"] == "link state").items() if ok}
    assert true == {"I", "II", "IV"} and key("cse-2017-2-cs-9") == {"C"}
    o = FACTS["OSPF"]
    assert key("cse-2023-cs-15") == {k for k, ok in dict(A=o["algorithm"] == "Bellman-Ford", B=o["algorithm"] == "Dijkstra", C=not o["inside"], D=o["areas"]).items() if not ok}
    assert FACTS["BGP"]["family"] not in ("distance vector", "link state")


@proves("cse-2014-1-cs-23", "it-2008-it-67")
def options_that_fall():
    """Which options one false statement removes."""
    left = lambda options, false: {k for k, o in options.items() if not false & set(o.split())}
    assert left(dict(A="S1 S2 S4", B="S2 S3", C="S1 S2 S3", D="S1 S4"), {"S2"}) == {"D"} == key("it-2008-it-67")
    assert left(dict(A="S1 S2 S3", B="", C="S1 S2", D="S1 S3"), {"S2"}) == {"B", "D"} and key("cse-2014-1-cs-23") == {"D"}


# ------------------------------------------------------------- lesson 2: shortest paths
def first_hops(g, a):
    return {t: g.hop(a, t) for t in g.nodes if t != a}


@proves("trick-cost-order", "ex-order", "ex-twice")
def rising_costs():
    """Closing the cheapest open router closes them in the order of the final costs; the runs of the examples."""
    def run(g, s):
        cost, final, wrote = {s: 0}, [], {}
        while len(final) < len(g.nodes):
            u = min((x for x in cost if x not in final), key=cost.get)
            final.append(u)
            for v in g.adj(u):
                if v not in final and cost[u] + g.c(u, v) < cost.get(v, INF):
                    cost[v] = cost[u] + g.c(u, v)
                    wrote.setdefault(v, []).append(cost[v])
        return final, cost, wrote
    for _ in range(200):
        g = invent()
        final, cost, _ = run(g, "A")
        assert [cost[x] for x in final] == sorted(cost.values()) and all(cost[x] == g.dist()["A", x] for x in g.nodes)
    final, cost, _ = run(Net("S A 4, S B 1, A B 2, A C 1, B C 6"), "S")
    assert final == list("SBAC") and cost == dict(S=0, B=1, A=3, C=4)
    final, cost, _ = run(Net("S A 2, S B 3, A C 4, B C 2"), "S")
    assert final[2] == "B" and cost["C"] == 5
    assert run(Net("S D 10, S A 3, A D 5, S B 4, B D 3"), "S")[2]["D"] == [10, 8, 7]


@proves("trick-link-test")
def difference_over_a_link():
    """Final costs differ by at most the link; all zeros pass without being right."""
    for _ in range(200):
        g, d = (h := invent()), h.dist()
        assert all(abs(d["A", x] - d["A", y]) <= w for (x, y), w in ((tuple(l), w) for l, w in g.cost.items()))


@proves("ex-table")
def all_by_b():
    """Every entry of A names B."""
    g = Net("A B 2, A C 5, B C 1, B D 7, C D 3, D E 1")
    assert first_hops(g, "A") == {t: {"B"} for t in "BCDE"} and [g.dist()["A", t] for t in "BCDE"] == [2, 3, 6, 7]
    assert first_hops(Net("S A 4, S B 1, A B 2, A C 1, B C 6"), "S") == {t: {"B"} for t in "ABC"}


@proves("trick-own-ends", "ex-tie", "ex-when-unused", "ex-pair")
def empty_links():
    """The examples by trying every pair of routers."""
    assert Net("A B 2, B C 3, A C 6, C D 1").unused() == {link("A", "C")}
    assert Net("A B 2, B C 3, A C 5").unused() == set()
    assert [x for x in range(1, 11) if link("A", "C") in Net(f"A B 2, B C 4, A C {x}").unused()] == [7, 8, 9, 10]
    g = Net("S A 1, A T 1, S B 1, B T 2, A B 5")
    d = g.dist()
    used = {l for l, w in g.cost.items() for a, b in (tuple(l), tuple(l)[::-1]) if d["S", a] + w + d[b, "T"] == d["S", "T"]}
    assert g.unused() == {link("A", "B")} and len(g.cost) - len(used) == 3


# ------------------------------------------------------------- lesson 3: flooding
@proves("trick-tree-plus", "ex-flood-star", "ex-flood-ring", "ex-flood-all")
def one_flood():
    """2E - N + 1 by walking the copies; sending back as well makes 2E."""
    for _ in range(200):
        g = invent(r.randint(3, 7))
        n, e = len(g.nodes), len(g.cost)
        assert sum(g.flood("A")) == 2 * e - n + 1 == (n - 1) + 2 * (e - n + 1) and sum(len(g.adj(x)) for x in g.nodes) == 2 * e
    ring = Net("A B, B C, C D, D E, E F, A F")
    assert ring.flood("A") == [2, 2, 2, 1] and sum(Net("M A, M B, M C, M D").flood("A")) == 4
    assert sum(sum(K4.flood(x)) for x in "ABCD") == 36


@proves("trick-multiply", "ex-limit-ring", "ex-limit-waste", "ex-flood-tail")
def hop_limit():
    """Copies per hop without memory, and the reach of a limit."""
    assert K4.flood("A", False, 5) == [3 * 2 ** (k - 1) for k in range(1, 6)]
    assert K4.flood("A", False, 3) == [3, 6, 12] and sum(K4.flood("A")) == 9
    ring = Net("A B, B C, C D, D E, E F, A F").dist()
    assert max(ring["A", x] for x in "BCDEF") == 3
    assert Net("A B, A C, B C, C D").flood("A", False, 3) == [2, 3, 3]


# ------------------------------------------------------------- lesson 4: distance vector
def update(cost, said):
    """All sums for one destination, by neighbour."""
    return {n: cost[n] + said[n] for n in cost}


def rounds(g, v=None):
    """Vectors of round 0, 1, 2, ... until nothing changes."""
    out = [v or g.first()]
    while (w := g.round(out[-1])) != out[-1]:
        out.append(w)
    return out


@proves("trick-bound-entry", "ex-larger", "ex-three", "ex-backwards")
def one_update():
    """The sums of the examples; the bounds hold for invented updates and do not decide everything."""
    assert update(dict(X=4, Y=1), dict(X=2, Y=7)) == dict(X=6, Y=8) and update(dict(X=4, Y=1), dict(X=6, Y=3)) == dict(X=10, Y=4)
    assert update(dict(X=4, Y=1), dict(X=3, Y=9)) == dict(X=7, Y=10)
    links = dict(X=2, Y=4, Z=1)
    assert update(links, dict(X=9, Y=5, Z=8)) == dict(X=11, Y=9, Z=9) and update(links, dict(X=3, Y=8, Z=5)) == dict(X=5, Y=12, Z=6)
    assert next(z for z in range(20) if 3 + z > 8) == 6
    for _ in range(300):
        c, s = ({n: r.randint(1, 9) for n in "XYZ"} for _ in range(2))
        assert min(update(c, s).values()) >= min(c.values()) + min(s.values())


@proves("trick-links-minus-one", "ex-line", "ex-late", "ex-same-round")
def when_it_ends():
    """Rounds = links of the slowest best path (fewest links at a tie) - 1; one more when tables start empty."""
    def links(g, a, b):
        d, at, k = g.dist(), {a}, 0
        while b not in at:
            at, k = {y for x in at for y in g.hop(x, b)}, k + 1
        return k
    for _ in range(200):
        g = invent(r.randint(3, 6))
        slow = max(links(g, a, b) for a in g.nodes for b in g.nodes if a != b)
        assert len(rounds(g)) - 1 == slow - 1 <= len(g.nodes) - 2
        empty = {a: {b: 0 if a == b else INF for b in g.nodes} for a in g.nodes}
        assert len(rounds(g, empty)) - 1 == slow
    four = rounds(Net("A B 1, B C 1, C D 1, A D 9"))
    assert [v["A"]["D"] for v in four[:3]] == [9, 9, 3]
    assert len(rounds(Net("A B, B C, C D, D E"))) - 1 == 3 == len(rounds(Net("A B 1, B C 1, C D 1, D E 1, A E 9"))) - 1
    assert [v["A"]["D"] for v in rounds(Net("A B 1, B C 2, B D 9, C D 1"))][1:3] == [10, 4]


@proves("trick-two-entries", "ex-no-news", "ex-detour", "ex-only-entry")
def good_news():
    """The falls of the examples, round by round."""
    costs = lambda o, x: [v[x][0] for v in o]
    o = broken(Net("P Q 5, Q R 1, R S 1"), "P", "Q", "P", 3, 2)
    assert costs(o, "Q")[0] == 2 and costs(o, "R") == [6, 3, 3, 3] and costs(o, "S") == [7, 7, 4, 4]
    g = Net("A B 6, A C 1, C B 2")
    assert g.dist() == g.but("A", "B", 4).dist()
    o = broken(Net("X Y 9, Y Z 1, X Z 5"), "X", "Y", "X", 1, 2)
    assert o[0]["Z"] == (5, "X") and o[1]["Z"] == (3, "Y")
    g = Net("A B 2, B C 5, C D 1, A D 9")
    v = {a: {b: g.dist()[a, b] for b in g.nodes} for a in g.nodes}
    v["B"]["C"] = v["C"]["B"] = 1
    h = g.but("B", "C", 1)
    assert [h.round(v)["D"]["A"], h.round(h.round(v))["D"]["A"]] == [8, 4]


# ------------------------------------------------------------- lesson 5: counting to infinity
LINE = Net("A B, B C")
TAIL = Net("A B, B C, A C, C D")


@proves("trick-smallest-plus", "ex-sixteen", "ex-dear", "ex-rise")
def the_count():
    """Smallest cost + 1 per round with unit links; the examples; other links add their cost."""
    two = lambda v: (v["A"][0], v["B"][0])
    assert [two(v) for v in broken(LINE, "B", "C", "C", 4)] == [(2, 3), (4, 3), (4, 5), (6, 5), (6, 7)]
    for n in range(3, 7):
        line = Net(", ".join(f"{x} {y}" for x, y in zip("ABCDEF"[:n], "BCDEF")))
        a, b = line.nodes[-2:]
        low = [min(c for x, (c, _) in v.items() if x != b) for v in broken(line, a, b, b, 30)]
        assert low == [2 + k for k in range(31)]
    ends = broken(LINE, "B", "C", "C", 20, limit=16)
    assert next(k for k, v in enumerate(ends) if two(v) == (INF, INF)) == 14
    assert [two(v) for v in broken(Net("A B 4, B C 1"), "B", "C", "C", 2)] == [(5, 9), (13, 9), (13, 17)]
    o = broken(Net("X Y 4, Y Z 1, X Z 50"), "X", "Y", "X", 60, 60)
    assert o[0]["Y"] == (6, "Z") and o[-1]["Y"] == (51, "Z") and o[-1]["Z"] == (50, "X")


@proves("trick-first-wins", "ex-q-first", "ex-p-first", "ex-triggered")
def first_message():
    """The order of the two messages, played out; shares of rates and of a period."""
    def play(times):
        p, q = (2, "Q"), (INF, None)
        for _, who in sorted(times):
            if who == "P":
                q = (1 + p[0], "P") if p[0] < INF else (INF, None)
            else:
                p = (1 + q[0], "Q") if q[0] < INF else (INF, None)
        return p, q
    assert play([(5, "Q"), (10, "P")]) == ((INF, None), (INF, None)) and play([(3, "P"), (5, "Q")]) == ((4, "Q"), (3, "P"))
    assert abs(sum(r.expovariate(3) < r.expovariate(1) for _ in range(60000)) / 60000 - 0.75) < 0.01
    assert abs(sum(r.uniform(0, 30) < 2 for _ in range(60000)) / 60000 - 1 / 15) < 0.01


@proves("trick-loop-of-two", "ex-split-line", "ex-poison-triangle", "ex-who-hears")
def horizons():
    """Trees are cured by split horizon, the triangle is not."""
    for _ in range(100):
        g = invent(5, 0, 1)
        leaf = next(x for x in g.nodes if len(g.adj(x)) == 1)
        o = broken(g, leaf, g.adj(leaf)[0], leaf, 6, rule="split")
        assert all(c == INF for x, (c, _) in o[-1].items() if x != leaf) and all(v[x][0] in (INF, g.dist()[x, leaf]) for v in o for x in g.nodes)
    assert broken(LINE, "B", "C", "C", 1, rule="split")[1]["A"][0] == INF
    o = broken(TAIL, "C", "D", "D", 5, rule="split")
    assert o[1]["A"] == (3, "B") and o[1]["B"] == (3, "A") and o[2]["C"][0] == 4 and o[5]["C"][0] == 7
    by = dict(D="C", F="C", G="E")
    assert {to: "".join(x for x in by if by[x] != to) for to in "ACE"} == dict(A="DFG", C="G", E="DF")


# ------------------------------------------------------------- lesson 6: link state
@proves("trick-link-twice", "ex-database", "ex-square")
def packets():
    """Entries are 2E; all floods cost N(2E - N + 1); the square is done after two hops."""
    for _ in range(100):
        g = invent(r.randint(3, 7))
        n, e = len(g.nodes), len(g.cost)
        assert sum(len(g.adj(x)) for x in g.nodes) == 2 * e and sum(sum(g.flood(x)) for x in g.nodes) == n * (2 * e - n + 1)
    g = Net("A B 1, B C 2, C D 1, A D 4, A C 2")
    hops = Net("A B, B C, C D, A D, A C").dist()
    assert sum(sum(g.flood(x)) for x in "ABCD") == 28 and max(hops[a, b] for a in "ABCD" for b in "ABCD") == 2
    three = Net("A B 2, A C 5, B C 1")
    assert three.hop("A", "C") == {"B"} and three.dist()["A", "C"] == 3


@proves("ex-old-map")
def two_maps():
    """A with the old map and B with the new one point at each other; with one map they do not."""
    old = Net("A B 1, B C 1, A C 5")
    new = old.but("B", "C")
    assert old.hop("A", "C") == {"B"} and new.hop("B", "C") == {"A"} and new.hop("A", "C") == {"C"}


@proves("trick-what-to-whom", "ex-who-says", "ex-race-detour", "ex-count-both")
def both_methods():
    """What each family sends, the hops of the news, and the messages of both."""
    sends = dict(DV=("everybody", "neighbours"), LS=("neighbours", "everybody"))
    assert sends["DV"] == sends["LS"][::-1]
    line = Net("A B, B C, C D, D E").dist()
    assert max(min(line["A", y], line["E", y]) for y in "ABCDE") == 2
    o = [broken(Net("A B, B C, C D, D E, A E"), "A", "E", to, 4) for to in "ABCDE"]
    assert max(next(k for k, v in enumerate(x) if v == x[-1]) for x in o) == 2
    g = Net("A B 1, B C 1, C D 1, D E 1, A C 5, B D 5")
    assert (len(g.nodes), len(g.cost), len(rounds(g)) - 1) == (5, 6, 3)
    assert 3 * sum(len(g.adj(x)) for x in g.nodes) == 36 and sum(sum(g.flood(x)) for x in g.nodes) == 40


# ------------------------------------------------------------- lesson 7: protocols
@proves("trick-carriers", "ex-rip-hops", "ex-hops-cost", "ex-designated")
def protocols():
    """Carriers and limits from the RFCs; hops against costs; pairs on a LAN."""
    assert [p for p, f in FACTS.items() if f["carrier"][:3] in ("UDP", "TCP")] == ["RIP", "BGP"]
    assert 15 + 1 >= 16
    slow, hops = Net("A D 10, A B 1, B C 1, C D 1"), Net("A D, A B, B C, C D")
    assert hops.hop("A", "D") == {"D"} and slow.hop("A", "D") == {"B"} and slow.dist()["A", "D"] == 3
    for n in range(3, 20):
        dr = {link(a, b) for a in range(n) for b in range(n) if a != b and (a < 2 or b < 2)}
        assert len(dr) == 2 * n - 3
    assert 10 * 9 // 2 - 17 == 28


@proves("trick-own-name", "ex-own-name", "ex-as-ring", "ex-policy")
def as_paths():
    """Paths grow by the own name; whoever is in one refuses it; the ring takes the shorter list, a policy need not."""
    def spread(g, origin):
        path = {origin: [origin]}
        for _ in g.nodes:
            offers = {x: [[n] + path[n][1:] if n == origin else path[n] for n in g.adj(x) if n in path and x not in path[n]] for x in g.nodes if x != origin}
            path = {origin: [origin]} | {x: [x] + min(o, key=lambda p: (len(p), p)) for x, o in offers.items() if o}
        return path
    ring = spread(Net("A B, B C, C D, D E, A E"), "A")
    assert ring["D"] == list("DEA") and spread(Net("A B, B C, C D"), "A")["D"] == list("DCBA")
    tri = spread(Net("P Q, Q R, P R"), "P")
    assert "Q" not in tri["R"] and "P" in tri["Q"] and tri["Q"] == ["Q", "P"]
    offers = {(1, (7, 9)), (2, (3, 4, 9))}  # (local preference, path)
    best = max(offers, key=lambda o: (o[0], -len(o[1])))[1]
    assert (5, *best) == (5, 3, 4, 9) and 4 in best


@proves("trick-equal-parts", "ex-two-areas", "ex-three-levels", "ex-best-areas")
def levels():
    """Rows by listing them; the minimum lies at the root, or at the divisors beside it."""
    def rows(*sizes):
        """What a router of group (0, 0, ...) keeps: every network, cut where it leaves the own group."""
        out = set()
        for net in product(*(range(k) for k in sizes)):
            k = next((i for i, x in enumerate(net) if x), len(net) - 1)
            out.add(net[: k + 1])
        return len(out)
    assert rows(3, 4) == 6 and rows(2, 5) == 6 and rows(5, 5, 4) == 12 and rows(10, 10) == 19
    assert {a: rows(a, 12 // a) for a in (2, 3, 4, 6)} == {2: 7, 3: 6, 4: 6, 6: 7}
    for n in range(4, 200):
        div = [a for a in range(1, n + 1) if n % a == 0]
        best = min(n // a + a - 1 for a in div)
        near = max(a for a in div if a * a <= n), min(a for a in div if a * a >= n)
        assert best == min(n // a + a - 1 for a in near) and best >= 2 * n ** 0.5 - 1 - 1e-9


if __name__ == "__main__":
    finish("08-routing")
