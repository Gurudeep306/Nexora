"""Chapter 14: every worked example, every trick and every past question, and the figure files are current."""
import glob
import itertools
import os
import re
from math import comb, factorial, floor

import _pyqs14  # noqa: F401
from _figs14 import (BLOSSOM, C4, CHORD_LONG, CHORD_SHORT, CHORDS, CHORDS_BAD, CUBE, FORK, HOME, JOIN, K23S, K34, K5_LESS, K5_MINUS, KITE, LADDER, LESSONS, MOSER, OCTA,
                     PRISM, SPOKES, TAIL, THREE_TRI, TREE, TWO_PIECES, WASTE, W5, cycle, every, files, graph, path, star, text)
from _lib14 import (FOLDER, all_matchings, bipartite, chi, chi_edges, cover, covers, degree, greedy, grotzsch, independent, largest_matching, matchings, maximal_independent, maximal_matchings,
                    odd_pieces, of, perfect, planar, rim, random_graphs, rounds, table, up, ways)
from _tricks import finish, proves
from dmlib import ROOT
from graphlib import C, K, Kmn, P, Q, dodecahedron, grid, petersen

LETTERS = "abcdefghijklmn"
SOME = list(random_graphs(150))


def stale():
    return [n for n, v in files().items() if open(os.path.join(HOME, f"{n}.json"), encoding="utf-8").read() != text(v)]


# ── Lesson 1: colouring ─────────────────────────────────────────────────────
@proves("trick-low-degree")
def small_degrees_go_first():
    """If taking away degrees below k empties the graph, k colours do; the octahedron-like graph is stuck at k = 3 and still has χ = 3."""
    def empties(g, k):
        left = g
        while left.n():
            low = [v for v in left.vertices if left.degree(v) < k]
            if not low:
                return False
            left = left.delete_vertex(low[0])
        return True
    assert all(chi(g) <= k for g in SOME for k in (2, 3, 4) if empties(g, k))
    octa = graph(OCTA)
    assert {octa.degree(v) for v in octa.vertices} == {4} and not empties(octa, 3) and chi(octa) == 3
    assert empties(graph(TAIL), 3)


@proves("trick-triangles", "ex-tail", "ex-chord", "ex-less-one", "ex-join", "ex-spindle")
def colour_these():
    """Each graph's chromatic number by trying; the prism of the worked example too."""
    assert _pyqs14.forced(rim(5), [rim(5).vertices[-1], *rim(5).vertices[:2]]) is None or _pyqs14.forced(graph(W5), "oab") is None
    assert chi(graph(W5)) == 4 and chi(graph(PRISM)) == 3 and all(graph(PRISM).degree(v) == 3 for v in "abcdef")
    assert chi(graph(TAIL)) == 3 and (chi(graph(CHORD_SHORT)), chi(graph(CHORD_LONG))) == (3, 2)
    assert chi(graph(K5_LESS)) == 4 and all(chi(K(n).delete_edge(K(n).edges[0][0])) == n - 1 for n in range(3, 8))
    assert chi(graph(JOIN)) == 5 and graph(JOIN).max_clique() == 4
    assert chi(graph(MOSER)) == 4 and graph(MOSER).max_clique() == 3


@proves("trick-test-graphs", "trick-pairs-edges", "ex-wheel-six", "ex-few-edges", "ex-bit-strings")
def claims():
    """The bounds on every random graph, and the graphs that break the claims."""
    for g in SOME:
        k = chi(g)
        assert g.m() >= comb(k, 2) and degree(g) >= k - 1 and independent(g) >= up(g.n() / k) and g.max_clique() <= k <= degree(g) + 1
    assert C(5).max_clique() == 2 and chi(C(5)) == 3 and degree(K(4)) == 3
    assert C(5).max_clique() < 4 and K(3).max_clique() < 4 and graph(W5).max_clique() < 4 and chi(graph(W5)) == 4
    most = lambda m: max(k for k in range(1, 40) if comb(k, 2) <= m)
    assert most(14) == 5 and most(12) == 5 and Kmn(3, 4).m() == 12 and chi(Kmn(3, 4)) == 2 and most(20) == 6
    assert graph(W5).n() == 6 and chi(graph(W5)) == 4 and K(5).m() == 10 and chi(K(5)) == 5
    q = Q(4)
    assert q.n() == 16 and bipartite(q) and q.m() and q.diameter() == 4
    assert up(10 / 4) == 3 and comb(4, 2) == 6
    for g, x in ((C(6), 2), (C(7), 3), (rim(6), 3), (rim(5), 4), (petersen(), 3), (Q(3), 2)):
        assert chi(g) == x


