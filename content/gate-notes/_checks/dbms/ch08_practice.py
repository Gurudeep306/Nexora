"""The answers of chapter 8's own practice questions, worked out from the words of each question."""
import itertools
from fractions import Fraction

from _lib_fd import as_fds, follows, keys, plus, superkeys, word
from _lib_nf import back, legal, level, level_of_part, lossless, lost, mvd, prime, says, tables
from _practice import all_answered, answer, choices

NAMES = {1: "A", 2: "B", 3: "C", 4: "D"}  # 1NF, 2NF, 3NF, BCNF as the options of a question list them
ks = lambda s, f: sorted(map(word, keys(s, f)))  # noqa: E731


def fails(schema, fs):
    """The given dependencies that pass neither gate of 3NF."""
    p, sup = prime(schema, fs), superkeys(schema, fs)
    return [(x, y) for x, y in as_fds(fs) if set(x) not in sup and not y - x <= p]


# ── first-second-form ───────────────────────────────────────────────────────
answer("nx-dbms-08-01-q01", ["A", "C"])  # a list and a group of fields inside a cell; keys and equal values do not matter
hobbies = [3, 1, 2, 2, 4]
flat = [(roll, f"n{roll}", h) for roll, n in enumerate(hobbies) for h in range(n)]
answer("nx-dbms-08-01-q02", len(flat) - len({r[0] for r in flat}))
S, F = "ABCDEF", "AB -> C; A -> D; B -> E; E -> F"
assert ks(S, F) == ["AB"]
answer("nx-dbms-08-01-q03", len((plus("A", S, F) | plus("B", S, F)) - prime(S, F)))
S, F = "ABCDE", "AB -> C; B -> D; D -> E"
good = {o: lossless(p, S, F) and all(level_of_part(x, S, F) > 1 for x in p) for o, p in dict(A=["ABC", "BDE"], B=["ABCE", "BD"], C=["AC", "BDE"], D=["ABC", "DE"]).items()}
assert ks(S, F) == ["AB"] and lossless(["ABCE", "BD"], S, F)
answer("nx-dbms-08-01-q04", choices(**good)[0])
two = [level("ABCD", f) > 1 for f in ("A -> BCD; B -> C", "A -> BCD; B -> C; CD -> A")]
assert ks("ABCD", "A -> BCD; B -> C; CD -> A") == ["A", "BD", "CD"]
answer("nx-dbms-08-01-q05", {(True, True): "A", (True, False): "B", (False, True): "C", (False, False): "D"}[tuple(two)])

