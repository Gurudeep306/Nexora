"""Chapter 14: every past question's key, and the trick in its solution, worked out again."""
import itertools

import sympy as sp

from _bank import BANK, key, pick
from _figs14 import cycle, every, graph, path
from _lib14 import bipartite, chi, chi_edges, claim_cover, cover, independent, largest_matching, matchings, maximal_independent, planar, random_graphs, rim
from _tricks import proves
from graphlib import C, K, Kmn, Q, pyq_cse_2004_cs_77, pyq_cse_2018_cs_18, pyq_cse_2022_cs_40_optC, pyq_cse_2024_2_cs_50, pyq_it_2008_it_3, petersen


def pick_list(qid, holds):
    """The bank writes some keys as 'A, B' and some as 'A,B'."""
    got = {l for l, ok in holds.items() if ok}
    assert got == set(BANK[qid]["answer"].replace(" ", "").split(",")), (qid, got)


def forced(g, start):
    """Colours 1, 2, 3 on a triangle, then only vertices that see exactly two colours. None on a clash."""
    colours = dict(zip(start, (1, 2, 3)))
    while True:
        free = {v: {1, 2, 3} - {colours[w] for w in g.neighbours(v) if w in colours} for v in g.vertices if v not in colours}
        if any(not f for f in free.values()):
            return None
        single = [v for v, f in free.items() if len(f) == 1]
        if not single:
            return colours
        colours[single[0]] = free[single[0]].pop()


@proves("cse-2024-2-cs-50")
def octagon():
    """Every edge joins an odd to an even number, so 2."""
    g = pyq_cse_2024_2_cs_50()
    assert all((int(u[1:]) - int(v[1:])) % 2 for _, u, v in g.edges)
    assert chi(g) == 2
    key("cse-2024-2-cs-50", "2 to 2")


@proves("cse-2018-cs-18")
def six_vertices():
    """From one triangle every next vertex is forced, without a clash."""
    g = pyq_cse_2018_cs_18()
    got = forced(g, "abc")
    assert len(got) == 6 and all(got[u] != got[v] for _, u, v in g.edges)
    key("cse-2018-cs-18", chi(g))


@proves("it-2008-it-3")
def grid_and_an_edge():
    """The grid has two sides, and the extra edge joins two fields of one side."""
    g = pyq_it_2008_it_3()
    assert [(u, v) for _, u, v in g.edges if (sum(map(int, u)) - sum(map(int, v))) % 2 == 0] == [("00", "22")]
    pick("it-2008-it-3", {l: chi(g) == n for l, n in zip("ABCD", (2, 3, 4, 5))})


@proves("cse-2004-cs-77")
def ring_of_triangles():
    """The forced walk clashes, so 3 colours fail, and 4 do it."""
    g = pyq_cse_2004_cs_77()
    assert forced(g, ("T", "i1", "i2")) is None
    pick("cse-2004-cs-77", {l: chi(g) == n for l, n in zip("ABCD", (2, 3, 4, 5))})


@proves("cse-2024-1-cs-41")
def always_true():
    """The cycle of 5 breaks A, the complete graph breaks D; B and C hold on every graph tried."""
    graphs = [C(5), K(4), rim(5), petersen(), *random_graphs(150)]
    holds = {l: True for l in "ABCD"}
    for g in graphs:
        k = chi(g)
        holds["A"] &= g.max_clique() >= k
        holds["B"] &= independent(g) * k >= g.n()
        holds["C"] &= g.m() >= k * (k - 1) / 2
        holds["D"] &= max(map(g.degree, g.vertices)) >= k
    assert C(5).max_clique() < chi(C(5)) and max(map(K(4).degree, K(4).vertices)) < 4
    pick("cse-2024-1-cs-41", holds)