@proves("ex-ways", "ex-ways-cycle")
def count_colourings():
    """Counted one by one."""
    assert ways(graph(KITE), 3) == 12 and ways(graph(cycle("abcde")), 3) == 30 == 48 - 18
    assert ways(graph(path("abcde")), 3) == 48 and ways(graph(C4), 3) == 18
    assert all(ways(C(n), k) == (k - 1) ** n + (-1) ** n * (k - 1) for n in range(3, 7) for k in (2, 3, 4))
    assert all(ways(graph(t), 3) == 3 * 2 ** (graph(t).n() - 1) for t in (TREE, path("abcd"), star("o", "abcd")))


@proves("ex-one-less", "ex-largest-degree")
def one_less_and_brooks():
    """Taking out a vertex or an edge costs at most one colour; Δ + 1 is reached only by complete graphs and odd cycles."""
    for g in SOME:
        k = chi(g)
        assert g.n() < 2 or all(chi(g.delete_vertex(v)) in (k, k - 1) for v in g.vertices)
        assert all(chi(g.delete_edge(e[0])) in (k, k - 1) for e in g.edges)
        if g.is_connected() and k == degree(g) + 1:
            assert g.m() == comb(g.n(), 2) or degree(g) == 2 and g.m() == g.n() and g.n() % 2
    assert chi(petersen()) == 3 and degree(petersen()) == 3 and chi(graph(every("abcde") + " ef")) == 5


@proves("ex-complement")
def complement_of_two_sides():
    """Every bipartite split of 9 vertices leaves 5 on one side; K4,5 reaches 5."""
    assert min(max(a, 9 - a) for a in range(10)) == 5 and chi(Kmn(4, 5).complement()) == 5


@proves("trick-earlier", "trick-colour-needs", "ex-greedy-complete", "ex-greedy-six", "ex-greedy-best", "ex-greedy-tree")
def greedy_orders():
    """Greedy in every order of small graphs."""
    for g in random_graphs(60, 6):
        worst = max(greedy(g, o) for o in itertools.permutations(g.vertices))
        best = min(greedy(g, o) for o in itertools.permutations(g.vertices))
        assert best == chi(g) and worst <= degree(g) + 1
    assert greedy(graph("ac cd db"), "abcd") == 3 and greedy(graph(C4), "abcd") == 2
    assert {greedy(graph(star("o", "abcde")), o) for o in itertools.permutations("oabcde")} == {2}
    assert max(greedy(C(n), o) for n in (4, 5, 6) for o in itertools.permutations(C(n).vertices)) == 3
    assert {greedy(K(4), o) for o in itertools.permutations(K(4).vertices)} == {4}
    six = graph(cycle("abcdef"))
    assert greedy(six, "adbcef") == 3 and greedy(six, "abcdef") == 2
    waste = graph(WASTE)
    assert waste.is_tree() and waste.n() == 8 and greedy(waste, "hgfedcba") == 4 and chi(waste) == 2
    colours = waste.greedy_colour(list("hgfedcba"))[0]
    assert {v: c + 1 for v, c in colours.items()} == dict(h=1, g=1, f=1, d=1, e=2, c=2, b=3, a=4)


@proves("trick-quarter", "trick-no-triangle", "ex-corner", "ex-map-ring", "ex-no-k4", "ex-six-easy")
def planar_graphs():
    """Planar graphs: 4 colours, 3 without a triangle, a vertex of degree 5 or less; the Grötzsch graph is not planar."""
    for g in SOME:
        if planar(g):
            assert chi(g) <= 4 and independent(g) >= up(g.n() / 4) and min(map(g.degree, g.vertices)) <= 5
            assert g.max_clique() > 2 or chi(g) <= 3
    assert independent(K(4)) == 1 and up(22 / 4) == 6 and up(13 / 4) == 4
    big = grotzsch()
    assert big.n() == 11 and big.max_clique() == 2 and chi(big) == 4 and not planar(big)
    d = dodecahedron()
    assert planar(d) and d.n() == 20 and d.m() == 30
    colours = {}
    assert not bipartite(d) and d._k_colourable(list(d.bfs_layers(d.vertices[0]) and d.vertices), colours, 3)
    assert not any(d.has_edge(a, b) for v in d.vertices for a, b in itertools.combinations(d.neighbours(v), 2))
    assert chi(graph("ab cd ac bd")) == 2 and chi(rim(5)) == 4 and chi(rim(4)) == 3
    assert planar(rim(5)) and rim(5).max_clique() == 3