# ── third-form ──────────────────────────────────────────────────────────────
S, F = "ABCDEF", "A -> B; B -> C; AD -> E; E -> F; E -> D"
assert ks(S, F) == ["AD", "AE"]
answer("nx-dbms-08-02-q01", len(fails(S, F)))
answer("nx-dbms-08-02-q02", choices(**{o: level("ABCD", f) >= 3 for o, f in dict(A="A -> B; B -> CD", B="AB -> C; C -> D", C="AB -> CD; D -> A", D="AB -> C; B -> D").items()})[0])
# O order number, C customer, T city, D day
S, F = "OCTD", "O -> CD; C -> T"
answer("nx-dbms-08-02-q03", choices(**{o: lossless(p, S, F) and all(level_of_part(x, S, F) >= 3 for x in p) for o, p in dict(A=["OCD", "CT"], B=["OD", "CT"], C=["OTD", "CT"], D=["OCT", "OD"]).items()})[0])
S, F = "ABCD", "AB -> CD; C -> A; D -> B"
assert ks(S, F) == ["AB", "AD", "BC", "CD"] and level(S, F) == 3 and sum(set(x) not in superkeys(S, F) for x, _ in as_fds(F)) == 2
answer("nx-dbms-08-02-q04", "B")
learns = [(n, n % 6 // 2, n % 6) for n in range(40)]
assert says("RST", learns, "RS", "T") and says("RST", learns, "T", "S")
answer("nx-dbms-08-02-q05", len(learns) - len({r[2] for r in learns}))

# ── bcnf ────────────────────────────────────────────────────────────────────
answer("nx-dbms-08-03-q01", choices(**{o: level("ABC", f) == 4 for o, f in dict(A="A -> B; B -> C", B="A -> B; B -> C; C -> A", C="AB -> C; C -> A", D="B -> C").items()})[0])
S, F = "ABCD", "AB -> C; C -> D; D -> A"
broken = [word(x) for x, _ in as_fds(F) if set(x) not in superkeys(S, F)]
assert level(S, F) == 3 and broken == ["C", "D"] and ks(S, F) == ["AB", "BC", "BD"]
answer("nx-dbms-08-03-q02", "C")
S, F = "ABCDE", "A -> B; B -> C; CD -> E; E -> A; BD -> A"
answer("nx-dbms-08-03-q03", sum(set(x) not in superkeys(S, F) for x, _ in as_fds(F)))
twice = [r for r in tables("ABC", (0, 1), 4) if legal("ABC", r, "A -> BC") and any(a != b and a[1] == b[1] for a in r for b in r)]
answer("nx-dbms-08-03-q04", choices(A=True, B=level("ABC", "A -> BC; B -> AC") < 4, C=True, D=not twice))  # A is the definition; C: a determinant is a key and stands once
answer("nx-dbms-08-03-q05", choices(A=level("ITP", "I -> TP") < 4, B=level("AB", "") < 4, C=level("SCP", "SC -> P; P -> C") < 4, D=level("IMN", "I -> MN; M -> I") < 4)[0])

# ── highest-form ────────────────────────────────────────────────────────────
S, F = "ABCDE", "AB -> C; C -> D; D -> A; B -> E"
assert ks(S, F) == ["AB", "BC", "BD"]
answer("nx-dbms-08-04-q01", NAMES[level(S, F)])
answer("nx-dbms-08-04-q02", sum(level(s, f) == 4 for s, f in (("AB", "A -> B"), ("ABC", "AB -> C; C -> B"), ("ABC", "A -> BC; B -> A"), ("ABC", "A -> B; A -> C; B -> C"))))
S, F = "ABCD", "A -> BC; C -> D"
assert min(level_of_part(p, S, F) for p in ("ABC", "CD")) == 4
answer("nx-dbms-08-04-q03", NAMES[level(S, F) + 1])
S, F = "ABCD", "AB -> C; B -> D"
assert level(S, F) == 1
answer("nx-dbms-08-04-q04", choices(**{o: lossless(p, S, F) and all(level_of_part(x, S, F) == 4 for x in p) for o, p in dict(A=["ABC", "ABD"], B=["ABC", "BD"], C=["AC", "BD"], D=["ACD", "BD"]).items()})[0])
sides = [frozenset(c) for n in (1, 2) for c in itertools.combinations("ABC", n)]
arrows = [(x, frozenset(y)) for x in sides for y in "ABC" if y not in x]
every = [(level("ABC", list(fs)), keys("ABC", list(fs)), prime("ABC", list(fs))) for n in range(5) for fs in itertools.combinations(arrows, n)]
answer("nx-dbms-08-04-q05", choices(A=all(l >= 2 for l, _, _ in every if l == 4), B=all(l >= 3 for l, _, p in every if p == set("ABC")), C=all(l == 4 for l, k, _ in every if l >= 3 and len(k) == 1), D=all(l >= 3 for l, k, _ in every if l >= 2 and all(len(x) == 1 for x in k))))

# ── lossless-join ───────────────────────────────────────────────────────────
S, F = "ABCD", "A -> B; B -> C; C -> D"
answer("nx-dbms-08-05-q01", choices(**{o: lossless(p, S, F) for o, p in dict(A=["AB", "BCD"], B=["ABC", "AD"], C=["ABC", "CD"], D=["ABD", "CD"]).items()}))
r = {(1, 5, 7), (2, 5, 8), (3, 5, 7), (4, 6, 9)}
answer("nx-dbms-08-05-q02", len(back("ABC", r, ["AB", "BC"]) - r))
S, F = "ABCDE", "A -> B; C -> D; D -> E"
assert ks(S, F) == ["AC"] and lossless(["AB", "CD", "DE", "AC"], S, F)
answer("nx-dbms-08-05-q03", "C")
grid = [["a" if c in p else i for c in "ABCD"] for i, p in enumerate(("AB", "BC", "CD"))]
while True:
    todo = [(i, j, "ABCD".index(y)) for x, y in ("BC", "CD") for i in range(3) for j in range(3) if grid[i]["ABCD".index(x)] == grid[j]["ABCD".index(x)] and grid[i]["ABCD".index(y)] != grid[j]["ABCD".index(y)]]
    if not todo:
        break
    i, j, c = todo[0]
    new = "a" if "a" in (grid[i][c], grid[j][c]) else min(grid[i][c], grid[j][c])
    old = {grid[i][c], grid[j][c]}
    for row in grid:
        row[c] = new if row[c] in old else row[c]
answer("nx-dbms-08-05-q04", sum(row.count("a") for row in grid))
S, F, three = "ABCDE", "A -> B; C -> D", ["AB", "CD", "DE"]
assert not lossless(three, S, F)
answer("nx-dbms-08-05-q05", choices(**{o: lossless([*three, p], S, F) for o, p in dict(A="ACE", B="AC", C="BD", D="CDE").items()})[0])

# ── dependency-preservation ─────────────────────────────────────────────────
gone = lambda p, s, f: [f"{word(x)}->{word(y)}" for x, y in lost(p, s, f)]  # noqa: E731
assert gone(["AB", "ACD"], "ABCD", "A -> B; BC -> D; D -> C") == ["BC->D"]
answer("nx-dbms-08-06-q01", "B")
answer("nx-dbms-08-06-q02", 4 - len(gone(["AB", "BC", "CD"], "ABCD", "A -> B; B -> C; C -> D; D -> A")))
S, F, p = "ABCD", "AB -> C; C -> D; D -> B", ["BD", "ACD"]
answer("nx-dbms-08-06-q03", choices(A=lossless(p, S, F), B=not gone(p, S, F), C=all(level_of_part(x, S, F) == 4 for x in p), D="C->D" not in gone(p, S, F)))
three = lambda p, s, f: (lossless(p, s, f), not gone(p, s, f), all(level_of_part(x, s, f) == 4 for x in p))  # noqa: E731
before, after = (three(p, "ABC", "A -> B; B -> C") for p in (["AB", "AC"], ["AB", "BC"]))
assert [i for i in range(3) if after[i] and not before[i]] == [1]
answer("nx-dbms-08-06-q04", "B")
answer("nx-dbms-08-06-q05", sum(level_of_part(x, "ABCDE", "A -> B; B -> C; D -> E") == 4 for x in ("ACD", "AB", "DE")))


# ── decomposition ───────────────────────────────────────────────────────────
def synthesis(schema, cover):
    """From a list that is already a minimal cover."""
    fs = as_fds(cover)
    assert all(len(y) == 1 and not follows(x, y, schema, fs[:i] + fs[i + 1:]) for i, (x, y) in enumerate(fs))
    made = {x: set(x).union(*(y for z, y in fs if z == x)) for x, _ in fs}
    made = [t for t in made.values() if not any(t < o for o in made.values())]
    return made + ([] if any(k <= t for k in keys(schema, fs) for t in made) else [keys(schema, fs)[0]])


S, F, C = "ABCDEF", "A -> BC; B -> C; D -> E; E -> F", "A -> B; B -> C; D -> E; E -> F"
assert all(follows(x, y, S, C) for x, y in as_fds(F))
answer("nx-dbms-08-07-q01", len(synthesis(S, C)))
made = list(map(word, synthesis("ABCD", "B -> C; D -> C")))
assert made == ["BC", "CD", "ABD"]
answer("nx-dbms-08-07-q02", "A")
S, F = "ABCDE", "A -> BC; C -> D"
ends = {o: lossless(p, S, F) and all(level_of_part(x, S, F) == 4 for x in p) and "CD" in p for o, p in dict(A=["CD", "ABC", "AE"], B=["CD", "ABCE"], C=["CD", "ABE"], D=["ABC", "DE"]).items()}
answer("nx-dbms-08-07-q03", choices(**ends)[0])


def cut(part, schema, fs):
    """Cut at the first violating left side until no part has one."""
    for n in range(1, len(part)):
        for x in itertools.combinations(sorted(part), n):
            got = plus(x, schema, fs) & set(part)
            if set(x) < got < set(part):
                return cut(got, schema, fs) + cut(set(x) | (set(part) - got), schema, fs)
    return [word(part)]


assert sorted(cut("ABCDEF", "ABCDEF", "A -> B; C -> D; E -> F")) == ["AB", "ACE", "CD", "EF"]
answer("nx-dbms-08-07-q04", len(cut("ABCDEF", "ABCDEF", "A -> B; C -> D; E -> F")))


def best(schema, fs):
    """Is there any split at all that is lossless, preserving and in BCNF?"""
    parts = [word(c) for n in range(1, len(schema) + 1) for c in itertools.combinations(schema, n)]
    parts = [p for p in parts if level_of_part(p, schema, fs) == 4]
    return any(set("".join(s)) == set(schema) and lossless(s, schema, fs) and not lost(s, schema, fs) for n in range(1, 5) for s in map(list, itertools.combinations(parts, n)))


answer("nx-dbms-08-07-q05", choices(A=all(lossless(cut(s, s, f), s, f) for s, f in (("ABC", "AB -> C; C -> B"), ("ABCDE", "A -> BC; C -> D"), ("ABCD", "ABC -> D; D -> A"))), B=True, C=best("ABC", "AB -> C; C -> B"), D=True))  # B and D: the synthesis, tested on random lists in ch08_tricks.py
answer("nx-dbms-08-07-q06", choices(**{o: not best("ABC", f) for o, f in dict(A="A -> B; A -> C; B -> C", B="A -> B; C -> B", C="BC -> A; A -> C", D="A -> B; B -> A; B -> C").items()})[0])

# ── multivalued ─────────────────────────────────────────────────────────────
every = [r for r in tables("ABCD", (0, 1), 4) if r]
always = lambda given, claim: all(claim(r) for r in every if given(r))  # noqa: E731
answer("nx-dbms-08-08-q01", choices(
    A=always(lambda r: says("ABCD", r, "A", "B"), lambda r: mvd("ABCD", r, "A", "B")),
    B=always(lambda r: mvd("ABCD", r, "A", "B"), lambda r: mvd("ABCD", r, "A", "CD")),
    C=always(lambda r: mvd("ABCD", r, "A", "B"), lambda r: says("ABCD", r, "A", "B")),
    D=always(lambda r: says("ABCD", r, "A", "BC"), lambda r: mvd("ABCD", r, "A", "C"))))
r = {(1, 1, 1), (1, 2, 2), (1, 3, 1), (2, 1, 1), (2, 1, 2)}
full = {(a, b, c) for a, b, _ in r for d, _, c in r if a == d}
assert not mvd("ABC", r, "A", "B") and mvd("ABC", full, "A", "B")
answer("nx-dbms-08-08-q02", len(full - r))
shirts = set(itertools.product(range(6), range(5), range(4)))
answer("nx-dbms-08-08-q03", len(shirts) - len({x[:2] for x in shirts}) - len({(x[0], x[2]) for x in shirts}))
assert mvd("ABC", {(0, 0, 0), (0, 0, 1), (0, 1, 0), (0, 1, 1)}, "A", "B")  # A repeats: A is no superkey under A ->> B alone
answer("nx-dbms-08-08-q04", choices(A=False, **{o: level("ABC", f) == 4 for o, f in dict(B="A -> BC", C="A -> B", D="AB -> C; C -> B").items()})[0])
emp = {(1, "Asha", s, c) for s in "xyz" for c in "uv"} | {(2, "Ravi", "x", c) for c in "uvw"}
cols = "INSC"
assert says(cols, emp, "I", "N") and mvd(cols, emp, "I", "S")
in4 = {o: back(cols, emp, p) == emp and all(len(p_) < 3 for p_ in p) for o, p in dict(A=["IN", "IS", "IC"], B=["INS", "IC"], C=["IN", "ISC"], D=["IN", "SC"]).items()}
answer("nx-dbms-08-08-q05", choices(**in4)[0])

# ── design-in-practice ──────────────────────────────────────────────────────
parcels = {("p1", "s1", 2), ("p2", "s1", 5), ("p3", "s2", 2)}
assert [says("PSW", parcels, x, y) for x, y in (("P", "SW"), ("S", "P"), ("S", "W"))] == [True, False, False]
answer("nx-dbms-08-09-q01", "A")
# M member, N name, L plan, P price, C class, T trainer, H hour, F phone
answer("nx-dbms-08-09-q02", len(synthesis("MNLPCTHF", "M -> N; M -> L; L -> P; C -> T; C -> H; T -> F")))
found = ks("CDHP", "CDH -> P; PDH -> C")
answer("nx-dbms-08-09-q03", choices(A="CDH" in found, B="DHP" in found, C="CP" in found, D="DH" in found))
answer("nx-dbms-08-09-q04", int(100 * Fraction(17 - 2, (8 - 3) + (17 - 2))))
answer("nx-dbms-08-09-q05", ["B", "C"])  # should it change when the original changes?
all_answered("nx-dbms-08-")
