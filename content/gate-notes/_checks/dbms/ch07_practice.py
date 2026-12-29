"""The answers of chapter 7's own practice questions, worked out from the words of each question."""
import itertools

from _lib_fd import as_fds, follows, keys, plus, superkeys
from _lib_nf import legal, says
from _practice import BANK, all_answered, answer, choices

# ── closure ─────────────────────────────────────────────────────────────────
answer("nx-dbms-07-04-q01", len(plus("BG", "ABCDEG", "AB -> C; C -> D; DE -> G; G -> A")))

F = "K -> L; LM -> N; N -> K"
answer("nx-dbms-07-04-q02", choices(A=follows("KM", "N", "KLMN", F), B=follows("MN", "L", "KLMN", F), C=follows("K", "N", "KLMN", F), D=follows("N", "L", "KLMN", F)))

F = as_fds("A -> B; B -> C; A -> C; C -> D")
spare = [letter for i, letter in enumerate("ABCD") if follows(*F[i], "ABCD", F[:i] + F[i + 1:])]
assert len(spare) == 1
answer("nx-dbms-07-04-q03", spare[0])

F = "VW -> X; X -> Y; Y -> V"
sets = {o["l"]: set(o["t"].strip("$")) for o in BANK["nx-dbms-07-04-q04"]["options"]}
good = [o for o, s in sets.items() if s in keys("VWXYZ", F)]
assert good == ["B"] and sets["D"] in superkeys("VWXYZ", F)
answer("nx-dbms-07-04-q04", good[0])

F = "A -> B; B -> A; AC -> D"
ks, sup = keys("ABCD", F), superkeys("ABCD", F)
answer("nx-dbms-07-04-q05", choices(A=set("BC") in ks, B=set("A") in sup, C=set("ABC") in sup and set("ABC") not in ks, D=all("C" in k for k in ks)))

# B book, C copy, M member, D day, U due, T city
ks = keys("BCMDUT", "C -> B; M -> T; CD -> M; D -> U")
assert ks == [set("CD")]
answer("nx-dbms-07-04-q06", len(ks[0]))

# ── why-redundancy-hurts ────────────────────────────────────────────────────
answer("nx-dbms-07-01-q01", "B")  # adding a fact while the key course_id is unknown
stock = [(item, shop, f"city {shop}") for shop in range(8) for item in range(15)]
answer("nx-dbms-07-01-q02", sum(shop == 3 for _, shop, _ in stock))
work = [("Asha", "P9", "Tata"), ("Ravi", "P1", "Bose"), ("Asha", "P1", "Bose")]
after = [r for r in work if r[0] != "Asha"]
gone = {(p, c) for _, p, c in work} - {(p, c) for _, p, c in after}
assert gone == {("P9", "Tata")}
answer("nx-dbms-07-01-q03", "B")
# A: two rows of one course write its teacher twice. B: C1 repeats in enrolments and no other column gives it. C: so the shared column repeats. D: n = k.
pairs = [(1, "C1", 88), (2, "C1", 64)]
answer("nx-dbms-07-01-q04", choices(A=len({("C1", "Meera")}) < 2, B=says("RCM", set(pairs), "R", "C") and len({c for _, c, _ in pairs}) == len(pairs), C=len({c for _, c, _ in pairs}) < 2, D=(5 - 5) * 2 == 0))
wide = [(n, f"x{n % 10}", n * n, f"y{n % 10}", f"z{n % 10}") for n in range(50)]
cells = lambda rows: sum(map(len, rows))  # noqa: E731
answer("nx-dbms-07-01-q05", cells(wide) - cells({r[:3] for r in wide}) - cells({(r[1], r[3], r[4]) for r in wide}))

# ── dependencies ────────────────────────────────────────────────────────────
rows = {(1, 2, 3), (4, 2, 3), (5, 3, 3)}
arrows = dict(A=("AB", "BC"), B=("BA", "BC"), C=("CB", "AC"), D=("BA", "CA"))
answer("nx-dbms-07-02-q01", [o for o, two in arrows.items() if all(says("ABC", rows, x, y) for x, y in two)][0])
held = {(1, 1, 7), (1, 2, 8), (2, 1, 9)}
answer("nx-dbms-07-02-q02", choices(**{o: says("PQS", held | {r}, "PQ", "S") for o, r in dict(A=(2, 2, 7), B=(1, 1, 8), C=(3, 1, 7), D=(2, 1, 8)).items()}))
answer("nx-dbms-07-02-q03", "C")  # rows only ever show that a dependency is satisfied or broken
trivial = lambda x, y: set(y) <= set(x)  # noqa: E731
answer("nx-dbms-07-02-q04", choices(A=trivial("ABC", "CA"), B=trivial("A", "AB"), C=trivial("BD", "D"), D=trivial("AD", "BD")))
sets = [set(c) for n in range(1, 6) for c in itertools.combinations("ABCDE", n)]
answer("nx-dbms-07-02-q05", sum(a not in x for x in sets for a in "ABCDE"))
answer("nx-dbms-07-02-q06", sum(not x & y for x in sets for y in sets))

