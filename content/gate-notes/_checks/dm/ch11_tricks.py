"""Chapter 11: every trick proved, also where it is said to fail, and every folded example worked out."""
import itertools
import os
import sys
from fractions import Fraction

sys.path.insert(0, os.path.dirname(__file__))
import _figs11 as figs
import ch11_pyqs  # noqa: F401  (the keys are worked out there)
from _lib11 import *
from _tricks import finish, proves
from graphlib import C, K, Kmn, P, Q, W, pyq_cse_2012_cs_26

data = lambda name: figs.FIGS[name]["data"]


# ── Lesson 1: add up the degrees ────────────────────────────────────────────
@proves("trick-round-down", "cse-2017-2-cs-23", "it-2004-it-37", "cse-1994-a-2-5")
def divide_and_round_down():
    """2m over d, rounded down, is reached exactly when that many vertices have m pairs; otherwise there is no such graph at all."""
    for n in range(2, 8):
        assert all(g.n() <= 2 * g.m() // min(g.degree_sequence()) for g in ATLAS[n] if min(g.degree_sequence()))
    for d in range(1, 8):
        for m in range(1, 45):
            n = 2 * m // d
            some = [k for k in range(d + 1, n + 1) if comb(k, 2) >= m]
            assert bool(some) == (comb(n, 2) >= m and n > d)
            if some:
                extra = 2 * m - n * d
                each = [d + extra // n + (i < extra % n) for i in range(n)]
                assert graphic(sorted(each, reverse=True)) and max(some) == n
    assert (16 // 4, comb(4, 2)) == (4, 6) and 40 // 3 == 13 and 50 // 3 == 16
    # A largest degree instead: 25 edges with degrees at most 3 need 17 vertices.
    assert min(n for n in range(4, 30) if n * 3 >= 50) == 17 and graphic([3] * 16 + [2])
    assert 54 - 6 * 2 - 3 * 4 == 30 and 6 + 3 + 10 == 19
    ring = Graph(range(5), [(i, (i + k) % 5) for i in range(5) for k in (1, 2)], directed=True)
    assert ring.m() == 5 * 2


@proves("trick-average")
def around_the_average():
    """Some degree is at least the average and some is at most it; the average itself need not occur."""
    for g in small():
        d = g.degree_sequence()
        assert d[-1] <= Fraction(2 * g.m(), g.n()) <= d[0]
    assert graphic("3 3 3 1 1 1") and 2 not in seq("3 3 3 1 1 1") and Fraction(28, 10) == Fraction(14, 5)


@proves("ex-loop")
def a_loop_adds_two():
    """ab bb bc bc: degrees 1, 5, 2."""
    g = multi(data("ex-loop")["tries"][0])
    assert data("ex-loop")["tries"][0] == "ab bb bc bc" and [g.degree(v) for v in "abc"] == [1, 5, 2]


@proves("ex-regular")
def everybody_the_same():
    """A d-regular graph on n vertices exists exactly when nd is even and d < n."""
    for n in range(1, 13):
        for d in range(n + 1):
            assert graphic([d] * n) == (n * d % 2 == 0 and d < n)
    for n in range(4, 13, 2):
        g = Graph(range(n), sorted({tuple(sorted((i, j % n))) for i in range(n) for j in (i + 1, i + n // 2)}))
        assert set(g.degree_sequence()) == {3}


@proves("ex-inout")
def four_teams():
    """Wins 2, 2, 1 leave 1 in a tournament of four, and in every directed graph both sums are m."""
    g = Graph("abcd", [tuple(e) for e in figs.TOURNAMENT.split()], directed=True)
    assert g.m() == 6 and sorted(len(g.neighbours(v)) for v in "abcd") == [1, 1, 2, 2]
    games = list(itertools.combinations(range(4), 2))
    for r in itertools.product((0, 1), repeat=6):
        wins = [0] * 4
        for (a, b), x in zip(games, r):
            wins[(a, b)[x]] += 1
        assert sum(wins) == 6


@proves("ex-sides")
def students_and_courses():
    """12 times 5 is 60 is 15 times 4, and such a plan exists."""
    c = [n for n in range(1, 100) if 4 * n == 12 * 5]
    assert c == [15]
    takes = {(s, (5 * s + k) % 15) for s in range(12) for k in range(5)}
    assert len(takes) == 60 and all(sum(t[1] == k for t in takes) == 4 for k in range(15))


@proves("ex-board", "cse-2014-1-cs-51")
def boards():
    """Counted cell by cell and by direction; on a grid that closes on itself every cell has 8 neighbours."""
    def edges(r, c):
        cells = list(itertools.product(range(r), range(c)))
        return sum(max(abs(a - x), abs(b - y)) == 1 for (a, b), (x, y) in itertools.combinations(cells, 2))
    for r, c in itertools.product(range(2, 8), repeat=2):
        assert edges(r, c) == r * (c - 1) + c * (r - 1) + 2 * (r - 1) * (c - 1)
        if min(r, c) > 2:
            assert 2 * edges(r, c) == 4 * 3 + 5 * (2 * (r - 2) + 2 * (c - 2)) + 8 * (r - 2) * (c - 2)
    assert edges(4, 4) == 42 and 12 * 11 * 2 + 2 * 11 * 11 == 506
    for r, c in ((5, 6), (12, 12)):
        assert all(len({((a + x) % r, (b + y) % c) for x in (-1, 0, 1) for y in (-1, 0, 1)} - {(a, b)}) == 8 for a in range(r) for b in range(c))


# ── Odd vertices ────────────────────────────────────────────────────────────
@proves("trick-parity-rest", "cse-2016-2-cs-28", "cse-2013-cs-25", "cse-1995-b-72")
def the_rest_is_odd_too():
    """If a group has an odd sum, the others hold an odd number of odd vertices; not all of them need to be odd."""
    for g in small(6):
        for k in range(g.n() + 1):
            for s in itertools.combinations(g.vertices, k):
                rest = [g.degree(v) % 2 for v in g.vertices if v not in s]
                assert sum(g.degree(v) for v in s) % 2 == sum(rest) % 2
    assert graphic([3] * 5 + [1] + [2] * 6) and graphic([3] * 9 + [2] * 13 + [1])
    assert graphic([3] * 8 + [2] * 15)  # an even sum: the others may all be even
    for g in small(5):  # one more edge changes the number of odd vertices by 2 or 0
        odd = lambda e: sum(sum(v in x for x in e) % 2 for v in g.vertices)
        e = [x[1:] for x in g.edges]
        assert all(odd(e[:i + 1]) - odd(e[:i]) in (-2, 0, 2) for i in range(len(e)))
    one = Graph("ab", [("a", "b")], directed=True)
    assert sum(len(one.neighbours(v)) for v in "ab") == 1


@proves("trick-two-odd", "ex-odd-path")
def two_odd_vertices_meet():
    """Exactly two odd vertices always lie in one piece; with four, two of them may be apart."""
    for g in small():
        odd = [v for v in g.vertices if g.degree(v) % 2]
        if len(odd) == 2:
            assert any(set(odd) <= set(c) for c in g.components())
    g = graph("ab cd")
    assert all(g.degree(v) == 1 for v in "abcd") and len(g.components()) == 2
    assert graphic("3 2 2 2 1")
    h = graph(data("ex-odd-path")["tries"][0])
    assert [v for v in h.vertices if h.degree(v) % 2] == ["a", "c"] and len(h.components()) == 2


@proves("ex-odd-star")
def stars():
    """Four odd vertices for 4 arms and for 3."""
    count = lambda k: sum(d % 2 for d in Kmn(1, k).degree_sequence())
    assert count(4) == count(3) == 4


@proves("ex-part")
def edges_that_leave():
    """Three vertices of degree 3: 9, 7, 5 or 3 edges leave."""
    seen = set()
    for g in small():
        for s in itertools.combinations(g.vertices, 3):
            if all(g.degree(v) == 3 for v in s):
                seen.add(sum((u in s) != (v in s) for _, u, v in g.edges))
    assert seen <= {3, 5, 7, 9} and {9 - 2 * g.m() for g in ATLAS[3]} == {3, 5, 7, 9} and {3, 5, 7} <= seen


# ── Equal degrees ───────────────────────────────────────────────────────────
@proves("trick-zero-full", "cse-1991-b-16-b")
def zero_and_full():
    """0 and n − 1 never occur together; without both of them a list may still be impossible; loops break the rule."""
    assert all(not {0, g.n() - 1} <= set(g.degree_sequence()) for g in small(7, 2))
    assert not graphic("3 3 3 1") and not graphic("5 3 2 2 2 0") and sum(seq("5 3 2 2 2 0")) % 2 == 0
    g = multi("aa ab")
    assert [g.degree(v) for v in "ab"] == [3, 1]


@proves("trick-p4", "cse-2009-cs-3")
def the_path_as_a_test():
    """1, 2, 2, 1 breaks all equal, all different and three equal; a vertex of degree 1 is a claim it does not break."""
    d = P(4).degree_sequence()
    assert d == [2, 2, 1, 1] and len(set(d)) not in (1, 4) and max(map(d.count, d)) == 2 and 3 not in d
    assert 1 in d and 1 not in C(5).degree_sequence()


@proves("ex-loops-differ")
def loops_differ():
    """aa ab: degrees 3 and 1."""
    g = multi(data("ex-loops-differ")["tries"][0])
    assert [g.degree(v) for v in "ab"] == [3, 1]


@proves("ex-best-six")
def five_of_six():
    """i + j ≥ 7 gives 1, 2, 3, 3, 4, 5; six different degrees do not exist."""
    g = Graph(range(1, 7), [(i, j) for i, j in itertools.combinations(range(1, 7), 2) if i + j >= 7])
    assert [g.degree(v) for v in g.vertices] == [1, 2, 3, 3, 4, 5]
    assert max(len(set(x.degree_sequence())) for x in ATLAS[6]) == 5


@proves("ex-party")
def the_party():
    """For 2 and 3 couples every graph is tried: the host's partner shook half of the largest answer, and so did the host."""
    for couples in (2, 3):
        n = 2 * couples
        free = [(a, b) for a, b in itertools.combinations(range(n), 2) if a // 2 != b // 2]
        found = 0
        for mask in range(1 << len(free)):
            d = [0] * n
            for i, (a, b) in enumerate(free):
                if mask >> i & 1:
                    d[a] += 1
                    d[b] += 1
            if len(set(d[1:])) == n - 1:  # person 0 is the host, person 1 the partner
                found += 1
                assert d[0] == d[1] == couples - 1
        assert found
    # 4 couples: taking the pair 6 and 0 away leaves the same party with 3.
    assert data("ex-party")["couples"] == 4


# ── Degree sequences ────────────────────────────────────────────────────────
@proves("trick-filters", "cse-2010-cs-28")
def three_filters():
    """A list with a graph passes all three filters; 4 4 4 2 2 passes them and has none."""
    def through(d):
        return d[0] <= len(d) - 1 and sum(d) % 2 == 0 and not (d[0] == len(d) - 1 and d[-1] == 0)
    for n in range(2, 8):
        for d in degree_lists(n, n):
            assert not graphic(list(d)) or through(d)
    assert through(seq("4 4 4 2 2")) and not graphic("4 4 4 2 2") and not through(seq("6 4 3 3 2 2"))
    assert sum(seq("6 6 6 6 3 3 2 2")) == 34 and not graphic("6 6 6 6 3 3 2 2")
    assert [graphic(x) for x in ("5 5 5 2 2 2 1", "4 4 1 1 1 1", "3 1 0 0 0")] == [False] * 3


@proves("trick-full", "cse-2014-1-cs-52")
def full_vertices():
    """With k full vertices the others have degree at least k; 3 3 3 1 1 1 has none and exists."""
    for g in small(7, 2):
        d = g.degree_sequence()
        k = d.count(g.n() - 1)
        assert k == g.n() or d[-1] >= k
    assert not graphic("5 5 4 3 2 1") and graphic("3 3 3 1 1 1") and not graphic("3 3 3 1") and not graphic("3 3 3 1 0 0")


@proves("ex-laid-tree", "ex-laid-stuck", "ex-laid-eight")
def lists_laid_off():
    """3 2 1 1 1 and P are possible, 4 4 4 2 2 and Q are not, with the rounds the lesson shows."""
    assert graphic("3 2 1 1 1") and not graphic("4 4 4 2 2")
    p, q = data("ex-laid-eight")["tries"]
    rounds = lambda s: [r[1] for r in Graph.havel_hakimi(seq(s))[1]]
    assert (p, q) == ("6 5 5 4 3 3 2 2", "6 6 5 5 3 3 1 1") and graphic(p) and not graphic(q)
    assert rounds(p)[1:4] == [seq("4 4 3 2 2 2 1"), seq("3 2 2 1 1 1"), seq("1 1 1 1 0")]
    assert rounds(q)[1:3] == [seq("5 4 4 2 2 1 0"), seq("3 3 1 1 0 0")] and not graphic("2 0 0 0 0")


# ── Lesson 2: the families ──────────────────────────────────────────────────
@proves("trick-quarter", "cse-2014-2-cs-3")
def a_quarter():
    """Bipartite and triangle-free have the same maximum; without K4 more edges fit; fixed sides give less."""
    for n in range(2, 8):
        assert max(g.m() for g in ATLAS[n] if not triangles(g)) == max(g.m() for g in ATLAS[n] if bipartite(g)) == n * n // 4
    assert max(g.m() for g in ATLAS[4] if g.m() < 6) == 5 and 4 * 4 // 4 == 4
    assert 10 * 10 // 4 == 25 and 6 * 6 == 36 and 4 * 8 == 32


@proves("trick-half-sum", "cse-2002-a-25")
def half_the_sum():
    """Regular graphs have nd/2 edges; a wheel is not regular."""
    for g in [C(6), K(7), Q(4), Kmn(3, 3)]:
        assert g.m() == g.n() * g.degree(g.vertices[0]) // 2
    assert (Q(4).n(), Q(4).m(), K(7).m(), W(6).m()) == (16, 32, 21, 10)
    options = lambda n: [n * n, n * (n - 1) // 2, n - 1, (n + 1) * n // 2]
    assert options(3) == [9, 3, 2, 6] and options(2)[1] == options(2)[2] == 1


@proves("ex-complete", "ex-wheel", "ex-cubes", "ex-diagonals")
def family_examples():
    """28 handshakes, 31 vertices in a wheel, from Q4 to Q5, and 35 diagonals."""
    assert [n for n in range(1, 50) if K(n).m() == 28] == [8] and W(31).m() == 60
    assert Q(5).m() == 2 * Q(4).m() + Q(4).n() == 80
    assert [n for n in range(3, 40) if K(n).m() - C(n).m() == 35] == [10]


# ── Counting graphs ─────────────────────────────────────────────────────────
@proves("trick-missing", "cse-2004-cs-79", "ex-least")
def count_the_missing():
    """At least N − k edges: the sum of the ways to leave out up to k; the last term alone is not enough."""
    for n in (3, 4, 5):
        big = comb(n, 2)
        by_edges = [sum(g.m() == m for g in every(n)) for m in range(big + 1)]
        for k in range(big + 1):
            assert sum(by_edges[big - k:]) == sum(comb(big, i) for i in range(k + 1)) and by_edges[big - k] == comb(big, k)
        assert big - (n * n - 3 * n) // 2 == n
    assert 1 + 10 + 45 == 56 == sum(g.m() >= 8 for g in every(5)) and sum(g.m() >= 2 for g in every(3)) == 4


@proves("trick-small-n", "cse-2001-a-40")
def small_values():
    """2 graphs on 2 vertices, 8 on 3, and the options at these values."""
    assert [sum(1 for _ in every(n)) for n in (2, 3)] == [2, 8]
    assert 2 ** (2 - 1) == 2 ** 1 == 2 and 2 ** (3 - 1) != 8 and 2 ** 2 == 4
    assert [3, 2 ** 3, 6, 2 ** 3] == [3, 8, 6, 8]


@proves("ex-exactly", "ex-rounds", "ex-triangle", "cse-2013-cs-24", "ex-arrow-count")
def counted_graphs():
    """One edge on three vertices, 4-cycles in K6, expected triangles over all graphs, and graphs with arrows."""
    assert sum(g.m() == 1 for g in every(3)) == 3 and cycles(K(6), 4) == 45 and cycles(K(6), 3) == comb(6, 3)
    for n in (3, 4, 5):
        assert Fraction(sum(triangles(g) for g in every(n)), 2 ** comb(n, 2)) == Fraction(comb(n, 3), 8)
    assert Fraction(comb(6, 3), 8) == Fraction(5, 2) and comb(8, 3) // 8 == 7
    arrows = list(itertools.permutations(range(3), 2))
    all_of = [set(s) for k in range(7) for s in itertools.combinations(arrows, k)]
    assert len(all_of) == 64 and sum(all(((a, b) in s) != ((b, a) in s) for a, b in itertools.combinations(range(3), 2)) for s in all_of) == 8


# ── Subsets ─────────────────────────────────────────────────────────────────
@proves("trick-self", "cse-2006-cs-71", "cse-2006-cs-72", "ex-sizes", "ex-disjoint")
def sets_that_share():
    """The set itself is counted exactly when its size is the shared number; the degrees by size; who has no neighbour."""
    for n in range(1, 8):
        for k in range(n + 1):
            for r in range(k + 1):
                assert partners(n, range(1, k + 1), share(r)) == comb(k, r) * 2 ** (n - k) - (k == r)
    assert partners(6, {1, 2}, share(2)) == 15
    assert [comb(k, 2) * 2 ** (8 - k) for k in (3, 4, 5)] == [96, 96, 80] and max(comb(k, 2) * 2 ** (8 - k) - (k == 2) for k in range(9)) == 96
    for n in range(3, 8):
        lonely = [x for x in subsets(n) if not partners(n, x, share(2))]
        assert len(lonely) == n + 1 and all(len(x) < 2 for x in lonely)
        assert partners(n, (), share(0)) == 2 ** n - 1 and partners(n, {1}, share(0)) == 2 ** (n - 1)
    assert len([x for x in subsets(2) if not partners(2, x, share(2))]) == 4


@proves("trick-flips", "cse-2000-b-6-a", "ex-one-bit")
def flipped_switches():
    """Differ in exactly k: every degree is C(n, k), and k = 1 is the cube. With the intersection the degree changes."""
    for n in range(1, 7):
        for k in range(1, n + 1):
            assert {partners(n, x, differ(k)) for x in subsets(n)} == {comb(n, k)}
    assert 32 * comb(5, 2) // 2 == 160 and partners(4, {1, 2}, differ(1)) == 4
    s = subsets(4)
    assert same(Graph(range(8), [(i, j) for i, j in itertools.combinations(range(8), 2) if len(subsets(3)[i] ^ subsets(3)[j]) == 1]), Q(3)) and len(s) == 16
    assert len({partners(4, x, share(1)) for x in s}) > 1


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("trick-ones", "ex-directed", "ex-incidence")
def ones():
    """2m ones without directions, m with them; two in every column of the incidence matrix."""
    for g in small(6):
        assert total(g.adjacency_matrix()) == 2 * g.m()
        if g.m():
            b = g.incidence_matrix()
            assert all(sum(c) == 2 for c in zip(*b)) and [sum(r) for r in b] == [g.degree(v) for v in g.vertices]
    g = Graph("abcd", [tuple(e) for e in data("ex-directed")["tries"][0].split()], directed=True)
    a = g.adjacency_matrix()
    assert data("ex-directed")["tries"][0] == "ab bc ca ad" and total(a) == 4 and sum(a[0]) == 2 and sum(r[0] for r in a) == 1
    assert graphic([3] * 6) and 2 * 9 == 18


@proves("trick-three-graphs", "ex-walks-zero", "cse-2022-cs-42")
def three_small_graphs():
    """The path breaks 'no zero in A² + I', two edges break 'no empty row, so connected', a triangle with lonely vertices breaks 'few edges, so no cycle'."""
    a = P(3).adjacency_matrix()
    assert power(a, 2)[0][1] == 0 and P(3).is_connected()
    two = graph("ab cd")
    assert all(map(any, two.adjacency_matrix())) and not two.is_connected()
    t = Graph("abcde", [("a", "b"), ("b", "c"), ("a", "c")])
    assert total(t.adjacency_matrix()) == 6 <= 2 * (t.n() - 1) and triangles(t) == 1


@proves("ex-relabel")
def matrices_of_a_path():
    """24 orders give 12 matrices."""
    p = P(4)
    assert len({str(Graph(o, [e[1:] for e in p.edges]).adjacency_matrix()) for o in itertools.permutations(p.vertices)}) == 12


@proves("trick-six", "cse-2022-cs-27", "ex-trace-k4")
def six_walks():
    """Trace of A³ is 6 for a triangle, 3 for a triangle of arrows; K4 has 24, the bowtie 12; A⁴ counts more than 4-cycles."""
    cube = lambda g: trace(power(g.adjacency_matrix(), 3))
    assert all(cube(g) == 6 * triangles(g) for g in small(6))
    assert cube(Graph("abc", [("a", "b"), ("b", "c"), ("c", "a")], directed=True)) == 3
    assert cube(K(4)) == 24 and cube(graph(figs.BOWTIE)) == 12
    assert trace(power(P(2).adjacency_matrix(), 4)) > 0 and not cycles(P(4), 4)


@proves("trick-square-sums")
def two_sums():
    """Trace of A² is 2m, its full sum the sum of squares; for A³ the degrees do not decide."""
    for g in small(6):
        a2 = power(g.adjacency_matrix(), 2)
        assert trace(a2) == 2 * g.m() and total(a2) == sum(d * d for d in g.degree_sequence())
    g, h = graph(figs.MIDDLE_BRANCH), graph(figs.END_BRANCH)
    assert g.degree_sequence() == h.degree_sequence() and total(power(g.adjacency_matrix(), 3)) != total(power(h.adjacency_matrix(), 3))
    assert graphic("3 2 2 1") and 9 + 4 + 4 + 1 == 18


@proves("ex-walks-path", "ex-common", "ex-k4-walks")
def walks_by_hand():
    """Three steps on a path, common neighbours in K2,3, three steps in K4."""
    p = graph("ab bc cd")
    of = lambda y: ["".join(w) for w in walks(p, 3, "a", y)]
    assert sorted(of("b")) == ["abab", "abcb"] and of("c") == [] and of("d") == ["abcd"]
    g = graph(data("ex-common")["tries"][0])
    a2 = power(g.adjacency_matrix(), 2)
    assert (a2[0][1], a2[2][3], a2[0][2]) == (3, 2, 0)
    a = K(4).adjacency_matrix()
    assert power(a, 3)[0][1] == 7 and power(a, 2)[0][:2] == [3, 2]


# ── Lesson 4 ────────────────────────────────────────────────────────────────
@proves("trick-rare", "cse-2012-cs-26")
def rarest_first():
    """In every isomorphism a vertex of a unique degree goes to the vertex of that degree; for 4 2 2 1 1 the graph is fixed."""
    for g in ATLAS[5]:
        once = [v for v in g.vertices if g.degree_sequence().count(g.degree(v)) == 1]
        for p in itertools.permutations(g.vertices):
            m = dict(zip(g.vertices, p))
            if all(g.has_edge(m[u], m[v]) for _, u, v in g.edges):
                assert all(m[v] == v for v in once)
    [g] = [g for g in ATLAS[5] if g.degree_sequence() == [4, 2, 2, 1, 1]]
    centre = next(v for v in g.vertices if g.degree(v) == 4)
    assert all(g.has_edge(centre, v) for v in g.vertices if g.degree(v) == 2)
    q = pyq_cse_2012_cs_26()
    assert triangles(q["A"]) and 4 not in q["C"].degree_sequence() and cycles(q["D"], 4) == 1 and not cycles(q["D"], 5) and cycles(q["B"], 5) == 1


@proves("trick-dense")
def compare_what_is_missing():
    """Isomorphic exactly when the complements are; one graph has all degrees 4 on 6 vertices."""
    for n in (3, 4, 5):
        for g, h in itertools.combinations_with_replacement(ATLAS[n], 2):
            assert same(g, h) == same(g.complement(), h.complement())
    [g] = [g for g in ATLAS[6] if set(g.degree_sequence()) == {4}]
    assert g.complement().degree_sequence() == [1] * 6


@proves("ex-by-counts", "ex-prism", "ex-k33-hexagon", "ex-two-regular")
def same_or_not():
    """Square and triangle with a tail, the prism, the hexagon with its diagonals, every degree 2 on seven vertices."""
    g, h = graph(figs.TAILED_SQUARE), graph(figs.LONG_TRIANGLE)
    assert g.degree_sequence() == h.degree_sequence() == [3, 2, 2, 2, 1] and (triangles(g), triangles(h)) == (0, 1)
    p, k = graph(figs.PRISM), graph(figs.K33)
    assert p.degree_sequence() == k.degree_sequence() == [3] * 6 and (triangles(p), triangles(k)) == (2, 0) and same(k, Kmn(3, 3))
    x = graph(data("ex-k33-hexagon")["g"][0])
    assert same(x, k) and all((u in "ace") != (v in "ace") for _, u, v in x.edges)
    assert sum(set(g.degree_sequence()) == {2} for g in ATLAS[7]) == 2


@proves("trick-one-connected", "ex-comp-split")
def one_is_connected():
    """G or its complement is connected; both can be; between two pieces at most 2 steps in the complement."""
    for g in small():
        c = g.complement()
        assert g.is_connected() or c.is_connected()
        if not g.is_connected():
            assert all(c.has_edge(u, v) or set(c.neighbours(u)) & set(c.neighbours(v)) for u, v in itertools.combinations(c.vertices, 2))
    assert C(5).is_connected() and C(5).complement().is_connected()


@proves("trick-mod-four", "cse-2015-2-cs-28", "cse-2014-2-cs-51")
def modulo_four():
    """n(n − 1)/2 is even exactly for the remainders 0 and 1; half of the pairs is not enough for one graph; n = 2d + 1 for regular ones."""
    assert all((comb(n, 2) % 2 == 0) == (n % 4 in (0, 1)) for n in range(1, 200))
    star = Kmn(1, 3)
    assert star.m() == 3 and not same(star, star.complement()) and sorted(map(len, star.complement().components())) == [1, 3]
    assert same(P(4), P(4).complement()) and same(C(5), C(5).complement())
    assert all(g.n() == 2 * g.degree(g.vertices[0]) + 1 for g in small() if len(set(g.degree_sequence())) == 1 and same(g, g.complement()))


@proves("ex-comp-star", "ex-comp-bull")
def two_complements():
    """The star with 4 arms and the triangle with two horns."""
    c = Kmn(1, 4).complement()
    assert sorted(map(len, c.components())) == [1, 4] and c.m() == 6
    g = graph("ab bc ca ad be")
    h = g.complement()
    assert [g.degree(v) for v in "abcde"] == [3, 3, 2, 1, 1] and [h.degree(v) for v in "abcde"] == [1, 1, 2, 3, 3]
    assert {"".join(sorted(e[1:])) for e in h.edges} == {"ae", "bd", "cd", "ce", "de"} and same(g, h)


@proves("trick-mirror", "ex-shapes-three", "ex-shapes-four", "ex-connected-four", "cse-1994-a-6")
def shapes_by_edges():
    """The list for 3 and 4 vertices reads the same backwards; the connected ones do not."""
    row = lambda n, ok=lambda g: True: [sum(g.m() == m and ok(g) for g in ATLAS[n]) for m in range(comb(n, 2) + 1)]
    assert row(3) == [1, 1, 1, 1] and row(4) == [1, 1, 2, 3, 2, 1, 1] and all(row(n) == row(n)[::-1] for n in range(1, 8))
    assert row(4, Graph.is_connected) == [0, 0, 0, 2, 2, 1, 1]
    assert 1 + 2 + 4 == 7 and 1 + 2 + 8 == 11


@proves("trick-names")
def names_on_a_shape():
    """n! over the symmetries counts the named versions; dividing all graphs by n! does not count shapes."""
    for n in (2, 3, 4):
        named = list(every(n))
        for s in ATLAS[n]:
            fact = 1
            for i in range(2, n + 1):
                fact *= i
            assert sum(same(g, s) for g in named) == fact // s.automorphism_count()
    assert 64 % 24 and P(4).automorphism_count() == 2


@proves("trick-star", "ex-line-star", "ex-line-k4", "ex-line-path", "cse-2013-cs-26")
def line_graphs():
    """A star gives a complete graph, K4 gives 12 edges with three pairs missing, a path gets shorter, cycles stay."""
    for k in range(1, 7):
        assert same(Kmn(1, k).line_graph(), K(k)) and Kmn(1, k).is_tree()
    assert K(5).is_planar()[0] is False and not K(3).is_tree() and not bipartite(Kmn(1, 3).line_graph())
    l = K(4).line_graph()
    assert l.m() == 12 and set(l.degree_sequence()) == {4} and l.complement().degree_sequence() == [1] * 6
    assert same(P(5).line_graph(), P(4)) and all(same(C(n).line_graph(), C(n)) for n in range(3, 9))


finish("11-graphs")
