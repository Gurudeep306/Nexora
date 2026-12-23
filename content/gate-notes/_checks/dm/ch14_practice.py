"""Chapter 14: every practice question worked out."""
import itertools

from _bank import Practice
from _figs14 import graph, path, star
from _lib14 import (FOLDER, bipartite, chi, chi_edges, cover, degree, greedy, grotzsch, independent, largest_matching, matchings, maximal_independent, maximal_matchings, of, perfect, planar, rim,
                    random_graphs, rounds, table, up, ways)
from graphlib import C, K, Kmn, Q, petersen

P = Practice(FOLDER)
SOME = list(random_graphs(120, 7, seed=140))


def always(claim, graphs):
    return all(claim(g) for g in graphs)


circle = of(range(7), lambda a, b: (a - b) % 7 in (1, 2, 5, 6))
P.is_("01-q01", chi(circle))
less = K(4).delete_edge(K(4).edges[0][0])
P.is_("01-q02", {l: chi(g) == 3 for l, g in zip("ABCD", (rim(6), less, Q(3), rim(5)))})
assert rim(6).n() == 7 and rim(5).n() == 6
P.is_("01-q03", max(k for k in range(30) if k * (k - 1) // 2 <= 20))
four = [K(4), rim(5), grotzsch(), *(g for g in SOME if chi(g) == 4)]
P.is_("01-q04", {"A": always(lambda g: g.max_clique() >= 3, four), "B": always(lambda g: degree(g) >= 3, four), "C": always(lambda g: not bipartite(g), four), "D": always(lambda g: g.m() >= 6, four)})
crown = graph(" ".join("abcd"[i] + "pqrs"[j] for i in range(4) for j in range(4) if i != j))
P.is_("01-q05", greedy(crown, "apbqcrds"))
short = graph(path("abcdefg"))
assert greedy(graph(path("abcdefghij")), "adbcefghij") == 3
P.is_("01-q06", max(greedy(short, o) for o in itertools.permutations("abcdefg")))
P.is_("01-q07", up(30 / 4))
assert 7 * 4 + 2 == 30
flat = [K(4), rim(5), *(g for g in SOME if planar(g))]
P.is_("01-q08", {"A": always(lambda g: chi(g) <= 4, flat), "B": always(lambda g: chi(g) < 4 or g.max_clique() == 4, flat),
                 "C": always(lambda g: 4 * cover(g) <= 3 * g.n(), flat), "D": always(lambda g: 4 * independent(g) > g.n(), flat)})

rules = {"A": lambda a, b: (a + b) % 2, "B": lambda a, b: abs(a - b) in (3, 4), "C": lambda a, b: abs(a - b) in (1, 3), "D": lambda a, b: a * b % 2 == 0}
P.is_("02-q01", {l: bipartite(of(range(1, 21), r)) for l, r in rules.items()})
walk = [1, 4, 7, 10, 13, 9, 5, 1]
assert all(abs(a - b) in (3, 4) for a, b in zip(walk, walk[1:])) and len(walk) == 8
P.is_("02-q02", 5 * 6 - 14)
P.is_("02-q03", "B")  # proof-odd: the two ways back meet after d ≤ 4 steps, and 2d + 1 ≤ 9
P.is_("02-q04", max(a * (11 - a) for a in range(12)))
P.is_("02-q05", ways(graph("ab bc cd"), 2) * ways(C(6), 2) * ways(graph("a"), 2))

wheel = rim(7)
hub = max(wheel.vertices, key=wheel.degree)
outer = [v for v in wheel.vertices if v != hub]
round_ = [outer[0]]
while len(round_) < 7:
    round_.append(next(w for w in wheel.neighbours(round_[-1]) if w != hub and w not in round_))
seen = {v: {i, (i + 3) % 7, (i - 1 + 3) % 7} for i, v in enumerate(round_)}
assert all(len(s) == 3 for s in seen.values())
P.is_("03-q01", chi_edges(wheel))
P.is_("03-q02", {l: chi_edges(g) == degree(g) + 1 for l, g in zip("ABCD", (K(5), K(6), C(9), Kmn(3, 5)))})
P.is_("03-q03", 11 * 10 // 2 // 5)
lessons = [(t, "PQR"[c]) for t, row in zip("ABC", ("201", "121", "020")) for c, n in enumerate(row) for _ in range(int(n))]
assert len(lessons) == 9
P.is_("03-q04", rounds(lessons))
P.is_("03-q05", rounds(lessons, 2))

P.is_("04-q01", matchings(C(7)))
P.is_("04-q02", sum(p[0] != 0 for p in itertools.permutations(range(5))))
hang = graph("12 13 14 45 46 67 78")
assert cover(hang) == 3
P.is_("04-q03", largest_matching(hang))
P.is_("04-q04", {"A": True, "B": always(lambda g: all(len(m) == largest_matching(g) for m in maximal_matchings(g)), SOME),
                 "C": always(lambda g: all(2 * len(m) >= largest_matching(g) for m in maximal_matchings(g)), SOME),
                 "D": always(lambda g: all(2 * len(m) == g.n() for m in maximal_matchings(g)), SOME)})
knows = {"A": "13", "B": "24", "C": "13", "D": "3", "E": "245"}
P.is_("04-q05", {l: len(set("".join(knows[p] for p in who))) < len(who) for l, who in zip("ABCD", ("AB", "BE", "ACD", "ABC"))})
P.is_("04-q06", {l: perfect(g) for l, g in zip("ABCD", (C(8), graph(star("o", "abcdefg")), petersen(), Kmn(3, 5)))})

P.is_("05-q01", 18 - 7)
P.is_("05-q02", {"A": always(lambda g: independent(g) + cover(g) == g.n(), SOME), "B": always(lambda g: largest_matching(g) <= cover(g), SOME),
                 "C": always(lambda g: largest_matching(g) == cover(g), SOME), "D": always(lambda g: cover(g) <= 2 * largest_matching(g), SOME)})
assert all(min(map(len, maximal_independent(C(n)))) == up(n / 3) for n in range(3, 11))
P.is_("05-q03", up(20 / 3))
cells = table("01010", "11101", "01000", "10011", "00010")
assert cover(cells) == 4
P.is_("05-q04", largest_matching(cells))
two = [g for g in SOME if bipartite(g) and g.m()]
some = [g for g in SOME if g.m()]
facts = {"A": lambda g: largest_matching(g) == cover(g), "B": lambda g: cover(g) + independent(g) == g.n(), "C": lambda g: chi_edges(g) == degree(g), "D": lambda g: 2 * largest_matching(g) <= g.n()}
P.is_("05-q05", {l: always(f, two) and not always(f, some) for l, f in facts.items()})
P.done()