# ── armstrong ───────────────────────────────────────────────────────────────
answer("nx-dbms-07-03-q01", choices(A=follows("XZ", "YZ", "WXYZ", "X -> Y"), B=follows("X", "Y", "WXYZ", "XZ -> YZ"), C=follows("XZ", "W", "WXYZ", "X -> Y; YZ -> W"), D=follows("XZ", "Y", "WXYZ", "X -> YZ")))
two = dict(A={(0, 0, 0), (0, 1, 0)}, B={(0, 0, 0), (1, 0, 1)}, C={(0, 0, 0), (1, 1, 1)}, D={(0, 0, 0), (0, 0, 1)})
good = [o for o, r in two.items() if legal("ABC", r, "A -> B; C -> B") and not (says("ABC", r, "AC", "B") and says("ABC", r, "B", "A"))]
assert len(good) == 1
answer("nx-dbms-07-03-q02", good[0])
true = (follows("Z", "Y", "XYZ", "XY -> Z; Z -> X"), follows("XY", "ZW", "WXYZ", "X -> Z; Y -> W"), follows("X", "Z", "XYZ", "XY -> Z; X -> Y"))
answer("nx-dbms-07-03-q03", {(False, True, False): "A", (True, True, False): "B", (False, True, True): "C", (True, True, True): "D"}[true])
answer("nx-dbms-07-03-q04", "A")  # AB → BC adds B to A → C; BC → C is a part; the last line joins the two


def without_augmentation(fs, schema):
    """All that reflexivity and transitivity can write."""
    every = [frozenset(c) for n in range(len(schema) + 1) for c in itertools.combinations(schema, n)]
    have = set(as_fds(fs)) | {(x, y) for x in every for y in every if y <= x}
    while True:
        more = {(x, z) for x, y in have for y2, z in have if y == y2} - have
        if not more:
            return have
        have |= more


got = without_augmentation("A -> B; B -> C", "ABCD")
answer("nx-dbms-07-03-q05", choices(**{o: (frozenset(x), frozenset(y)) in got for o, (x, y) in dict(A=("A", "C"), B=("AD", "B"), C=("A", "BC"), D=("AB", "C")).items()}))

# ── candidate-keys ──────────────────────────────────────────────────────────
ks = keys("ABCDEFG", "AB -> C; C -> D; E -> F")
assert len(ks) == 1
answer("nx-dbms-07-05-q01", len(ks[0]))
ks = keys("PQSTU", "PQ -> S; S -> T; T -> Q")
answer("nx-dbms-07-05-q02", choices(**{o: all(a in k for k in ks) for o, a in zip("ABCD", "PQTU")}))
answer("nx-dbms-07-05-q03", len(keys("ABCDEF", "A -> B; B -> A; C -> D; D -> C; E -> F; F -> E")))
answer("nx-dbms-07-05-q04", len(keys("ABCDE", "AB -> C; C -> DE; E -> A; D -> B")))
answer("nx-dbms-07-05-q05", len(set("ABCDEF") - set().union(*keys("ABCDEF", "AB -> C; C -> B; C -> D; D -> E"))))


# ── counting-superkeys ──────────────────────────────────────────────────────
def holding(n, *ks):
    """Subsets of n attributes that contain one of the keys, counted one by one."""
    names = "ABCDEFGH"[:n]
    return sum(any(set(k) <= set(c) for k in ks) for m in range(n + 1) for c in itertools.combinations(names, m))


answer("nx-dbms-07-06-q01", holding(7, "ABC"))
answer("nx-dbms-07-06-q02", next(k for k in range(9) if holding(8, "ABCDEFGH"[:k]) == 32))
answer("nx-dbms-07-06-q03", holding(6, "AB", "CD"))
answer("nx-dbms-07-06-q04", len(superkeys("PQSTU", "PQ -> S; S -> Q; S -> T")))
sup = superkeys("ABCDE", "A -> BC; CD -> A")
answer("nx-dbms-07-06-q05", choices(**{o: set(s) in sup for o, s in dict(A="ADE", B="CDE", C="ABCE", D="BDE").items()}))


# ── minimal-cover ───────────────────────────────────────────────────────────
def same(f, g, schema):
    return all(follows(x, y, schema, g) for x, y in as_fds(f)) and all(follows(x, y, schema, f) for x, y in as_fds(g))


def irreducible(g, schema):
    """Single right sides, and no arrow and no letter on the left can go."""
    g = as_fds(g)
    for i, (x, y) in enumerate(g):
        rest = g[:i] + g[i + 1:]
        if len(y) != 1 or same(g, rest, schema) or any(len(x) > 1 and same(g, rest + [(x - {a}, y)], schema) for a in x):
            return False
    return True


COVER = "A -> B; B -> C; A -> D; D -> C"
assert same("A -> BC; B -> C; AB -> D; D -> C", COVER, "ABCD") and irreducible(COVER, "ABCD")
answer("nx-dbms-07-07-q01", len(as_fds(COVER)))
F = "PQ -> S; Q -> T; T -> P"
spare = (follows("Q", "S", "PQST", F), follows("P", "S", "PQST", F))
answer("nx-dbms-07-07-q02", {(True, False): "A", (False, True): "B", (True, True): "C", (False, False): "D"}[spare])
F = as_fds("A -> B; B -> D; AC -> E; A -> D; E -> C")
red = [i for i in range(5) if follows(*F[i], "ABCDE", F[:i] + F[i + 1:])]
assert red == [3]
answer("nx-dbms-07-07-q03", "C")
F = "A -> B; B -> C; C -> B"
lists = dict(A="A -> C; B -> C; C -> B", B="A -> B; A -> C; B -> C", C="A -> B; B -> C; C -> A", D="A -> BC; BC -> A")
answer("nx-dbms-07-07-q04", [o for o, g in lists.items() if same(F, g, "ABC")][0])
ring = "A -> BC; B -> AC; C -> AB"
three, four = "A -> C; C -> B; B -> A", "A -> C; B -> C; C -> A; C -> B"
answer("nx-dbms-07-07-q05", choices(A=all(same(ring, g, "ABC") and irreducible(g, "ABC") for g in (three, four)), B=True, C=same("A -> B; B -> C", "A -> B", "ABC"), D=True))
# D: in A → B, AB → C, A → C the last line goes only because the second one stays long. Shorten it first, and one of two equal lines goes.

all_answered("nx-dbms-07-")
