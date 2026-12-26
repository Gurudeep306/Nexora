"""Chapter 7: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import random
import re

from _figs07 import FIGS
from _lib_fd import as_fds, follows, keys, plus, superkeys, word
from _lib_nf import legal, says, tables
from _tricks import finish, proves
from dbmslib import BANK, key, options, pick

rnd = random.Random(7)


def some(n=250, schema="ABCDE"):
    """Random lists of dependencies."""
    for _ in range(n):
        yield schema, [(frozenset(rnd.sample(schema, rnd.randint(1, 2))), frozenset(rnd.sample(schema, rnd.randint(1, 2)))) for _ in range(rnd.randint(1, 5))]


def subsets(schema):
    return [set(c) for n in range(1, len(schema) + 1) for c in itertools.combinations(schema, n)]




def given(schema, fs):
    """The attributes that some arrow gives."""
    return {a for left, right in as_fds(fs) for a in right - left} & set(schema)


# ────────────────────────────────────────────────────────────────── 4  closure
F2021 = "P -> QR; RS -> T"
F2005 = "A -> B; A -> C; CD -> E; B -> D; E -> A"
F2006 = "AB -> CD; AF -> D; DE -> F; C -> G; F -> E; G -> A"
F1999 = "C -> F; E -> A; EC -> D; A -> B"
F2014 = "EF -> G; F -> IJ; EH -> KL; K -> M; L -> N"
F2006IT = "VY -> W; WX -> Z; ZY -> V"


def printed(qid, fs):
    """Every dependency typed here stands in the question."""
    there = BANK[qid]["text"].replace("\\rightarrow", "\\to").replace(" ", "")
    for part in fs.split(";"):
        a, b = (s.strip() for s in part.split("->"))
        forms = [f"{a}\\to{b}", "\\{%s\\}\\to\\{%s\\}" % (",".join(a), ",".join(b))]
        assert any(x in there for x in forms), f"{qid}: {part} is not in the question"


@proves("trick-who-gives-it", "ex-nothing-fires", "cse-2006-cs-70")
def who_gives_the_goal():
    """An attribute that no arrow gives is only in closures that start with it; one that an arrow gives may still stay out."""
    for schema, fs in some():
        for a in set(schema) - given(schema, fs):
            assert all(a in x or a not in plus(x, schema, fs) for x in subsets(schema))
    assert not follows("AB", "C", "ABCD", "A -> B; BC -> D")
    assert "D" in given("ABCD", "BC -> D") and not follows("B", "D", "ABCD", "BC -> D")
    d = FIGS["ex-nothing-fires"]
    assert plus("B", d["schema"], d["fds"]) == {"B"}
    printed("cse-2006-cs-70", F2006)
    R = "ABCDEFG"
    claims = {o: [re.findall("[A-Z]", s) for s in t.split("=")] for o, t in options("cse-2006-cs-70").items()}
    false = {o for o, (x, y) in claims.items() if plus(set(x), R, F2006) != set(y)}
    assert false == {"C", "D"} and word(plus("AB", R, F2006)) == "ABCDG"  # D is the misprint that the note names
    assert BANK["cse-2006-cs-70"]["answer"] == "C" and [left for left, right in as_fds(F2006) if "C" in right] == [frozenset("AB")]
    assert "C" in plus("BG", R, F2006)


@proves("trick-hardest-letter", "ex-one-by-one", "cse-2021-2-cs-40", "it-2005-cs-70")
def only_the_new_letters():
    """X → Y holds when X → (Y without X) does; a letter less on the left can break it."""
    for schema, fs in some(120):
        for _ in range(12):
            x, y = (set(rnd.sample(schema, rnd.randint(1, 3))) for _ in "xy")
            assert follows(x, y, schema, fs) == follows(x, y - x, schema, fs)
    assert follows("AB", "C", "ABC", "AB -> C") and not follows("A", "C", "ABC", "AB -> C")
    d = FIGS["ex-one-by-one"]
    assert [follows(x, y, d["schema"], d["fds"]) for x, y in (("PQ", "T"), ("PR", "T"), ("QS", "R"))] == [True, True, False]
    assert [word(plus(x, d["schema"], d["fds"])) for x in d["from"]] == ["PQRST", "PRST", "QST"]
    for qid, schema, fs, wanted in (("cse-2021-2-cs-40", "PQRST", F2021, True), ("it-2005-cs-70", "ABCDE", F2005, False)):
        printed(qid, fs)
        pick(qid, {o: follows(*[re.findall("[A-Z]", s) for s in t.split("\\to")], schema, fs) == wanted for o, t in options(qid).items()})
    assert follows("CD", "A", "ABCDE", F2005) and plus("BD", "ABCDE", F2005) == set("BD")


@proves("ex-unlucky-order")
def rounds():
    """Going through the list from first to last, in the order in which it is written."""
    d = FIGS["ex-unlucky-order"]
    have, n = {"A"}, 0
    while True:
        before = set(have)
        for left, right in as_fds(d["fds"]):
            if left <= have:
                have |= right
        if have == before:
            break
        n += 1
        assert len(have) == n + 1
    assert n == 4 and have == plus("A", d["schema"], d["fds"]) == set("ABCDE")


@proves("ex-both-ways")
def pairs():
    """Single attributes that give each other."""
    fs = "A -> B; B -> A; B -> C"
    assert [x + y for x in "ABC" for y in "ABC" if x != y and follows(x, y, "ABC", fs)] == ["AB", "AC", "BA", "BC"]


@proves("trick-only-left", "ex-whole", "cse-1999-a-24", "cse-2014-1-cs-21")
def on_no_right_side():
    """What no arrow gives is in every key; alone it may not be enough."""
    for schema, fs in some():
        core = set(schema) - given(schema, fs)
        assert all(core <= k for k in keys(schema, fs))
    fs = "AB -> C; C -> B"
    assert set("ABC") - given("ABC", fs) == {"A"} and plus("A", "ABC", fs) == {"A"}
    assert set("ABCD") - given("ABCD", "A -> B; BC -> D") == set("AC")
    d = FIGS["ex-whole"]
    assert list(map(word, keys(d["schema"], d["fds"]))) == ["AC"]
    for qid, schema, fs in (("cse-1999-a-24", "ABCDEF", F1999), ("cse-2014-1-cs-21", "EFGHIJKLMN", F2014)):
        printed(qid, fs)
        core = set(schema) - given(schema, fs)
        sets = {o: set(re.findall("[A-Z]", t)) for o, t in options(qid).items()}
        # Ten attributes: legal pairs of rows are followed for the options alone.
        full = {o: plus(s, schema, fs) == set(schema) for o, s in sets.items()}
        good = {o: full[o] and all(plus(s - {a}, schema, fs) != set(schema) for a in s) for o, s in sets.items()}
        pick(qid, good)
        if qid.startswith("cse-1999"):
            assert core == set("CE") and [o for o, s in sets.items() if core <= s] == ["B"]
        else:
            assert core == set("EFH") and full["C"] and sets["B"] < sets["C"] and not set("KL") & plus("EF", schema, fs)


@proves("trick-smallest-first", "ex-spare", "ex-two-keys", "it-2006-cs-60")
def smallest_first():
    """A set that holds a superkey is a superkey with something to spare; one attribute at a time is enough for the second test."""
    for schema, fs in some(120):
        sup = superkeys(schema, fs)
        by_one = [s for s in sup if not any(s - {a} in sup for a in s)]
        assert sorted(map(word, by_one)) == sorted(map(word, keys(schema, fs)))
    sup = superkeys("ABC", "A -> B; B -> C")
    assert set("A") in sup and set("AB") in sup and set("AC") in sup and keys("ABC", "A -> B; B -> C") == [{"A"}]
    d = FIGS["ex-spare"]
    assert set("AC") in superkeys(d["schema"], d["fds"]) and keys(d["schema"], d["fds"]) == [{"A"}]
    d = FIGS["ex-two-keys"]
    assert sorted(map(word, keys(d["schema"], d["fds"]))) == ["AB", "BC"] and word(plus("C", d["schema"], d["fds"])) == "AC"
    printed("it-2006-cs-60", F2006IT)
    ks = keys("VWXYZ", F2006IT)
    sets = {o: set(t) for o, t in options("it-2006-cs-60").items()}
    pick("it-2006-cs-60", {o: s in ks for o, s in sets.items()})
    assert all(sets["B"] <= sets[o] for o in "CD") and plus("XY", "VWXYZ", F2006IT) == set("XY")


@proves("ex-timetable")
def timetable():
    """R room, S slot, T teacher, C course."""
    assert sorted(map(word, keys("RSTC", "RS -> C; C -> T; TS -> R"))) == ["CS", "RS", "ST"]


# ────────────────────────────────────────────────── 1  why-redundancy-hurts
def copied(rows, x, facts):
    """Cells of the fact columns that another row with the same x already tells, counted one by one."""
    seen, n = set(), 0
    for r in rows:
        n += len(facts) if r[x] in seen else 0
        seen.add(r[x])
    return n


@proves("trick-verb", "ex-loan", "ex-branch")
def which_anomaly():
    """The three events on the tables of the examples."""
    loan = FIGS["ex-loan"]["table"]
    assert loan["key"] == ["copy", "day"] and "day" not in FIGS["ex-loan"]["insert"]["cells"]  # adding: a key column is unknown
    last = loan["rows"][FIGS["ex-loan"]["remove"]["row"]]
    assert sum(r[0] == last[0] for r in loan["rows"]) == 1  # removing: the only row that names the book of this copy
    b = FIGS["ex-branch"]
    rows = b["table"]["rows"]
    assert sum(r[1] == b["update"]["value"] for r in rows) == 3
    after = {tuple(r) for r in rows[1:]} | {(rows[0][0], rows[0][1], b["update"]["to"])}
    assert says("ABC", {tuple(r) for r in rows}, "B", "C") and not says("ABC", after, "B", "C")


@proves("trick-about", "ex-copies")
def a_fact_repeats():
    """copies = (n − k) · m on random tables; none when each value stands once."""
    for _ in range(200):
        n, m = rnd.randint(1, 9), rnd.randint(1, 3)
        rows = [(i, rnd.randint(1, 5)) for i in range(n)]
        assert copied(rows, 1, range(m)) == (n - len({r[1] for r in rows})) * m
        assert copied(rows, 0, range(m)) == 0
    t = FIGS["ex-copies"]["table"]
    assert (copied(t["rows"], 1, (2, 3)), len(t["rows"]) * 2 + len({r[1] for r in t["rows"]}) * 3, len(t["rows"]) * 4) == (6, 16, 20)


@proves("ex-no-copy")
def no_copy():
    """In enrolled neither column of the key, and not the mark, is given by the rest: a table can hold any of them."""
    rows = {(1, "C1", 90), (2, "C1", 90), (1, "C2", 90), (2, "C2", 64)}
    assert says("RCM", rows, "RC", "M") and not any(says("RCM", rows, x, y) for x, y in (("RM", "C"), ("CM", "R"), ("R", "M"), ("C", "M")))


# ────────────────────────────────────────────────────────── 2  dependencies
def printed_rows(qid):
    lines = [line for line in BANK[qid]["text"].splitlines() if line.startswith("|")]
    cols = [c.strip() for c in lines[0].strip("|").split("|")]
    return cols, [tuple(int(v) for v in line.strip("|").split("|")) for line in lines[2:]]


@proves("trick-no-repeats", "ex-no-twins", "cse-2000-a-2-24")
def no_repeats():
    """A left side with a column that never repeats is satisfied; turned round it can break."""
    for rows in tables("ABC", (0, 1, 2), 3):
        if len({r[0] for r in rows}) == len(rows):
            assert all(says("ABC", rows, x, y) for x in ("A", "AB", "AC") for y in ("B", "C"))
    cols, rows = printed_rows("cse-2000-a-2-24")
    assert len({r[1] for r in rows}) == 4 and not says(cols, rows, "Z", "Y")
    pick("cse-2000-a-2-24", {o: all(says(cols, rows, *a.replace("→", ">").split(">")) for a in t.split(" and ")) for o, t in options("cse-2000-a-2-24").items()})
    t = FIGS["ex-no-twins"]["table"]
    assert says(t["cols"], [tuple(r) for r in t["rows"]], "P", "QR") and not says(t["cols"], [tuple(r) for r in t["rows"]], "R", "P")


@proves("trick-only-no", "cse-2002-a-50")
def rows_only_refute():
    """A satisfied dependency can be broken by one more row; a broken one stays broken."""
    for rows in tables("AB", (0, 1), 3):
        if says("AB", rows, "A", "B"):
            assert not rows or not says("AB", rows | {(next(iter(rows))[0], 9)}, "A", "B")
        else:
            assert all(not says("AB", rows | {r}, "A", "B") for r in itertools.product(range(3), repeat=2))
    cols, rows = printed_rows("cse-2002-a-50")
    assert says(cols, rows, "A", "B") and not says(cols, rows, "B", "C")
    # Sure is only what is broken: each part of an option must be “does not determine” and broken.
    parts = {o: [("not" in x, *re.findall(r"\b[ABC]\b", x)) for x in re.split(r" and ", t)] for o, t in options("cse-2002-a-50").items()}
    pick("cse-2002-a-50", {o: all(no and not says(cols, rows, a, b) for no, a, b in ps) for o, ps in parts.items()})


@proves("ex-two-columns", "ex-count-satisfied")
def on_rows():
    """The two tables of the examples."""
    t = FIGS["ex-two-columns"]["table"]
    rows = [tuple(r) for r in t["rows"]]
    assert [says("ABC", rows, x, "C") for x in ("AB", "A", "B")] == [True, False, False]
    rows = [(1, 1, 3), (2, 1, 3), (3, 2, 3)]
    assert [x + y for x in "ABC" for y in "ABC" if x != y and says("ABC", rows, x, y)] == ["AB", "AC", "BC"]


def pairs_of_sets(n, ok):
    every = [set(c) for m in range(1, n + 1) for c in itertools.combinations(range(n), m)]
    return sum(ok(x, y) for x in every for y in every)


@proves("trick-inside", "ex-two-letters", "cse-2015-3-cs-20")
def inside():
    """Trivial: true in every table, and exactly when the right side lies in the left one."""
    for x, y in itertools.product([set(c) for n in (1, 2, 3) for c in itertools.combinations("ABC", n)], repeat=2):
        assert all(says("ABC", r, x, y) for r in tables("ABC", (0, 1), 2)) == (y <= x)
    sides = {o: [set(re.findall("[A-Z]", s)) for s in t.split("\\to")] for o, t in options("cse-2015-3-cs-20").items()}
    pick("cse-2015-3-cs-20", {o: y <= x for o, (x, y) in sides.items()})
    assert all(follows(x, y, "PQRSTU", "PR -> ST; PSU -> QR") for x, y in sides.values())


@proves("trick-places", "ex-overlap-allowed", "ex-trivial-count", "cse-2024-2-cs-46")
def places():
    """3^n − 2^(n+1) + 1 with the sides apart, 3^n − 2^n trivial ones, 4^n before empty sides go when they may overlap."""
    for n in range(1, 6):
        assert pairs_of_sets(n, lambda x, y: not x & y) == 3**n - 2 ** (n + 1) + 1
        assert pairs_of_sets(n, lambda x, y: y <= x) == 3**n - 2**n
        assert pairs_of_sets(n, lambda x, y: True) == 4**n - 2 * 2**n + 1
    assert pairs_of_sets(3, lambda x, y: True) == 49 and pairs_of_sets(3, lambda x, y: y <= x) == 19 and pairs_of_sets(4, lambda x, y: True) == 225
    key("cse-2024-2-cs-46", pairs_of_sets(4, lambda x, y: not x & y))


# ───────────────────────────────────────────────────────────── 3  armstrong
def implied(given, goal, schema="XYZW"):
    return follows(*goal, schema, given)


@proves("trick-grow-shrink", "ex-chain", "cse-2026-1-cs-20", "cse-2024-1-cs-34")
def grow_and_shrink():
    """Left larger, right smaller stays true. Dropping a letter on the left is right only when the rest gives it."""
    for schema, fs in some(120):
        x, y = fs[0]
        assert follows(x | {rnd.choice(schema)}, {rnd.choice(sorted(y))}, schema, fs)
    assert implied("X -> YZ", ("XW", "Y")) and implied("A -> B; AB -> C", ("A", "C"), "ABC") and not implied("AB -> C", ("A", "C"), "ABC")
    three = {(0, 0, 0), (0, 1, 1), (1, 0, 1)}  # P, Q, R
    assert says("PQR", three, "PQ", "R") and not says("PQR", three, "P", "R") and not says("PQR", three, "Q", "R")
    key("cse-2026-1-cs-20", "C, D")
    assert [implied("PQ -> R; P -> R", ("Q", "R"), "PQRS"), False, implied("P -> R; Q -> S", ("PQ", "RS"), "PQRS"), implied("P -> R", ("PQ", "R"), "PQRS")] == [False, False, True, True]
    pick("cse-2024-1-cs-34", dict(A=implied("XY -> ZW", ("X", "ZW")), B=implied("XY -> ZW", ("XY", "Z")), C=implied("XY -> Z; W -> Y", ("XW", "Z")), D=implied("X -> Y; Y -> Z", ("X", "Z"))))
    assert implied("XY -> ZW; X -> Y", ("X", "ZW"))


@proves("trick-differ", "ex-same-target")
def two_rows():
    """The pair that agrees exactly in the closure is legal, and breaks every goal outside it."""
    for schema, fs in some(150):
        names = sorted(schema)
        x = set(rnd.sample(schema, 2))
        got = plus(x, schema, fs)
        pair = {tuple(0 for _ in names), tuple(0 if a in got else 1 for a in names)}
        assert legal(names, pair, fs)
        for a in schema:
            assert says(names, pair, x, a) == (a in got) == follows(x, a, schema, fs)
    assert legal("ABC", {(0, 0, 0), (0, 1, 0)}, "A -> C; B -> C") and not implied("A -> C; B -> C", ("A", "B"), "ABC")


@proves("ex-four-claims")
def four_claims():
    """Three are true; the one with “or” is broken by three rows and by no two."""
    assert implied("X -> Y", ("XZ", "Y")) and implied("X -> Y; Z -> W", ("XZ", "YW")) and implied("X -> Z; Y -> Z", ("XY", "Z"))
    breaks = lambda r: says("XYZ", r, "XY", "Z") and not says("XYZ", r, "X", "Z") and not says("XYZ", r, "Y", "Z")  # noqa: E731
    assert breaks({(0, 0, 0), (0, 1, 1), (1, 0, 1)}) and not any(breaks(r) for r in tables("XYZ", (0, 1), 2))


def writable(fs, schema, use):
    """Every line that can be written with some of the axioms (r, a, t)."""
    every = [frozenset(c) for n in range(len(schema) + 1) for c in itertools.combinations(schema, n)]
    have = set(as_fds(fs)) | ({(x, y) for x in every for y in every if y <= x} if "r" in use else set())
    while True:
        more = {(x | z, y | z) for x, y in have for z in every} if "a" in use else set()
        if "t" in use:
            start = {}
            for x, y in have:
                start.setdefault(x, set()).add(y)
            more |= {(x, z) for x, y in have for z in start.get(y, ())}
        if more <= have:
            return have
        have |= more


def needs(fs, goal, schema):
    """The smallest sets of axioms that prove the goal."""
    ok = [set(u) for n in range(4) for u in itertools.combinations("rat", n) if tuple(map(frozenset, goal)) in writable(fs, schema, u)]
    return ["".join(sorted(u)) for u in ok if not any(o < u for o in ok)]


@proves("trick-what-changes", "ex-split-right", "ex-name-the-rule", "ex-pseudo", "cse-2026-2-cs-32")
def which_axioms():
    """Everything that is writable without an axiom is written down, and the goal is looked up."""
    assert needs("X -> Y; X -> Z", ("X", "YZ"), "XYZ") == ["at"]
    assert needs("X -> YZ", ("X", "Y"), "XYZ") == ["rt"]
    assert "rt" in needs("X -> Y", ("XZ", "Y"), "XYZ")
    assert needs("A -> B; BC -> D", ("AC", "D"), "ABCD") == ["at"]
    assert implied("X -> Y; WY -> Z", ("WX", "Z"))
    names = {"r": "Reflexivity", "a": "Augmentation", "t": "Transitivity"}
    pick("cse-2026-2-cs-32", {o: {k for k, n in names.items() if n in t} == set("at") for o, t in options("cse-2026-2-cs-32").items()})


# ──────────────────────────────────────────────────────── 5  candidate-keys
F2005C, F1995, F2013 = "A -> B; BC -> D; E -> C; D -> A", "AB -> C; C -> A", "CH -> G; A -> BC; B -> CFH; E -> A; F -> EG"


@proves("trick-core-strikes", "ex-core", "cse-2005-cs-78")
def core_strikes():
    """Each option without the core in some key is wrong."""
    core = set("ABCDEH") - given("ABCDEH", F2005C)
    assert core == set("EH")
    ks = sorted(map(word, keys("ABCDEH", F2005C)))
    sets = {o: [set(re.findall("[A-Z]", k)) for k in t.split(",")] for o, t in options("cse-2005-cs-78").items()}
    assert [o for o, k in sets.items() if all(core <= x for x in k)] == ["D"]
    pick("cse-2005-cs-78", {o: sorted(map(word, k)) == ks for o, k in sets.items()})
    assert list(map(word, keys("ABCD", "A -> B; B -> C"))) == ["AD"]


@proves("trick-core-closes", "ex-core-short", "ex-core-add", "cse-1995-b-74-b")
def core_closes():
    """The core reaches everything exactly when there is one key."""
    for schema, fs in some():
        core = set(schema) - given(schema, fs)
        ks = keys(schema, fs)
        assert (len(ks) == 1 and ks[0] == core) == (plus(core, schema, fs) == set(schema))
    ks = sorted(map(word, keys("ABC", F1995)))
    assert ks == ["AB", "BC"] and BANK["cse-1995-b-74-b"]["answer"] == "AB and BC"
    d = FIGS["ex-core-short"]["tables"][0]
    assert sorted(map(word, keys(d["schema"], d["fds"]))) == ["PS", "QS", "RS"]
    assert sorted(map(word, keys("ABCDEF", "AB -> C; C -> D; D -> E; E -> B"))) == ["ABF", "ACF", "ADF", "AEF"]


@proves("trick-circle", "ex-ring", "ex-twins", "cse-2013-cs-54")
def circles():
    """Each member of a circle of single letters can replace the others; an open chain has one key."""
    assert sorted(map(word, keys("ABCD", "A -> B; B -> D; D -> A"))) == ["AC", "BC", "CD"]
    assert sorted(map(word, keys("ABCD", "A -> B; B -> D"))) == ["AC"]
    d = FIGS["ex-ring"]["tables"][0]
    assert len(keys(d["schema"], d["fds"])) == 4
    d = FIGS["ex-twins"]["tables"][0]
    assert sorted(map(word, keys(d["schema"], d["fds"]))) == ["AC", "BC"]
    printed("cse-2013-cs-54", F2013)
    ks = sorted(map(word, keys("ABCDEFGH", F2013)))
    assert ks == ["AD", "BD", "DE", "DF"] and plus("CDH", "ABCDEFGH", F2013) == set("CDGH")
    pick("cse-2013-cs-54", {o: int(t) == len(ks) for o, t in options("cse-2013-cs-54").items()})


@proves("trick-pairs")
def separate_circles():
    """Sizes multiply when the circles are apart; an arrow between them ends it."""
    ring = lambda s: "; ".join(f"{a} -> {b}" for a, b in zip(s, s[1:] + s[0]))  # noqa: E731
    for one, two in (("AB", "CD"), ("ABC", "DE"), ("ABC", "DEF")):
        assert len(keys(one + two, f"{ring(one)}; {ring(two)}")) == len(one) * len(two)
    assert sorted(map(word, keys("ABCD", "A -> B; B -> A; C -> D; D -> C; A -> C"))) == ["A", "B"]


@proves("ex-spare-exchange")
def shrink():
    """The exchange gives BCD, and CD is enough."""
    d = FIGS["ex-spare-exchange"]["tables"][0]
    assert sorted(map(word, keys(d["schema"], d["fds"]))) == ["AB", "AC", "CD"]


@proves("trick-only-right", "ex-one-key", "ex-all-prime", "ex-prime-hidden", "cse-2014-3-cs-22")
def prime():
    """What stands only on right sides is in no key; a letter on a left side need not be prime."""
    for schema, fs in some():
        left = {a for x, y in fs for a in x if y - x}
        ks = keys(schema, fs)
        assert all(a not in k for a in given(schema, fs) - left for k in ks)
    assert keys("ABC", "A -> B; B -> C") == [{"A"}] and all("D" not in k for k in keys("ABCD", "AB -> C; C -> AD"))
    assert keys("ABCD", "AB -> C; C -> D") == [set("AB")] and set().union(*keys("ABC", F1995)) == set("ABC")
    assert sorted(map(word, keys("GMPR", "R -> G; G -> R; RP -> M"))) == ["GP", "PR"]
    a = options("cse-2014-3-cs-22")
    pick("cse-2014-3-cs-22", {o: "some candidate key" in t for o, t in a.items()})


# ───────────────────────────────────────────────────── 6  counting-superkeys
def holding(names, *ks):
    """All sets of attributes with a key inside, counted one by one."""
    return sum(any(set(k) <= set(c) for k in ks) for m in range(len(names) + 1) for c in itertools.combinations(names, m))


@proves("trick-contains", "cse-2016-1-cs-21")
def contains():
    """With all keys known a set is a superkey exactly when it holds one; a hidden key changes that."""
    for schema, fs in some(150):
        ks, sup = keys(schema, fs), superkeys(schema, fs)
        assert all((s in sup) == any(k <= s for k in ks) for s in subsets(schema))
    pick("cse-2016-1-cs-21", {o: not set("VY") <= set(t) for o, t in options("cse-2016-1-cs-21").items()})
    assert set("VWXZ") in superkeys("VWXYZ", "VY -> WXZ; X -> Y")


@proves("trick-maximum", "ex-whole-key", "ex-find-first", "ex-proper", "cse-2014-2-cs-21")
def one_key():
    """2^(n − k) for every key length; all sets but the empty one when each attribute is a key."""
    for n in range(1, 7):
        for k in range(1, n + 1):
            assert holding("ABCDEF"[:n], "ABCDEF"[:k]) == 2 ** (n - k)
        assert holding("ABCDEF"[:n], *"ABCDEF"[:n]) == 2**n - 1
    key("cse-2014-2-cs-21", holding("EFGH", "E"))
    assert holding("ABC", "ABC") == 1 and holding("ABCDEF", "AB") - 1 == 15
    d = FIGS["ex-find-first"]["tables"][0]
    assert d["keys"] == ["PT"] and sum(set("PT") <= set(c) for c in itertools.combinations(d["schema"], 4)) == 3


@proves("trick-common", "ex-keys-from-fds", "ex-three-keys", "cse-2026-1-cs-55", "cse-2022-cs-21")
def several():
    """Fixing a letter that is in all keys leaves the same count; if one key lacks it, it does not."""
    assert holding("ABCD", "AB", "AC") == holding("BCD", "B", "C") == 6
    assert holding("ABCD", "AB", "C") == 10 != holding("BCD", "B", "C")
    key("cse-2026-1-cs-55", holding("ABCD", "AB", "AC"))
    assert holding("ABCD", "AB", "CD") == 7
    fs = "AB -> C; BC -> D; C -> E"
    assert keys("ABCDE", fs) == [set("AB")]
    key("cse-2022-cs-21", len(superkeys("ABCDE", fs)))
    fs = "AB -> C; C -> D; D -> A"
    assert sorted(map(word, keys("ABCD", fs))) == ["AB", "BC", "BD"] and len(superkeys("ABCD", fs)) == 7
    assert holding("ABCD", *FIGS["ex-three-keys"]["tables"][0]["keys"]) == 8


@proves("trick-none", "ex-two-single")
def without():
    """Single letters: 2^n − 2^(n − number of keys). Longer keys: a set without AB may hold A."""
    for n in range(2, 7):
        for k in range(1, n + 1):
            assert holding("ABCDEF"[:n], *"ABCDEF"[:k]) == 2**n - 2 ** (n - k)
    assert holding("ABCDE", *FIGS["ex-two-single"]["tables"][0]["keys"]) == 24
    assert 2**4 - holding("ABCD", "AB") == 12 != 2**2


# ────────────────────────────────────────────────────────── 7  minimal-cover
def same(f, g, schema):
    return all(follows(x, y, schema, g) for x, y in as_fds(f)) and all(follows(x, y, schema, f) for x, y in as_fds(g))


def irreducible(g, schema):
    g = as_fds(g)
    return all(len(y) == 1 and not same(g, g[:i] + g[i + 1:], schema) and not any(len(x) > 1 and same(g, g[:i] + [(x - {a}, y)] + g[i + 1:], schema) for a in x) for i, (x, y) in enumerate(g))


F2017 = "V -> W; VW -> X; Y -> VX; Y -> Z"


@proves("trick-only-source", "ex-shortcut")
def only_source():
    """The only arrow to a letter is needed, but its left side may still shrink."""
    for schema, fs in some():
        single = [(x, frozenset(a)) for x, y in fs for a in y - x]
        single = list(dict.fromkeys(single))
        for i, (x, y) in enumerate(single):
            if sum(y == z for _, z in single) == 1:
                assert not follows(x, y, schema, single[:i] + single[i + 1:])
    assert same("A -> B; AB -> C", "A -> B; A -> C", "ABC")
    assert irreducible("A -> B; B -> C", "ABC") and same("A -> B; B -> C", "A -> B; B -> C; A -> C", "ABC")


@proves("trick-options", "ex-spare-left", "ex-two-covers", "cse-2017-1-cs-16")
def options_first():
    """The cover among the options of 2017, and a list with covers of different size."""
    sets = {o: t.replace("$", "").replace("\\rightarrow", " ->").replace(",", ";") for o, t in options("cse-2017-1-cs-16").items()}
    pick("cse-2017-1-cs-16", {o: same(F2017, g, "VWXYZ") and irreducible(g, "VWXYZ") for o, g in sets.items()})
    assert plus("W", "VWXYZ", F2017) == {"W"} and [o for o, g in sets.items() if "W -> X" not in g] == ["A", "C"]
    d = FIGS["ex-spare-left"]["lists"][0]["fds"]
    assert same(d, "P -> Q; P -> R; Q -> S", "PQRS") and irreducible("P -> Q; P -> R; Q -> S", "PQRS")
    assert "R" in plus("P", "PQRS", d) and "R" not in plus("Q", "PQRS", d)
    f = FIGS["ex-two-covers"]["lists"][0]["fds"]
    for g in ("A -> C; B -> C; C -> A; C -> B", "A -> C; C -> B; B -> A"):
        assert same(f, g, "ABC") and irreducible(g, "ABC")


@proves("trick-same-lines", "ex-round", "ex-one-way", "ex-claimed-cover")
def both_ways():
    """One direction is not enough."""
    f, g = "A -> B; B -> C", "A -> B; A -> C"
    assert follows("A", "C", "ABC", f) and not follows("B", "C", "ABC", g) and not same(f, g, "ABC")
    p = FIGS["ex-round"]["pairs"][0]
    assert same(p["f"], p["g"], "ABC") and not set(as_fds(p["f"])) & set(as_fds(p["g"]))
    p = FIGS["ex-one-way"]["pairs"][0]
    assert not follows("A", "B", "ABC", p["g"]) and not follows("B", "A", "ABC", p["f"])
    assert keys("ABC", p["f"]) == [{"A"}] and keys("ABC", p["g"]) == [{"B"}]
    assert irreducible("A -> B; B -> C", "ABC") and not follows("B", "C", "ABC", "A -> BC")


if __name__ == "__main__":
    finish("07-functional-dependencies")