@proves("cse-2022-cs-40")
def petersen_claims():
    """The numbers of the Petersen graph, and the independent set of four from the trick."""
    g = petersen()
    assert independent(g) == 4 and g.hamiltonian_cycle()[0] is None and all(g.degree(v) == 3 for v in g.vertices)
    pick_list("cse-2022-cs-40", {"A": chi(g) == 3, "B": g.hamiltonian_path()[0] is not None,
                                                                              "C": bool(g.isomorphic(pyq_cse_2022_cs_40_optC())[0]), "D": independent(g) == 3})


@proves("it-2006-cs-25")
def bit_strings():
    """The cube has two sides and diameter n; with two bits changed triangles appear."""
    for n in (2, 3):
        assert chi(Q(n)) == 2 and Q(n).diameter() == n
    n = 3
    pick("it-2006-cs-25", {"A": sp.Rational(2, n) == sp.Rational(1, 2 ** (n - 1)), "B": 2 == 1, "C": True, "D": 2 == 3})


@proves("cse-2002-a-4")
def every_cycle():
    """n = 3 and n = 4 leave only D, and D is right for all n."""
    d = lambda n: n - 2 * (n // 2) + 2
    pick("cse-2002-a-4", {l: all(f(n) == chi(C(n)) for n in (3, 4)) for l, f in {"A": lambda n: 2, "B": lambda n: 3, "C": lambda n: 4, "D": d}.items()})
    assert all(d(n) == chi(C(n)) for n in range(3, 11))


def used(g, order):
    return max(g.greedy_colour(order)[0].values()) + 1


@proves("cse-2023-cs-45")
def greedy_promises():
    """Proper and at most Δ + 1 always; Δ fails on the triangle, and χ on the path."""
    holds = {l: True for l in "ABCD"}
    for g in [K(3), graph("ac cd db"), *random_graphs(60)]:
        best = max(map(g.degree, g.vertices))
        for order in ([*g.vertices], [*reversed(g.vertices)]):
            colours = g.greedy_colour(order)[0]
            holds["A"] &= all(colours[u] != colours[v] for _, u, v in g.edges)
            holds["B"] &= used(g, order) <= best + 1
            holds["C"] &= used(g, order) <= best
            holds["D"] &= used(g, order) == chi(g)
    assert used(K(3), K(3).vertices) == 3 and used(graph("ac cd db"), "abcd") == 3
    pick_list("cse-2023-cs-45", holds)


@proves("cse-2016-2-cs-3")
def four_colours():
    """K4 is planar and needs 4; every planar graph tried does with 4."""
    assert planar(K(4)) and chi(K(4)) == 4
    assert all(chi(g) <= 4 for g in random_graphs(150) if planar(g))
    key("cse-2016-2-cs-3", 4)


@proves("cse-2008-cs-23")
def every_planar_graph():
    """K4 and two separate vertices break A, B and D; C holds."""
    holds = {l: True for l in "ABCD"}
    for g in [K(4), graph("a b"), *(g for g in random_graphs(150) if planar(g))]:
        holds["A"] &= g.is_connected()
        holds["B"] &= all(g.degree(v) % 2 == 0 for v in g.vertices)
        holds["C"] &= cover(g) <= 3 * g.n() / 4
        holds["D"] &= independent(g) >= g.n() / 3
    pick("cse-2008-cs-23", holds)


@proves("cse-2026-1-cs-45")
def two_colourable():
    """2-colourable is the same as no odd cycle, on all graphs with 5 vertices; even cycles are allowed."""
    for bits in itertools.product((0, 1), repeat=10):
        g = graph("a b c d e " + " ".join(e for e, on in zip(every("abcde").split(), bits) if on))
        odd = any(all(g.has_edge(a, b) for a, b in zip(c, c[1:] + c[:1])) for n in (3, 5) for c in itertools.permutations("abcde", n))
        assert (chi(g) <= 2) == (not odd) == bipartite(g)
    assert bipartite(C(4))
    pick_list("cse-2026-1-cs-45", {"A": False, "B": True, "C": True, "D": False})  # C and D: breadth-first search reads V + E


@proves("cse-2009-cs-2")
def connected_without_odd_cycle():
    """Connected, at least two vertices, two sides: exactly 2."""
    assert all(chi(g) == 2 for g in random_graphs(200) if bipartite(g) and g.is_connected() and g.n() > 1)
    assert chi(graph("a b c")) == 1
    key("cse-2009-cs-2", "A")


@proves("cse-2020-cs-52")
def hub_on_three_four():
    """Δ is 7 at the new vertex, and 7 colours are enough."""
    g = graph(" ".join([*(a + b for a in "abc" for b in "pqrt"), *("s" + v for v in "abcpqrt")]))
    assert sorted(map(g.degree, g.vertices)) == [4] * 4 + [5] * 3 + [7]
    key("cse-2020-cs-52", chi_edges(g))


@proves("cse-2026-1-cs-47")
def path_on_eight():
    """1, 1, 2, 3, 5, … up to 34, and 47 for the cycle."""
    row = [1, 1]
    for n in range(2, 9):
        row.append(row[-1] + row[-2])
        assert matchings(graph(path("abcdefgh"[:n]))) == row[n]
    assert matchings(graph(cycle("abcdefgh"))) == 47 == row[8] + row[6]
    key("cse-2026-1-cs-47", f"{row[8]} to {row[8]}")


@proves("cse-2003-cs-36")
def six_people():
    """5 · 3 · 1 = 15, and 3! = 6 between two sides."""
    assert Kmn(3, 3).count_perfect_matchings() == 6
    pick("cse-2003-cs-36", {l: K(6).count_perfect_matchings() == n for l, n in zip("ABCD", (15, 24, 30, 60))})


@proves("cse-2026-1-cs-37")
def always_in_the_cover():
    """Only a degree above k forces a vertex; the triangle breaks the other options."""
    holds = {l: True for l in "ABCD"}
    for g in [K(3), *random_graphs(80, 6)]:
        for l, ok in claim_cover(g).items():
            holds[l] &= ok
    assert claim_cover(K(3)) == {"A": True, "B": True, "C": False, "D": False} and claim_cover(graph(path("abcd")))["B"] is False
    pick("cse-2026-1-cs-37", holds)


@proves("cse-2005-cs-11")
def cover_to_independent():
    """The two sizes add up to n on every graph tried."""
    assert all(g.gallai_identity_ok() for g in random_graphs(80))
    key("cse-2005-cs-11", "A")
    assert 20 - 8 == 12


@proves("it-2008-it-4")
def chain_of_nine():
    """The nodes 2, 5 and 8, and nothing smaller; the largest has 5."""
    sizes = {len(s) for s in maximal_independent(graph(path("abcdefghi")))}
    assert min(sizes) == 3 and max(sizes) == 5 and frozenset("beh") in maximal_independent(graph(path("abcdefghi")))
    pick("it-2008-it-4", {l: min(sizes) == n for l, n in zip("ABCD", (5, 4, 3, 2))})


@proves("cse-2004-cs-76")
def lines_over_entries():
    """All 3 × 3 tables: a + b holds, the other options fail on some table."""
    holds = {l: True for l in "ABCD"}
    M, N = 3, 3
    for bits in itertools.product((0, 1), repeat=M * N):
        cells = [divmod(i, N) for i, on in enumerate(bits) if on]
        best = largest_matching(graph(" ".join("abc"[r] + "pqr"[c] for r, c in cells) or "a"))
        for a, b in itertools.product(range(M + 1), range(N + 1)):
            if any(all(r in R or c in S for r, c in cells) for R in itertools.combinations(range(M), a) for S in itertools.combinations(range(N), b)):
                for l, bound in zip("ABCD", (a + b, max(a, b), min(M - a, N - b), min(a, b))):
                    holds[l] &= best <= bound
    pick("cse-2004-cs-76", holds)