# ── Lesson 2: bipartite ─────────────────────────────────────────────────────
@proves("trick-label", "ex-two-bits")
def labels():
    """The knight has two sides, the king has not; two changed bits give two complete graphs."""
    board = [(r, c) for r in range(5) for c in range(5)]
    gap = lambda a, b: sorted((abs(a[0] - b[0]), abs(a[1] - b[1])))
    assert bipartite(of(board, lambda a, b: gap(a, b) == [1, 2])) and not bipartite(of(board, lambda a, b: max(gap(a, b)) == 1))
    strings = ["".join(s) for s in itertools.product("01", repeat=3)]
    two = of(strings, lambda a, b: sum(x != y for x, y in zip(a, b)) == 2)
    assert sorted(len(c) for c in two.components()) == [4, 4] and two.m() == 12 and chi(two) == 4
    assert two.has_edge("000", "011") and not two.has_edge("000", "111")
    seven = graph("12 23 34 41 45 56 63")
    parts = seven.bipartition()[0]
    assert {frozenset(p) for p in parts} == {frozenset("135"), frozenset("246")} and not bipartite(graph("12 23 34 41 45 56 63 35"))


@proves("trick-same-side", "ex-tree-sides", "ex-two-chords", "ex-closed-walk")
def one_edge_more():
    """A new edge in a connected graph with two sides, and in two pieces; closed walks have even length."""
    for g in SOME:
        if not bipartite(g):
            continue
        side = {v: i for i, p in enumerate(g.bipartition()[0]) for v in p}
        piece = {v: i for i, c in enumerate(g.components()) for v in c}
        for a, b in itertools.combinations(g.vertices, 2):
            if not g.has_edge(a, b):
                more = graph(" ".join([*g.vertices, a + b, *(u + v for _, u, v in g.edges)]))
                assert bipartite(more) == (piece[a] != piece[b] or side[a] != side[b])
        steps = {v: {v} for v in g.vertices}
        for _ in range(7):
            steps = {v: {w for x in s for w in g.neighbours(x)} for v, s in steps.items()}
        assert all(v not in s for v, s in steps.items())
    assert not bipartite(C(5)) and chi(graph(TREE)) == 2 and all(chi(g) <= 2 for g in SOME if g.is_tree())
    assert bipartite(graph(CHORDS)) and not bipartite(graph(CHORDS_BAD)) and graph(CHORDS_BAD).has_edge("h", "a")


@proves("trick-too-many", "ex-fixed-sides", "ex-cube-sides", "ex-count-splits", "ex-other-side")
def count_two_sides():
    """n²/4 for every small n, the pieces and the degrees."""
    for g in SOME:
        assert not bipartite(g) or 4 * g.m() <= g.n() ** 2
        assert not bipartite(g) or ways(g, 2) == 2 ** len(g.components())
    assert max(a * (10 - a) for a in range(11)) == 25 and 4 * 6 == 24
    assert not bipartite(graph("ab bc ca d e f")) and 4 * 3 < 36
    cube = graph(CUBE)
    assert [len(p) for p in cube.bipartition()[0]] == [4, 4] and cube.m() == 12
    assert ways(graph(TWO_PIECES), 2) == 4 and 6 * 4 == 3 * 8 and 3 * 7 == 21


