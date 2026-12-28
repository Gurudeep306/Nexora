"""Chapter 8: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import random
import re
from fractions import Fraction

from _figs08 import FIGS
from _lib_fd import as_fds, follows, keys, plus, superkeys, word
from _lib_nf import back, legal, level, level_of_part, lossless, lost, mvd, prime, projected, says, tables
from _tricks import finish, proves
from dbmslib import BANK, key, options, pick

rnd = random.Random(8)
ALL4 = [("ABCD", "AB -> C; B -> D"), ("ABC", "A -> B; B -> C"), ("ABC", "AB -> C; C -> B"), ("ABC", "A -> BC")]  # one table for each form
FORMS = {1: "1NF", 2: "2NF", 3: "3NF", 4: "BCNF"}


def some(n=250, schema="ABCDE", most=5):
    """Random lists of dependencies."""
    for _ in range(n):
        yield schema, [(frozenset(rnd.sample(schema, rnd.randint(1, 2))), frozenset(rnd.sample(schema, rnd.randint(1, 2)))) for _ in range(rnd.randint(1, most))]


def ks(schema, fs):
    return sorted(map(word, keys(schema, fs)))


def table(name, i=0):
    """Schema and dependencies of a figure that shows tables."""
    t = FIGS[name]["tables"][i]
    return t["schema"], t["fds"]


def split(name, i=0):
    s = FIGS[name]["splits"][i]
    return s["parts"], s["schema"], s["fds"]


def three(parts, schema, fs):
    """Lossless, preserving, all parts in BCNF."""
    return lossless(parts, schema, fs), not lost(parts, schema, fs), all(level_of_part(p, schema, fs) == 4 for p in parts)


def rung(x, a, schema, fs):
    """The highest form that one arrow X → a allows, by the ladder of the lesson."""
    if set(x) in superkeys(schema, fs):
        return 4
    if a in prime(schema, fs):
        return 3
    return 1 if any(set(x) < k for k in keys(schema, fs)) else 2


def printed(qid, fs):
    """Every dependency typed here stands in the question."""
    there = re.sub(r"\\rightarrow|→", r"\\to", BANK[qid]["text"]).replace(" ", "")
    for part in fs.split(";"):
        a, b = (s.strip() for s in part.split("->"))
        forms = [f"{a}\\to{b}", f"{','.join(a)}\\to{','.join(b)}"]
        assert any(x in there for x in forms), f"{qid}: {part} is not in the question"


# ────────────────────────────────────────────────────────── 1  first and second
@proves("trick-cell-or-key", "ex-phones", "ex-nested", "ex-three-columns", "cse-2024-1-cs-12")
def cells_not_keys():
    """1NF asks about cells alone: tables with a long key, or with several keys, have single values in every cell."""
    assert ks("ABC", "") == ["ABC"] and len(ks("ABC", "A -> B; B -> C; C -> A")) == 3
    d = FIGS["ex-nested"]["table"]
    lists = [r[[isinstance(x, list) for x in d["rows"][0]].index(True)] for r in d["rows"]]
    assert sum(len(x) if isinstance(x, list) else 1 for x in lists) == 5
    flat = {(1, "Asha", 98), (1, "Asha", 70)}
    assert not says("INP", flat, "I", "P") and says("INP", flat, "I", "N")  # the key grows, the name is copied
    assert level("AB", "A -> B") >= 1 and level(*ALL4[0]) == 1  # above 1NF the keys decide
    pick("cse-2024-1-cs-12", dict(A=True, B=False, C=True, D=False))  # B and D speak of keys; C of a cell with parts


@proves("trick-single-key", "ex-single", "ex-all-key", "cse-1998-b-78-a")
def single_keys():
    """All candidate keys of one attribute: always 2NF. One further key of two attributes can break it."""
    hit = 0
    for schema, fs in some(400):
        if all(len(k) == 1 for k in keys(schema, fs)):
            hit += 1
            assert level(schema, fs) >= 2
    assert hit > 10
    assert ks("ABCD", "A -> BCD; BC -> A; B -> D") == ["A", "BC"] and level("ABCD", "A -> BCD; BC -> A; B -> D") == 1
    assert level("ABC", "A -> B; B -> C") == 2
    assert level("RNDB", "R -> ND; D -> B") == 2 and level("RCD", "") == 4
    # B book, S subject, A author, N nationality
    assert "Book-id" in BANK["cse-1998-b-78-a"]["text"] and level("BSAN", "B -> SA; A -> N") == 2
    assert BANK["cse-1998-b-78-a"]["answer"] == "2NF"


@proves("trick-left-in-key", "ex-half", "ex-prime-part", "ex-goes-on", "it-2008-it-62", "it-2005-cs-22", "cse-2003-cs-85", "cse-1997-a-49")
def left_side_inside_a_key():
    """A proper part of a key with a non-prime right side: 1NF only. With a prime right side 2NF may hold."""
    for schema, fs in some():
        p, k = prime(schema, fs), keys(schema, fs)
        if any(set(x) < one and y - x - p for x, y in as_fds(fs) for one in k):
            assert level(schema, fs) == 1
    assert ks("ABCD", "AB -> CD; C -> A") == ["AB", "BC"] and level("ABCD", "AB -> CD; C -> A") == 3
    assert level(*table("ex-half")) == 1 and level(*table("ex-prime-part")) >= 2
    s, f = table("ex-goes-on")
    assert ks(s, f) == ["AB"] and level_of_part("ABCE", s, f) == 1 and [level_of_part(p, s, f) for p in ("BDE", "ABC")] == [2, 4]
    f = "AB -> CD; DE -> P; C -> E; P -> C; B -> G"
    printed("it-2008-it-62", f)
    assert ks("ABCDEPG", f) == ["AB"]
    n = level("ABCDEPG", f)
    pick("it-2008-it-62", dict(A=n == 4, B=n == 3, C=n == 2, D=n < 2))
    # F1 to F5 as A to E
    f = "A -> C; B -> D; AB -> E"
    assert ks("ABCDE", f) == ["AB"]
    pick("it-2005-cs-22", dict(A=level("ABCDE", f) == 1, B=level("ABCDE", f) == 2, C=level("ABCDE", f) == 3, D=level("ABCDE", f) == 4))
    # R roll number, N name, B date of birth, A age, E eligibility, C course, T title, I instructor, G grade
    f = "B -> A; A -> E; N -> R; R -> N; C -> TI; RC -> G"
    inside = projected("RNBA", "RNBAECTIG", f)
    assert ks("RNBA", inside) == ["BN", "BR"]
    n = level("RNBA", inside)
    pick("cse-2003-cs-85", dict(A=n == 2, B=n == 3, C=n == 4, D=n == 1))
    printed("cse-1997-a-49", "a -> c; b -> d")
    n = level("ABCD", "A -> C; B -> D")
    assert ks("ABCD", "A -> C; B -> D") == ["AB"]
    pick("cse-1997-a-49", dict(A=n == 1, B=n == 2, C=n == 3, D=False))


@proves("trick-new-parts", "ex-added", "cse-1998-b-78-b")
def the_key_grows():
    """An old arrow whose left side is a part of the new key turns partial, unless the change has ended it."""
    assert level("ITP", "I -> TP") == 4
    assert ks("ISTP", "I -> T; IS -> P") == ["IS"] and level("ISTP", "I -> T; IS -> P") == 1  # isbn, shop, title, price
    assert level("ISTP", "IS -> TP") == 4  # the title differs in each shop: the old arrow is gone
    assert level("NFTDP", "N -> FT; ND -> P") == 1 and level("NFT", "N -> FT") == 4
    # A author, T title, S subject, N nationality, D address, Y year
    assert level("ATSNDY", "A -> ND; AT -> SY") == 1 and BANK["cse-1998-b-78-b"]["answer"] == "1NF"


# ────────────────────────────────────────────────────────────────── 2  third
@proves("trick-one-stop", "ex-chain", "ex-prime-saves", "ex-two-leaks", "cse-2025-2-cs-36", "it-2004-it-75", "cse-1993-ii-c-24")
def one_stopped_arrow():
    """An arrow that passes neither gate decides against 3NF; if every given arrow passes one, 3NF holds."""
    for schema, fs in some():
        p, sup = prime(schema, fs), superkeys(schema, fs)
        stopped = [1 for x, y in as_fds(fs) for a in y - x if set(x) not in sup and a not in p]
        assert bool(stopped) == (level(schema, fs) < 3)
    assert plus("D", "ABCDE", "AB -> C; C -> D; D -> BE") >= set("DE") and ks("ABCDE", "AB -> C; C -> D; D -> BE") == ["AB", "AC", "AD"] and level("ABCDE", "AB -> C; C -> D; D -> BE") == 1
    assert level(*table("ex-chain")) == 2 and level(*table("ex-prime-saves")) == 3
    f = "A -> BC; C -> D; B -> E"
    assert all(three(["ABC", "CD", "BE"], "ABCDE", f)) and level("ABCDE", f) == 2
    f1, f2 = "D -> E; EA -> B; EB -> C", "A -> D; A -> B; C -> A"
    for f in (f1, f2):
        printed("cse-2025-2-cs-36", f)
    a, b = level("ABCDE", f1) >= 3, level("ABCD", f2) >= 3
    pick("cse-2025-2-cs-36", dict(A=a, B=b, C=not a, D=not b))
    # E empcode, N name, S street, C city, T state, P pincode
    n = level("ENSCTP", "E -> NSCTP; P -> CT; SCT -> P")
    pick("it-2004-it-75", dict(A=n == 1, B=n == 2, C=n == 3, D=n == 4))
    forms = [level("RSA", "R -> SA"), level("CN", "C -> N"), level("RCG", "RC -> G"), level("TNC", "T -> N")]
    assert forms == [4, 4, 4, 1] and BANK["cse-1993-ii-c-24"]["answer"].startswith("No: teach(") and all(three(["TN", "TC"], "TNC", "T -> N"))


@proves("trick-all-prime", "cse-1995-b-74-a")
def all_prime_is_third():
    """Every attribute in some key: at least 3NF. A single letter left over can break it."""
    hit = 0
    for schema, fs in some(400, "ABCD"):
        if prime(schema, fs) == set(schema):
            hit += 1
            assert level(schema, fs) >= 3
    assert hit > 20
    assert prime("ABCD", "AB -> C; C -> A; C -> D") == set("ABC") and level("ABCD", "AB -> C; C -> A; C -> D") < 3
    assert ks("ABC", "AB -> C; C -> A") == ["AB", "BC"] and level("ABC", "AB -> C; C -> A") == 3
    printed("cse-1995-b-74-a", "AB -> C; C -> A")
    assert "AB and BC" in BANK["cse-1995-b-74-a"]["answer"]


@proves("trick-one-key-agree", "ex-one-key", "ex-describe-gap", "ex-count-copies", "cse-2020-cs-36")
def one_key_no_gap():
    """With one candidate key 3NF and BCNF agree. In the gap, some X that is no superkey gives a prime attribute, and none gives a non-prime one."""
    ones = gaps = 0
    for schema, fs in some(400, "ABCD"):
        n, k = level(schema, fs), keys(schema, fs)
        if len(k) == 1:
            ones += 1
            assert n != 3
        if n == 3:
            gaps += 1
            sup, p = superkeys(schema, fs), prime(schema, fs)
            seen = [a in p for x, y in projected(schema, schema, fs) for a in y - x if set(x) not in sup]
            assert seen and all(seen)
    assert ones > 20 and gaps > 10
    pick("cse-2020-cs-36", dict(A=True, B=False, C=False, D=False))  # what the loop has shown: prime, never non-prime; and 3NF is in 1NF
    assert ks("ABCD", "A -> BC; C -> D") == ["A"] and level("ABCD", "A -> BC; C -> D") == 2
    post = {("MG Road", "Pune", 411), ("Hill St", "Pune", 411), ("MG Road", "Surat", 395), ("Lake St", "Pune", 412)}
    assert legal("SCP", post, "SC -> P; P -> C") and len(post) - len({r[2] for r in post}) == 1


# ─────────────────────────────────────────────────────────────────── 3  bcnf
@proves("trick-left-only", "ex-equal", "ex-two-ok", "ex-inherited", "cse-2018-cs-42", "cse-2009-cs-56", "cse-2002-a-49")
def only_the_left_sides():
    """BCNF holds exactly when every given left side is a superkey. For a part of a table the visible arrows are not enough."""
    for schema, fs in some():
        good = all(set(x) in superkeys(schema, fs) for x, y in as_fds(fs) if y - x)
        assert good == (level(schema, fs) == 4)
    assert level(*table("ex-equal")) == 3 and level(*table("ex-two-ok")) == 4 and len(ks(*table("ex-two-ok"))) == 2
    f = "A -> B; BC -> D"
    assert not any(x | y <= set("ACDE") for x, y in as_fds(f)) and follows("AC", "D", "ABCDE", f) and level_of_part("ACDE", "ABCDE", f) < 4
    assert level("ABC", "AB -> C; C -> A") == 3  # under 3NF the right side counts
    # R roll, C course, E email, M marks, G grade, D credit. Schema I holds a set in a cell: not even 1NF.
    two, thr, four = level("RCE", "RC -> E; E -> R"), level("RCMG", "RC -> MG; M -> G"), level("RCD", "RC -> D; C -> D")
    assert (two, thr, four) == (3, 2, 1)
    pick("cse-2018-cs-42", dict(A=False, B=two == 3, C=thr == 3, D=four == 3))
    # I sid, N sname, C city, S street
    n = min(level("INCS", "I -> NCS; NC -> IS"), level("PNC", "P -> NC"), level("IPC", "IP -> C"))
    pick("cse-2009-cs-56", dict(A=n == 4, B=n == 3, C=n == 2, D=n == 1))
    # A design that is certainly in BCNF passes both definitions; one that is only in 3NF fails the definition of BCNF alone.
    assert level(*ALL4[3]) >= 3 and level(*ALL4[2]) >= 3 and level(*ALL4[2]) != 4
    key("cse-2002-a-49", "C")


@proves("trick-two-columns", "ex-two-cols")
def two_columns():
    """Two attributes: BCNF under every list. Three attributes can fail."""
    arrows = as_fds("A -> B; B -> A")
    for n in range(3):
        for fs in itertools.combinations(arrows, n):
            assert level("AB", list(fs)) == 4
    assert level("ABC", "A -> B; B -> C") < 4
    for schema, fs in some(60, "ABCD"):
        assert all(level_of_part(p, schema, fs) == 4 for p in ("AB", "BC", "CD"))


@proves("trick-fd-or-list", "ex-bcnf-zero", "ex-lists", "cse-2002-a-19")
def no_copies_from_arrows():
    """In a legal table of a BCNF schema two rows never agree in a determinant. Independent lists still repeat their values."""
    f = "A -> BC"
    for rows in tables("ABC", (0, 1), 4):
        if legal("ABC", rows, f):
            assert len({r[0] for r in rows}) == len(rows)
    assert any(legal("ABC", r, "AB -> C; C -> B") and len({x[2] for x in r}) < len(r) for r in tables("ABC", (0, 1), 3))  # 3NF: the determinant C repeats
    pairs = set(itertools.product(["C1"], ["Meera", "Kabir"], ["Korth", "Date"]))
    assert level("CTB", "") == 4 and len(pairs) == 4 and not any(says("CTB", pairs, x, y) for x, y in ("CT", "CB", "TB", "BT"))
    assert (3 * 2, 3 + 2) == (6, 5)
    key("cse-2002-a-19", "A")


# ─────────────────────────────────────────────────────────── 4  highest form
@proves("trick-worst-first", "ex-one-bad", "ex-all-three", "ex-hidden-key", "cse-2013-cs-55", "cse-2008-cs-69", "cse-2004-cs-50")
def lowest_rung():
    """The lowest rung over all arrows that hold is the form of the table; one missed key gives a wrong rung."""
    for schema, fs in some(120, "ABCD"):
        rungs = [rung(x, a, schema, fs) for x, y in projected(schema, schema, fs) for a in y - x]
        assert min(rungs, default=4) == level(schema, fs)
        given = [rung(x, a, schema, fs) for x, y in as_fds(fs) for a in y - x]
        assert min(given, default=4) >= level(schema, fs) and (level(schema, fs) == 1 or min(given, default=4) == level(schema, fs))
    s, f = "ABCDE", "AB -> C; C -> D; D -> B; D -> E"
    assert ks(s, f) == ["AB", "AC", "AD"] and level(s, f) == 1 and [rung(x, a, s, f) for x, a in (("AB", "C"), ("C", "D"), ("D", "B"), ("D", "E"))] == [4, 3, 3, 1]
    assert level(*table("ex-one-bad")) == 2 and level(*table("ex-all-three")) == 2
    s, f = table("ex-all-three")
    assert ks(s, f) == ["AB", "BD"] and rung("D", "A", s, f) == 3 and rung("C", "E", s, f) == 2
    s, f = "ABCD", "AB -> CD; C -> B; C -> D"
    assert ks(s, f) == ["AB", "AC"] and level(s, f) == 1
    f = "CH -> G; A -> BC; B -> CFH; E -> A; F -> EG"
    printed("cse-2013-cs-55", f)
    s = "ABCDEFGH"
    assert ks(s, f) == ["AD", "BD", "DE", "DF"] and rung("F", "G", s, f) == rung("A", "C", s, f) == 1
    pick("cse-2013-cs-55", {o: {"A": 1, "B": 2, "C": 3, "D": 4}[o] == level(s, f) for o in "ABCD"})
    # T title, A author, C catalog number, P publisher, Y year, R price
    book, coll = level("TACPYR", "TA -> C; C -> TAPY; PTY -> R"), level("TAC", "TA -> C; C -> TA")
    assert (book, coll) == (2, 4)
    pick("cse-2008-cs-69", dict(A=book == coll == 4, B=book == coll == 3, C=book == 2 and coll >= 3, D=book == coll == 2))
    # N name, C course, R roll, G grade
    n = level("NCRG", "NC -> G; RC -> G; N -> R; R -> N")
    pick("cse-2004-cs-50", dict(A=n == 2, B=n == 3, C=n == 4, D=False))


@proves("trick-above-old", "ex-better", "ex-no-gain", "ex-weakest-two", "cse-2016-1-cs-23")
def the_rung_above():
    """The weakest form that only the new design has is one above the old form, whenever the new design is better."""
    weakest = lambda old, new: next(n for n in range(1, 5) if new >= n > old)  # noqa: E731
    assert all(weakest(o, n) == o + 1 for o in range(1, 4) for n in range(o + 1, 5))
    s, f = "ABCD", "AB -> C; C -> D"
    assert level(s, f) == 2 and min(level_of_part(p, s, f) for p in ("ABC", "CD")) == 4 and weakest(2, 4) == 3
    assert level("ABC", "A -> B; B -> C") == 2 and all(level_of_part(p, "ABC", "A -> B; B -> C") == 4 for p in ("AB", "BC"))
    f = "AB -> C; B -> D"
    assert level("ABCD", f) == 1 and [level_of_part(p, "ABCD", f) for p in ("ABC", "ABD", "BD")] == [4, 1, 4]
    f = "AB -> C; C -> B"
    assert level("ABC", f) == 3 and three(["BC", "AC"], "ABC", f) == (True, False, True) and weakest(3, 4) == 4
    # V volume, N number, S start, E end, T title, Y year, P price
    s, f = "VNSETYP", "VNSE -> T; VN -> Y; VNSE -> P"
    old, new = level(s, f), min(level_of_part(p, s, f) for p in ("VNSETP", "VNY"))
    pick("cse-2016-1-cs-23", {o: "ABCD".index(o) + 1 == weakest(old, new) for o in "ABCD"})


@proves("trick-four-tables", "ex-nesting", "ex-all-prime", "ex-single-keys", "cse-2014-1-cs-30", "cse-2012-cs-2", "cse-2007-cs-62")
def one_table_for_each_ring():
    """The four tables have the forms 1NF, 2NF, 3NF, BCNF, so no form gives the next one. That they agree with a claim proves nothing."""
    assert [level(*t) for t in ALL4] == [1, 2, 3, 4]
    # A claim that all four keep and that is false: "at most two candidate keys".
    assert all(len(ks(*t)) <= 2 for t in ALL4) and len(ks("ABC", "A -> B; B -> C; C -> A")) == 3
    full = lambda s, f: all(not plus(part, s, f) & (set(s) - prime(s, f)) for k in keys(s, f) for a in k for part in [k - {a}] if part)  # noqa: E731
    hit = 0
    for schema, fs in some(400, "ABCD"):
        assert full(schema, fs) == (level(schema, fs) >= 2)  # "fully dependent on every key" is 2NF
        if all(len(k) == 1 for k in keys(schema, fs)) and level(schema, fs) >= 3:
            hit += 1
            assert level(schema, fs) == 4
    assert hit > 10
    assert prime("ABC", "AB -> C; C -> A") == set("ABC") and level("ABC", "AB -> C; C -> A") == 3
    s1 = all(level("AB", list(fs)) == 4 for n in range(3) for fs in itertools.combinations(as_fds("A -> B; B -> A"), n))
    s2 = follows("AB", "E", "ABCDE", "AB -> C; D -> E; E -> C")
    pick("cse-2014-1-cs-30", dict(A=s1 and not s2, B=s1 and s2, C=not s1 and s2, D=not s1 and not s2))
    pick("cse-2012-cs-2", dict(A=level(*ALL4[2]) == 4, B=full(*ALL4[1]) and level(*ALL4[1]) >= 3, C=True, D=False))  # C: level counts 4 as at least 3, by the definition
    # Transitively: key → X → a with X no superkey and a not in X.
    chain = lambda s, f: any(a in prime(s, f) for x, y in projected(s, s, f) for a in y - x if set(x) not in superkeys(s, f))  # noqa: E731
    assert chain(*ALL4[2]) and not any(chain(s, f) for s, f in some(150, "ABCD") if level(s, f) == 4)
    pick("cse-2007-cs-62", dict(A=not s1, B=False, C=not chain(*ALL4[2]), D=True))  # the false one is asked; B is trick-single-key


# ─────────────────────────────────────────────────────────────── 5  lossless
@proves("trick-intersect", "ex-share", "ex-far-key", "cse-2002-b-64-a", "cse-2001-a-23")
def the_test_for_two():
    """For two parts: lossless exactly when the closure of the shared columns covers a part. For three parts sharing is not enough."""
    subs = [word(c) for n in (2, 3) for c in itertools.combinations("ABCD", n)]
    twos = [(p, q) for p in subs for q in subs if set(p) | set(q) == set("ABCD") and p < q]
    for schema, fs in some(80, "ABCD"):
        for p, q in twos:
            got = plus(set(p) & set(q), schema, fs)
            assert lossless([p, q], schema, fs) == (set(p) <= got or set(q) <= got)
    assert not lossless(["AB", "BC", "CD"], "ABCD", "B -> C; D -> A")
    s, f = "ABCDE", "A -> B; B -> C; D -> E"
    assert plus("A", s, f) == set("ABC") and lossless(["ABC", "ADE"], s, f)
    assert lossless(["AB", "AC"], "ABC", "A -> B")
    s, f = "ABCDE", "C -> D; D -> E; AB -> C"
    assert plus("C", s, f) == set("CDE") and lossless(["ABC", "CDE"], s, f)
    f = "M -> O; NO -> P; P -> L; L -> MN"
    printed("cse-2002-b-64-a", f)
    key("cse-2002-b-64-a", "Yes" if lossless(["LMNP", "MO"], "LMNOP", f) else "No")
    a, b, _ = three(["AB", "CD"], "ABCD", "A -> B; C -> D")
    pick("cse-2001-a-23", dict(A=a and b, B=a and not b, C=b and not a, D=not a and not b))


@proves("trick-only-more", "ex-none", "cse-2005-cs-30")
def a_join_only_adds():
    """Cut and joined, every table comes back with at least its rows; equal in the lossless case, more in some lossy one."""
    more = 0
    for rows in tables("ABC", (0, 1), 4):
        again = back("ABC", rows, ["AB", "AC"])
        assert rows <= again
        more += rows < again
        if legal("ABC", rows, "A -> B"):
            assert again == rows
    assert more
    d = FIGS["ex-none"]
    assert d and len(back("ABCD", {(1, 1, 1, 1), (2, 2, 2, 2)}, ["AB", "CD"])) == 4
    r = {(1, 1, 1, 1), (1, 2, 2, 2)}
    s = back("ABCD", r, ["ABC", "AD"])
    pick("cse-2005-cs-30", dict(A=s < r, B=r | s == r, C=r < s, D=r & s == s))


F2021 = "PQ -> X; P -> YX; Q -> Y; Y -> ZW"


@proves("trick-no-key-part", "ex-chase-fails", "cse-2021-1-cs-33")
def some_part_needs_a_key():
    """Lossless always has a part that holds a candidate key; a part with a key does not make it lossless."""
    subs = [word(c) for n in (2, 3) for c in itertools.combinations("ABCD", n)]
    for schema, fs in some(150, "ABCD"):
        parts = rnd.sample(subs, 3)
        if set("".join(parts)) == set(schema) and lossless(parts, schema, fs):
            assert any(k <= set(p) for k in keys(schema, fs) for p in parts)
    f = "A -> B; A -> C"
    assert ks("ABC", f) == ["A"] and not lossless(["AC", "BC"], "ABC", f)
    s = "ABCD"
    assert ks(s, "B -> C; D -> A") == ["BD"] and not lossless(["AB", "BC", "CD"], s, "B -> C; D -> A")
    printed("cse-2021-1-cs-33", F2021)
    R = "PQSTXYZW"
    one, two = ["PQST", "PTX", "QY", "YZW"], ["PQS", "TX", "QY", "YZW"]
    assert plus("PQST", R, F2021) == set(R) and not any(plus(set("PQST") - {a}, R, F2021) == set(R) for a in "PQST")
    a, b = lossless(one, R, F2021), lossless(two, R, F2021)
    pick("cse-2021-1-cs-33", dict(A=a and not b, B=b and not a, C=a and b, D=not a and not b))


@proves("trick-merge", "ex-three", "ex-b-meets-b", "cse-1999-a-32")
def merge_two_and_two():
    """Merging safe pairs down to one part proves lossless; getting stuck proves nothing."""
    def merged(parts, schema, fs):
        parts = [frozenset(p) for p in parts]
        while len(parts) > 1:
            pair = next(((p, q) for p, q in itertools.combinations(parts, 2) if p & q and (p <= plus(p & q, schema, fs) or q <= plus(p & q, schema, fs))), None)
            if not pair:
                return False
            parts = [x for x in parts if x not in pair] + [pair[0] | pair[1]]
        return True
    subs = [word(c) for n in (2, 3) for c in itertools.combinations("ABCD", n)]
    for schema, fs in some(300, "ABCD"):
        parts = rnd.sample(subs, 3)
        if set("".join(parts)) == set(schema) and merged(parts, schema, fs):
            assert lossless(parts, schema, fs)
    s, f = "ABCD", "B -> C; CD -> B"  # stuck, and lossless all the same: only the chase decides
    assert lossless(["ABC", "ACD", "BD"], s, f) and not merged(["ABC", "ACD", "BD"], s, f)
    s, f = "ABCDE", "A -> B; B -> C; CD -> E; E -> C"  # two unknowns become one
    assert lossless(["AD", "AB", "BDE", "CE"], s, f)
    assert merged(["PQST", "PTX", "QY", "YZW"], "PQSTXYZW", F2021)
    assert lossless(["AB", "AC", "CD"], "ABCD", "A -> B; A -> C; C -> D")
    # the open example of the chase
    assert lossless(["AB", "BC", "AD"], "ABCD", "A -> B; B -> C")
    f = "S -> T; T -> U; U -> V; V -> S"
    printed("cse-1999-a-32", f)
    every = [word(c) for n in range(1, 5) for c in itertools.combinations("STUV", n)]
    forms = {min(level_of_part(p, "STUV", f), level_of_part(q, "STUV", f)) for p in every for q in every if set(p) & set(q) and set(p) | set(q) == set("STUV")}
    assert forms == {4}
    pick("cse-1999-a-32", dict(A=False, B=False, C=False, D=True))


# ────────────────────────────────────────────────────────────── 6  preserved
def walk(x, parts, schema, fs):
    """The bag that starts with X and picks up what each part can prove, round after round."""
    z = set(x)
    while True:
        new = z.union(*(plus(z & set(p), schema, fs) & set(p) for p in parts))
        if new == z:
            return z
        z = new


@proves("trick-inside-first", "ex-inside", "ex-around", "ex-lost", "it-2008-it-61", "cse-2002-b-64-b")
def tick_then_walk():
    """An arrow inside a part is kept; the walk agrees with the definition; an arrow in no part may be kept too."""
    subs = [word(c) for n in (2, 3) for c in itertools.combinations("ABCD", n)]
    around = 0
    for schema, fs in some(150, "ABCD"):
        parts = rnd.sample(subs, 2)
        gone = lost(parts, schema, fs)
        for x, y in as_fds(fs):
            assert (y <= walk(x, parts, schema, fs)) == ((x, y) not in gone)
            inside = any(x | y <= set(p) for p in parts)
            assert not (inside and (x, y) in gone)
            around += not inside and not y <= x and (x, y) not in gone
    assert around
    names = lambda parts, s, f: [word(x) + word(y) for x, y in lost(parts, s, f)]  # noqa: E731
    assert names(["AB", "ACD"], "ABCD", "A -> B; BC -> D") == ["BCD"] and follows("AC", "D", "ABCD", "A -> B; BC -> D")
    assert names(*split("ex-inside")) == [] and names(*split("ex-around")) == [] and names(*split("ex-lost")) == ["ABC"]
    f = "A -> B; B -> C; C -> D; D -> B"
    printed("it-2008-it-61", f)
    a, b, _ = three(["AB", "BC", "BD"], "ABCD", f)
    pick("it-2008-it-61", dict(A=a and b, B=a and not b, C=b and not a, D=not a and not b))
    f = "M -> O; NO -> P; P -> L; L -> MN"
    assert names(["LMNP", "MO"], "LMNOP", f) == ["NOP"] and BANK["cse-2002-b-64-b"]["answer"].startswith("No; NO → P")


@proves("trick-cheap-first", "ex-three-yes", "ex-lossy-kept", "ex-not-bcnf", "cse-2025-1-cs-37", "cse-2019-cs-32", "cse-2002-b-64-c")
def three_questions():
    """No answer follows from another: the three lamps are found in many mixtures. The options of the questions fall by the cheap ones."""
    seen = {three(*split(n)) for n in ("ex-three-yes", "ex-lossy-kept", "ex-not-bcnf")}
    assert seen == {(True, True, True), (False, True, True), (True, True, False)}
    assert three(["BC", "AC"], "ABC", "AB -> C; C -> B") == (True, False, True)
    assert three(["ABC", "CD"], "ABCD", "AB -> C; C -> D") == (True, True, True)
    assert level_of_part("ABC", "ABCD", "AB -> C; C -> B; A -> D") == 3
    # N name, C city, O owner
    f = "N -> C; N -> O"
    a, b, c = three(["NC", "NO"], "NCO", f)
    pick("cse-2025-1-cs-37", dict(A=level("NCO", f) != 4, B=c, C=a, D=level("NCO", f) < 3))
    f = "QR -> S; R -> P; S -> Q"
    printed("cse-2019-cs-32", f)
    a, b, c = three(["PR", "QRS"], "PQRS", f)
    pick("cse-2019-cs-32", dict(A=c and a and b, B=c and not (a and b), C=a and b and not c, D=not c and not (a and b)))
    f = "M -> O; NO -> P; P -> L; L -> MN"
    assert follows("MN", "P", "LMNOP", f)
    key("cse-2002-b-64-c", FORMS[min(level_of_part(p, "LMNOP", f) for p in ("LMNP", "MO"))])


# ────────────────────────────────────────────────────────── 7  decomposition
def cover(schema, fs):
    """A minimal cover: single right sides, no spare letter, no spare arrow."""
    f = list(dict.fromkeys((x, frozenset(a)) for x, y in as_fds(fs) for a in sorted(y - x)))
    for i, (x, y) in enumerate(f):
        for a in sorted(x):
            if len(f[i][0]) > 1 and follows(f[i][0] - {a}, y, schema, f):
                f[i] = (f[i][0] - {a}, y)
    f = list(dict.fromkeys(f))
    for arrow in list(f):
        rest = [g for g in f if g != arrow]
        if follows(*arrow, schema, rest):
            f = rest
    return f


def synthesis(schema, fs, first=True):
    f = cover(schema, fs) if first else as_fds(fs)
    made = list({x: frozenset(x).union(*(y for z, y in f if z == x)) for x, _ in f}.values())
    made = [t for i, t in enumerate(made) if not any(t < o or (t == o and j < i) for j, o in enumerate(made))]
    return made if any(k <= t for k in keys(schema, f) for t in made) else [*made, frozenset(keys(schema, f)[0])]


words = lambda parts: sorted(map(word, parts))  # noqa: E731


@proves("trick-count-left", "ex-cover-first", "ex-key-added", "ex-lies-inside")
def synthesis_always_works():
    """The four steps always give 3NF, lossless and preserving; the number of tables is counted from the left sides."""
    for schema, fs in some(120, "ABCD"):
        f, made = cover(schema, fs), synthesis(schema, fs)
        assert lossless(made, schema, fs) and not lost(made, schema, fs) and all(level_of_part(p, schema, fs) >= 3 for p in made)
        groups = {x: set(x).union(*(y for z, y in f if z == x)) for x, _ in f}
        kept = {frozenset(t) for t in groups.values() if not any(t < o for o in groups.values())}
        assert len(made) == len(kept) + (not any(k <= t for k in keys(schema, fs) for t in kept))
    assert words(synthesis("ABCDE", "A -> B; AB -> C; D -> E")) == ["ABC", "AD", "DE"]
    assert words(synthesis(*table("ex-cover-first"))) == ["AB", "BC"] and words(synthesis(*table("ex-cover-first"), first=False)) == ["ABC"]
    assert words(synthesis(*table("ex-key-added"))) == ["AB", "AC", "BD"]
    assert words(synthesis(*table("ex-lies-inside"))) == ["ABCD"] and level(*table("ex-lies-inside")) == 3


def best(schema, fs):
    """Every split into parts in BCNF that is lossless and preserving."""
    parts = [word(c) for n in range(2, len(schema) + 1) for c in itertools.combinations(schema, n)]
    parts = [p for p in parts if level_of_part(p, schema, fs) == 4]
    return [s for n in range(1, 4) for s in itertools.combinations(parts, n) if set("".join(s)) == set(schema) and lossless(s, schema, fs) and not lost(s, schema, fs)]


@proves("trick-way-back", "ex-one-cut", "ex-two-cuts", "ex-price", "cse-2001-a-48")
def back_into_the_key():
    """An arrow from a non-key back into the key leaves no split with all three; from a key it is harmless."""
    for f in ("AB -> C; C -> B", "AB -> C; C -> A"):
        assert not best("ABC", f)
    assert level("AB", "A -> B; B -> A") == 4 and best("ABC", "A -> B; B -> A; B -> C")
    s, f = "ABCDE", "AB -> CDE; C -> D; D -> E"
    assert plus("C", s, f) == set("CDE") and three(["DE", "CD", "ABC"], s, f) == (True, True, True)
    assert three(["CD", "ABC"], *table("ex-one-cut")) == (True, True, True)
    s, f = table("ex-two-cuts")
    assert three(["AB", "CD", "ACE"], s, f) == (True, True, True) and ks(s, f) == ["ACE"] and not three(["AB", "CD"], "ABCD", f)[0]
    s, f = table("ex-price")
    assert three(["AD", "BCD"], s, f) == (True, False, True) and [word(x) for x, _ in lost(["AD", "BCD"], s, f)] == ["ABC"]
    lists = {o: re.sub(r"\\to", "->", t.replace("$", "")).replace(",", ";") for o, t in options("cse-2001-a-48").items()}
    pick("cse-2001-a-48", {o: not best("ABCD", f) for o, f in lists.items()})


@proves("trick-one-table", "ex-possible", "ex-2nf-always", "ex-both-orders", "cse-2026-1-cs-21", "cse-2022-cs-4", "cse-2005-cs-29", "cse-1998-a-34", "cse-1994-a-3-6")
def the_table_that_refuses():
    """AB → C, C → B: in 3NF, all prime, not BCNF, and no split has all three properties. Other tables do have one."""
    f = "AB -> C; C -> B"
    assert level("ABC", f) == 3 and prime("ABC", f) == set("ABC") and not best("ABC", f)
    bcnf_keeps = bool(best("ABC", f))
    assert best("ABC", "A -> B; B -> C") and three(["AB", "BC"], "ABC", "A -> B; B -> C") == (True, True, True)  # "sometimes" is right
    g = "A -> B; C -> B"
    assert [three(p, "ABC", g) for p in (["AB", "AC"], ["BC", "AC"], ["AB", "BC", "AC"])] == [(True, False, True), (True, False, True), (True, True, True)]
    assert words(synthesis("ABC", g)) == ["AB", "AC", "BC"]
    # 3NF always, proved on random lists in synthesis_always_works; what is in 3NF is in 2NF and in 1NF.
    key("cse-2026-1-cs-21", ", ".join(o for o, ok in dict(A=True, B=True, C=not bcnf_keeps, D=False).items() if ok))
    pick("cse-2022-cs-4", dict(A=level("AB", "A -> B") == 4, B=level("ABC", f) == 4, C=bool(set("AB") - prime("AB", "")), D=bcnf_keeps))
    pick("cse-2005-cs-29", dict(A=False, B=False, C=not bcnf_keeps, D=False))
    key("cse-1998-a-34", "D")  # the highest form that every table reaches without losing rows or rules
    key("cse-1994-a-3-6", str(bcnf_keeps))


# ─────────────────────────────────────────────────────────── 8  multivalued
SMALL = [r for r in tables("ABC", (0, 1), 5) if r]


def always(given, claim):
    return all(claim(r) for r in SMALL if given(r))


@proves("trick-down-not-up", "ex-fd-mvd", "ex-missing", "ex-new-column", "it-2007-cs-67")
def from_one_head_to_two():
    """On every small table an FD is an MVD, with its complement; an MVD alone gives no FD."""
    fd = lambda y: lambda r: says("ABC", r, "A", y)  # noqa: E731
    mv = lambda y: lambda r: mvd("ABC", r, "A", y)  # noqa: E731
    both = lambda p, q: lambda r: p(r) and q(r)  # noqa: E731
    assert always(fd("B"), mv("B")) and always(mv("B"), mv("C")) and always(fd("B"), mv("C"))
    assert not always(mv("B"), fd("B")) and not always(mv("B"), lambda r: says("ABC", r, "A", "B") or says("ABC", r, "A", "C"))
    assert always(both(fd("B"), mv("C")), fd("B"))  # an FD that is given stays
    # An MVD is exactly a lossless cut.
    assert all(mvd("ABC", r, "A", "B") == (back("ABC", r, ["AB", "AC"]) == r) for r in SMALL)
    r = {(1, 2, 7), (1, 3, 8), (1, 2, 8)}
    assert [x for x in itertools.product((1,), (2, 3), (7, 8)) if mvd("ABC", r | {x}, "A", "B")] == [(1, 3, 7)]
    uses = {("C1", t, b) for t in ("Meera", "Kabir") for b in ("Korth", "Date")}
    room = {(c, t, b, "r" + t) for c, t, b in uses}
    assert mvd("CTB", uses, "C", "T") and not mvd("CTBR", room, "C", "T") and mvd("CTBR", room, "C", "TR")
    valid = [always(both(fd("B"), mv("C")), fd("BC")), always(both(fd("B"), fd("C")), mv("BC")), always(mv("BC"), both(fd("B"), fd("C"))), always(fd("BC"), both(mv("B"), mv("C")))]
    assert valid == [False, True, False, True]
    pick("it-2007-cs-67", {o: int(t) == sum(valid) for o, t in options("it-2007-cs-67").items()})


@proves("trick-times-plus", "ex-count", "ex-5nf", "ex-pair-means")
def multiply_or_add():
    """Independent lists: m · n rows in one table, m + n in two. Where the pairs mean something the cut is lossy."""
    for m, n in itertools.product(range(1, 6), repeat=2):
        rows = set(itertools.product([1], range(m), range(n)))
        assert mvd("ABC", rows, "A", "B") and (len(rows), len({r[:2] for r in rows}) + len({(r[0], r[2]) for r in rows})) == (m * n, m + n)
    d = FIGS["ex-count"]
    assert (d["m"] * d["n"], d["m"] + d["n"]) == (9, 6) and 4 * 5 + 2 * 3 == 26 and (4 + 2) + (5 + 3) == 14
    meant = {(1, 0, 0), (1, 1, 1)}
    assert back("ABC", meant, ["AB", "AC"]) > meant
    supply = {("S1", "P1", "J2"), ("S1", "P2", "J1"), ("S2", "P1", "J1")}
    assert back("ABC", supply, ["AB", "BC", "AC"]) - supply == {("S1", "P1", "J1")}
    whole = supply | {("S1", "P1", "J1")}
    assert back("ABC", whole, ["AB", "BC", "AC"]) == whole and not any(back("ABC", whole, p) == whole for p in (["AB", "BC"], ["AB", "AC"], ["BC", "AC"]))
    assert level("SCG", "SC -> G") == 4


# ─────────────────────────────────────────────────────────────── 9  practice
@proves("trick-one-or-many", "ex-rides", "ex-exam", "ex-history")
def ask_both_ways():
    """The arrow stands exactly where the answer is at most one; one exception breaks it."""
    copies = {("k1", "i1"), ("k2", "i1"), ("k3", "i2")}
    assert says("KI", copies, "K", "I") and not says("KI", copies, "I", "K") and not says("KI", copies | {("k1", "i2")}, "K", "I")
    # R ride, D driver, C car, F fare
    assert words(synthesis("RDCF", "R -> DF; D -> C")) == ["CD", "DFR"]
    # P paper, S slot, H hall, T seats
    s, f = "PSHT", "P -> S; SH -> P; H -> T"
    made = words(synthesis(s, f))
    assert made == ["HPS", "HT"] and level_of_part("HPS", s, f) == 3 and [word(x) for x, _ in lost(["PS", "PH", "HT"], s, f)] == ["HS"]
    # V visit, P patient, D doctor, Y day, N name, F phone, R room
    assert words(synthesis("VPDYNFR", "V -> PDY; P -> NF; D -> R")) == ["DPVY", "DR", "FNP"]
    lived = {(1, 2024, "A1"), (1, 2025, "B2")}
    assert not says("RYM", lived, "R", "M") and says("RYM", lived, "RY", "M")


@proves("trick-gain-loss", "ex-mix-read", "ex-mix-write", "ex-keep-right")
def the_crossing_point():
    """Loss over gain plus loss is where both designs cost the same; if a read gains nothing, the copy never pays."""
    cost = lambda s, r, w: s * r + (1 - s) * w  # noqa: E731
    for r1, r2, w1, w2 in itertools.product(range(1, 9), range(1, 9), range(1, 9), range(1, 15)):
        if w2 > w1 and r1 > r2:
            s = Fraction(w2 - w1, (r1 - r2) + (w2 - w1))
            assert cost(s, r1, w1) == cost(s, r2, w2)
            up, down = (s + 1) / 2, s / 2
            assert cost(up, r2, w2) < cost(up, r1, w1) and cost(down, r2, w2) > cost(down, r1, w1)
        elif w2 > w1:
            assert all(cost(Fraction(i, 10), r2, w2) >= cost(Fraction(i, 10), r1, w1) for i in range(11))
    def shown(name):
        d = FIGS[name]
        s = Fraction(d["share"], 100)
        return float(cost(s, d["reads"][0], d["writes"][0])), float(cost(s, d["reads"][1], d["writes"][1]))
    assert shown("ex-mix-read") == (4.4, 2.8) and shown("ex-mix-write") == (3.2, 5.0)
    assert Fraction(12, 4 + 12) == Fraction(9, 3 + 9) == Fraction(3, 4) and (FIGS["mix"]["reads"], FIGS["mix"]["writes"]) == ([6, 2], [2, 14])


finish("08-normal-forms")