# ── Lesson 3: edge colouring ────────────────────────────────────────────────
@proves("trick-capacity", "trick-two-sides-delta", "ex-tree-edges", "ex-three-three", "ex-hub-edges", "ex-line-graph", "ex-petersen-edges")
def colour_edges():
    """χ′ by trying, on every random graph with up to 6 vertices, and the named ones."""
    for g in random_graphs(80, 6):
        if g.m():
            x = chi_edges(g)
            assert x in (degree(g), degree(g) + 1)
            assert not bipartite(g) or x == degree(g)
            assert g.m() <= degree(g) * (g.n() // 2) or x == degree(g) + 1
    less = graph(K5_MINUS)
    assert less.m() == 9 and degree(less) == 4 and chi_edges(less) == 5
    pet = petersen()
    assert pet.m() == 15 == 3 * (pet.n() // 2) and chi_edges(pet) == 4
    assert chi_edges(C(7)) == 3 and chi_edges(K(3)) == 3 and chi_edges(Kmn(4, 6)) == 6 and chi_edges(K(4)) == 3 and chi(K(4)) == 4
    assert chi_edges(graph("ob oc od oe of bg")) == 5 and chi_edges(Kmn(3, 3)) == 3
    assert chi_edges(graph(K23S)) == 5 == degree(graph(K23S))
    assert chi(graph(star("o", "abcde")).line_graph()) == 5
    assert all(chi(g.line_graph()) == chi_edges(g) for g in random_graphs(30, 5) if g.m())


TABLE = ["210", "112", "021"]
BUSY = [(r, "PQR"[c]) for r, line in zip("ABC", TABLE) for c, n in enumerate(line) for _ in range(int(n))]


@proves("trick-ghost", "trick-rooms", "ex-five-teams", "ex-eight-teams", "ex-exam-slots", "ex-three-teachers")
def timetables():
    """Rounds and periods, found by trying."""
    assert [chi_edges(K(n)) for n in (3, 4, 5, 6)] == [3, 3, 5, 5] and chi_edges(C(5)) == 3
    for n in (8, 10):  # the turning table: n − 1 full rounds, every pair once
        games = [[frozenset((n - 1, r))] + [frozenset(((r + i) % (n - 1), (r - i) % (n - 1))) for i in range(1, n // 2)] for r in range(n - 1)]
        assert all(len(set().union(*x)) == n for x in games) and len({g for x in games for g in x}) == comb(n, 2)
    assert comb(8, 2) == 28 == 7 * 4 and comb(9, 2) == 9 * 4 and comb(5, 2) == 10
    assert len(BUSY) == 10 and rounds(BUSY) == 4 and rounds(BUSY, 2) == 5
    assert rounds([("a", "b"), ("b", "c"), ("c", "a")], 2) == 3
    g = graph(LESSONS)
    assert g.m() == 7 and chi_edges(g) == 3 and {v for v in g.vertices if g.degree(v) == 2} == set("abqr") and g.degree("c") == g.degree("p") == 3


# ── Lesson 4: matching ──────────────────────────────────────────────────────
@proves("trick-one-edge", "trick-two-edges", "ex-square", "ex-star-count", "ex-ladder", "ex-given-edge")
def count_matchings():
    """Every matching listed."""
    assert [matchings(graph(" ".join([*LETTERS[:n], path(LETTERS[:n])]))) for n in range(1, 7)] == [1, 2, 3, 5, 8, 13]
    assert matchings(C(6)) == 18 == 13 + 5 and matchings(C(3)) == 4 and matchings(C(4)) == 7
    for g in random_graphs(60, 6):
        for eid, u, v in g.edges[:3]:
            assert matchings(g) == matchings(g.delete_edge(eid)) + (matchings(g.delete_vertex(u).delete_vertex(v)) if g.n() > 2 else 1)
        two = sum(len(m) == 2 for m in all_matchings(g))
        assert two == comb(g.m(), 2) - sum(comb(g.degree(v), 2) for v in g.vertices)
    biggest = lambda g: sum(len(m) == largest_matching(g) for m in all_matchings(g))
    p4 = graph(path("abcd"))
    assert biggest(p4) == 1 and biggest(p4.delete_edge(("b", "c"))) == 1 and biggest(graph("a d")) == 1
    assert comb(5, 2) - 5 == 5 and matchings(graph(star("o", "abcdef"))) == 7
    assert [grid(2, n).count_perfect_matchings() for n in range(1, 7)] == [1, 2, 3, 5, 8, 13] and graph(LADDER).count_perfect_matchings() == 3
    assert K(8).count_perfect_matchings() == 105 and K(6).count_perfect_matchings() == 15
    assert all(Kmn(k, k).count_perfect_matchings() == factorial(k) for k in (2, 3, 4))


@proves("trick-leaf", "trick-cover-stop", "ex-middle-edge", "ex-pieces-add", "ex-through-triangle", "ex-fork")
def grow_matchings():
    """Largest and maximal ones compared; serving the leaves first is largest on every tree tried."""
    for g in random_graphs(80, 7):
        big = largest_matching(g)
        assert min(map(len, maximal_matchings(g))) >= big / 2 and big <= g.n() // 2
        assert big <= cover(g)
        left, taken = g, 0
        while any(left.degree(v) == 1 for v in left.vertices):
            v = next(v for v in left.vertices if left.degree(v) == 1)
            left, taken = left.delete_vertex(v).delete_vertex(left.neighbours(v)[0]), taken + 1
        if not left.m():
            assert taken == big
    two = graph("xa xb ab yc yd cd xy")
    assert perfect(two) and tuple(map(frozenset, ("xa", "yc"))) in [tuple(sorted(m, key=lambda e: "y" in e)) for m in maximal_matchings(two)]
    p6 = graph(path("abcdef"))
    assert largest_matching(p6) == 3 and largest_matching(K(3)) == 1 and cover(K(3)) == 2
    assert (frozenset("bc"),) in maximal_matchings(graph(path("abcd"))) and largest_matching(graph(path("abcd"))) == 2
    assert largest_matching(K(5)) + largest_matching(K(3)) == 3
    b = graph(BLOSSOM)
    assert all(b.has_edge(*e) for e in ("ab", "bc", "cd", "de", "ef", "ec")) and perfect(b)
    f = graph(FORK)
    assert f.n() == 7 and largest_matching(f) == 2 and covers(f) == [{"b", "e"}] and up(7 / 2) == 4


@proves("trick-hub-out", "trick-unequal", "ex-odd-total", "ex-everybody-two", "ex-tree-perfect", "ex-three-arms", "ex-board")
def perfect_matchings():
    """Odd pieces, unequal sides, Hall's condition and equal degrees."""
    for g in SOME:
        if any(odd_pieces(g, s) > len(s) for k in range(3) for s in itertools.combinations(g.vertices, k) if k < g.n()):
            assert not perfect(g)
    s5 = graph(star("o", "abcde"))
    assert odd_pieces(s5, "o") == 5 and not perfect(s5)
    even = graph("oa ob bc od de")
    assert sorted(len(c) for c in even.delete_vertex("o").components()) == [1, 2, 2] and perfect(even)
    assert largest_matching(graph("a1 b1 a b 2")) == 1
    board = [(r, c) for r in range(8) for c in range(8) if (r, c) not in ((0, 0), (7, 7))]
    assert sorted(sum((r + c) % 2 == x for r, c in board) for x in (0, 1)) == [30, 32]
    assert [len(p) for p in grid(3, 3).bipartition()[0]] == [5, 4]
    assert largest_matching(K(7)) == 3
    for shift in itertools.permutations(range(4)):  # every graph with all degrees 2 made of two permutations
        if all(shift[i] != i for i in range(4)):
            assert perfect(graph(" ".join("abcd"[i] + "pqrs"[j] for i in range(4) for j in (i, shift[i]))))
    assert all(g.count_perfect_matchings() <= 1 for g in random_graphs(400) if g.n() % 2 == 0 and g.is_tree())
    assert graph(path(LETTERS[:10])).count_perfect_matchings() == 1 and graph(star("o", "abcdefghi")).count_perfect_matchings() == 0
    arms = graph(THREE_TRI)
    assert arms.n() == 10 and odd_pieces(arms, "o") == 3 and largest_matching(arms) == 4
    four = graph("a1 a2 b2 c1 c2 d1 d3 d4")
    assert largest_matching(four) == 3 and four.hall_violator(list("abcd")) in ({"a", "b", "c"},)


# ── Lesson 5: covers ────────────────────────────────────────────────────────
@proves("trick-out-in", "trick-above-k", "ex-all-but-one", "ex-wheel-cover", "ex-clique-swap", "ex-edge-cover")
def cover_numbers():
    """The chain of numbers on every random graph, and the named ones."""
    for g in SOME:
        k, m = cover(g), largest_matching(g)
        assert independent(g) + k == g.n() and m <= k <= 2 * m
        assert g.complement().max_clique() == g.n() - k
        for c in covers(g):
            assert all(v in c for v in g.vertices if g.degree(v) > k)
            assert all(set(g.neighbours(v)) <= c for v in g.vertices if v not in c)
        if all(g.degree(v) for v in g.vertices) and g.m() <= 10:
            assert min(s for s in range(1, g.m() + 1) if any(len(set("".join(u + v for _, u, v in e))) == g.n() for e in itertools.combinations(g.edges, s))) == g.n() - m
    assert covers(graph("ab bc")) == [{"b"}] and len(covers(K(3))) == 3 and cover(K(3)) == 2
    assert cover(K(5)) == 4 and independent(K(5)) == 1 and cover(graph(W5)) == 4 and independent(graph(W5)) == 2 and cover(C(5)) == 3
    assert 15 - 9 == 6 and up(6 / 2) == 3 and 12 - 5 == 7 and 11 - 4 == 7


@proves("ex-count-independent")
def count_independent_sets():
    """Every independent set listed, and its complement touches every edge."""
    def sets(g):
        subsets = [set(s) for k in range(g.n() + 1) for s in itertools.combinations(g.vertices, k)]
        got = [s for s in subsets if not any(u in s and v in s for _, u, v in g.edges)]
        assert len(got) == sum(all(u in s or v in s for _, u, v in g.edges) for s in subsets)
        return len(got)
    assert [sets(graph(" ".join([*LETTERS[:n], path(LETTERS[:n])]))) for n in range(1, 6)] == [2, 3, 5, 8, 13]


@proves("trick-middle", "ex-star-both", "ex-sides-both", "ex-count-maximal")
def maximal_sets():
    """All maximal independent sets listed."""
    sizes = lambda g: sorted({len(s) for s in maximal_independent(g)})
    for n in range(3, 11):
        p = graph(path(LETTERS[:n]))
        assert sizes(p)[0] == up(n / 3) and sizes(p)[-1] == up(n / 2) and sizes(C(n))[0] == up(n / 3)
    assert sizes(graph(path(LETTERS[:10])))[0] == 4 and sizes(graph(path(LETTERS[:10])))[-1] == 5 and up(14 / 3) == 5
    assert all(sizes(g)[0] >= up(g.n() / (degree(g) + 1)) for g in SOME)
    assert sizes(graph(star("o", "abcde"))) == [1, 5] and maximal_independent(graph(K34)) == {frozenset("abc"), frozenset("pqrs")}
    assert maximal_independent(graph(path("abcde"))) == {frozenset(s) for s in ("ace", "ad", "bd", "be")}


@proves("trick-any-cover", "ex-cross", "ex-jobs", "ex-odd-gap", "ex-rooks")
def cells_and_lines():
    """Kőnig on all random graphs with two sides, and the tables."""
    assert all(cover(g) == largest_matching(g) for g in SOME if bipartite(g))
    def both(*lines):
        g = table(*lines)
        assert cover(g) == largest_matching(g)
        return cover(g)
    assert both("1010", "1000", "0010", "1111") == 3 and both("1111", "1000", "1000") == 2
    assert both("1100", "1100", "1100", "0111") == 3 and both("1") == 1
    assert both("11111", "10001", "10001", "10001", "11111") == 4
    rooks = [(1, 2), (2, 5), (5, 4), (4, 1)]
    assert all(1 in p or 5 in p for p in rooks) and len({r for r, _ in rooks}) == len({c for _, c in rooks}) == 4
    assert largest_matching(C(5)) == 2 and cover(C(5)) == 3


assert floor(7 / 2) == 3 and graph(SPOKES).m() == 5 and every("ab") == "ab" and P(3).m() == 2
assert not stale(), f"run _figs14.py: {stale()}"
shown = "".join(open(f, encoding="utf-8").read() for f in glob.glob(os.path.join(ROOT, "content/gate-notes/dm", FOLDER, "*.md")))
asked = set(re.findall(r'spec="(dm-14-[^"]+)"', shown))
assert asked == set(files()), f"drawn but shown nowhere, or shown but not drawn: {asked ^ set(files())}"
finish(FOLDER)
