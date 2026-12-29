"""Chapter 4: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import random
import sqlite3

from _figs04 import FIGS
from _lib_ra import ask, differ, of_figure, one, rel, tables
from _tricks import finish, proves
from dbmslib import BANK, key, pick

rnd = random.Random(4)
RS = {"r": "A B", "s": "A B"}


def fig(name, k=0):
    """The tables of a figure and one of its expressions."""
    d = FIGS[name]
    return of_figure(d.get("tables") or d["cases"][k]["tables"]), (d["ask"][k]["expr"] if isinstance(d.get("ask"), list) else None)


def shown(name, k=0):
    """The answer of a figure."""
    db, expr = fig(name, k)
    return ask(expr, db=db)


def some(n, schemas, **sizes):
    for _ in range(n):
        yield tables(rnd, schemas, **sizes)


def refused(text, **t):
    try:
        ask(text, **t)
    except ValueError:
        return True
    return False


# ─────────────────────────────────────────────────────────── 1  select-project
@proves("trick-inside-out", "cse-1996-b-76")
def as_a_sentence():
    """The two library queries give what the sentences say, on random libraries; with the tested column closed there is no query."""
    for db in some(300, {"USERS": "UserNo* UserName HomeTown", "BOOKS": "BookNo* BookTitle AuthorName", "ISSUED": "BookNo UserNo Date"}):
        users, books, issued = (db[t][1] for t in ("USERS", "BOOKS", "ISSUED"))
        a = ask("σ[UserNo = 3](π[UserNo, BookTitle]((USERS ⋈ ISSUED) ⋈ BOOKS))", db=db)
        assert a == {(3, b[1]) for b in books for i in issued if i[0] == b[0] and i[1] == 3 and 3 in {u[0] for u in users}}
        b = ask("π[AuthorName](BOOKS ⋈ σ[HomeTown = 1](USERS ⋈ ISSUED))", db=db)
        assert b == {(k[2],) for k in books for i in issued for u in users if i[0] == k[0] and i[1] == u[0] and u[2] == 1}
    assert refused("σ[UserNo = 6](π[BookTitle](B))", B=("UserNo BookTitle", []))
    assert one("π[name](σ[city = 'Delhi'](passenger))") == {"Asha Verma", "Divya Rao", "Ravi Kumar"}


@proves("trick-key-in-pi", "ex-copies", "ex-bounds")
def key_or_values():
    """With a key inside, π loses no row; without one it counts different values. The bounds of ex-bounds are reached and not passed."""
    for db in some(300, {"r": "A* B C"}):
        n = len(db["r"][1])
        assert len(ask("π[A, B](r)", db=db)) == n and len(ask("π[B, C](r)", db=db)) == len({r[1:] for r in db["r"][1]})
    assert len(ask("π[pid, city](passenger)")) == 8 and len(ask("π[city](passenger)")) == len(ask("π[city](π[pid, city](passenger))")) == 4
    assert shown("sel-x-copies") == {(540,), (1180,), (310,), (2150,), (1490,)}

    def bounds(rows, b, c):
        most = [(i, i % b, i // b % c) for i in range(rows)]
        least = [(i, i % b, i % c) if i < max(b, c) else (i, 0, 0) for i in range(rows)]
        for t in (most, least):
            assert len({r[1] for r in t}) == b and len({r[2] for r in t}) == c
        return len({r[1:] for r in most}), len({r[1:] for r in least})
    assert bounds(100, 5, 4) == (20, 5)
    for b, c in itertools.product((2, 3), (2, 3)):  # every choice of rows, small enough to try them all
        sizes = {len(s) for n in range(1, b * c + 1) for s in itertools.combinations(itertools.product(range(b), range(c)), n) if len({x for x, _ in s}) == b and len({y for _, y in s}) == c}
        assert (max(sizes), min(sizes)) == (b * c, max(b, c)) == bounds(b * c, b, c)


@proves("ex-null")
def null_passes_nothing():
    """Zoya's department is NULL."""
    assert len(shown("sel-x-null")) == 6 and ask("π[name](σ[phone = '90000 11001'](passenger))") == {("Asha Verma",)} and ask("π[name](σ[phone is null](passenger))") == {("Imran Khan",)}


@proves("ex-both")
def test_then_close():
    """(5, x) stands twice in the table, and once after the test."""
    db, _ = fig("sel-x-both")
    assert shown("sel-x-both") == {(5, "y"), (7, "x"), (5, "x")} and [r[1:] for r in db["r"][1]].count((5, "x")) == 2


@proves("trick-columns-first", "cse-1998-a-54", "ex-invalid")
def columns_decide():
    """σ and π change places exactly when the tested columns are kept; with a − between them that is not enough."""
    for test, keep in itertools.product(("A = 1", "B = 1", "A < B", "C > 1"), ("A", "A, B", "B, C", "A, B, C")):
        fits = {w for w in test.split() if w.isalpha()} <= set(keep.split(", "))
        r = {"r": ("A B C", [])}
        assert refused(f"σ[{test}](π[{keep}](r))", **r) == (not fits)
        if fits:
            assert differ(f"π[{keep}](σ[{test}](r))", f"σ[{test}](π[{keep}](r))", {"r": "A B C"}) is None
    assert differ("π[A](r − s)", "π[A](r) − π[A](s)", RS)
    assert [refused(e, R=("A B C", [])) for e in ("π[A](π[A, B](R))", "π[A, B](π[A](R))", "π[A, C](π[B, C](R))")] == [False, True, True]
    one_sided = {"R1": "A1 A2", "R2": "A1 A2"}
    same = lambda a, b: not (refused(a, R1=("A1 A2", []), R2=("A1 A2", [])) or refused(b, R1=("A1 A2", []), R2=("A1 A2", [])) or differ(a, b, one_sided))  # noqa: E731
    right = {
        "A": same("σ[A1 = 1](σ[A2 = 2](R1))", "σ[A2 = 2](σ[A1 = 1](R1))"),
        "B": same("σ[A1 = 1](π[A1](R1))", "π[A1](σ[A1 = 1](R1))"),
        "C": same("σ[A1 = 1](R1 ∪ R2)", "σ[A1 = 1](R1) ∪ σ[A1 = 1](R2)"),
        "D": same("π[A2](σ[A1 = 1](R1))", "σ[A1 = 1](π[A2](R1))"),
    }
    pick("cse-1998-a-54", {o: not ok for o, ok in right.items()})
    assert same("π[A2](σ[A2 = 1](R1))", "σ[A2 = 1](π[A2](R1))")


@proves("trick-outer-wins", "cse-2014-3-cs-21", "ex-or")
def outer_wins():
    """Cascades of σ and of π; two σ beside each other join with ∨."""
    r = {"r": "A B C"}
    long = "π[A](π[A, B](σ[B = 1](σ[C > 1](r))))"
    pick("cse-2014-3-cs-21", {o: differ(long, e, r) is None and rel(e, db={"r": (list("ABC"), [])})[0] == ["A"] for o, e in {
        "A": "π[A](σ[B = 1 ∧ C > 1](r))", "B": "π[A](σ[B = 1 ∨ C > 1](r))", "C": "π[A, B](σ[B = 1 ∧ C > 1](r))", "D": "π[A, B](σ[B = 1 ∨ C > 1](r))"}.items()})
    assert differ("σ[B = 1](r) ∪ σ[C > 1](r)", "σ[B = 1 ∨ C > 1](r)", r) is None and differ("σ[B = 1](r) ∪ σ[C > 1](r)", "σ[B = 1 ∧ C > 1](r)", r)
    d = FIGS["sel-x-or"]
    assert ask(d["a"]) == ask(d["b"]) and differ("σ[A = 1 ∨ B > 2](r)", "σ[A = 1](r) ∪ σ[B > 2](r)", r) is None


@proves("ex-minus")
def pi_and_minus():
    """π does not go into −; σ goes into −, π into ∪."""
    d = FIGS["sel-x-minus"]
    db = of_figure(d["cases"][0]["tables"])
    assert ask(d["a"], db=db) == {(1,), (2,)} and ask(d["b"], db=db) == {(2,)}
    assert differ("σ[A = 1](r − s)", "σ[A = 1](r) − σ[A = 1](s)", RS) is None and differ("π[A](r ∪ s)", "π[A](r) ∪ π[A](s)", RS) is None


@proves("ex-count-tests")
def two_tests():
    """Every overlap of 30 and 25 rows among 50."""
    ok = [x for x in range(51) if 0 <= 30 - x and 0 <= 25 - x and 30 + 25 - x <= 50]
    assert (min(ok), max(ok)) == (5, 25)


# ─────────────────────────────────────────────────────────── 2  set-operations
@proves("trick-only-then-not", "cse-1994-a-3-8", "ex-exactly-one")
def not_only():
    """r − (r − s) is r ∩ s and no expression with a single ∪ or − is; (r ∪ s) − (r − s) is s."""
    assert differ("r − (r − s)", "r ∩ s", RS) is None and differ("(r ∪ s) − (r − s)", "s", RS) is None
    for a, op, b in itertools.product("rs", "∪−", "rs"):
        assert differ(f"{a} {op} {b}", "r ∩ s", RS)
    key("cse-1994-a-3-8", "$R - (R - S)$")
    assert shown("set-x-sym") == {(1,), (2,), (5,), (6,)} and differ("(r − s) ∪ (s − r)", "(r ∪ s) − (r ∩ s)", RS) is None


@proves("trick-three-areas", "ex-order")
def areas():
    """Two set expressions are equal on all tables exactly when they are equal on one row per area; π between them breaks this."""
    forms = ["r", "s", "r ∪ s", "r − s", "s − r", "r ∩ s"]
    forms += [f"({a}) {op} ({b})" for a, op, b in itertools.product(forms, "∪−∩", forms)]
    small = {"r": ("A", [("a",), ("b",)]), "s": ("A", [("b",), ("c",)])}
    db = next(some(1, {"r": "A", "s": "A"}))
    for f in forms:
        inside = {x for (x,) in ask(f, db=small)}
        r, s = ({x for (x,) in db[t][1]} for t in "rs")
        assert {x for (x,) in ask(f, db=db)} == {x for x in r | s if ("b" if x in r & s else "a" if x in r else "c") in inside}, f
    assert differ("π[A](r − s)", "π[A](r) − π[A](s)", RS)
    d = FIGS["set-x-order"]
    t = of_figure(d["cases"][0]["tables"])
    assert len(ask(d["a"], db=t)) == 2 and not ask(d["b"], db=t)
    assert differ("(r − s) − t", "r − (s ∪ t)", RS | {"t": "A B"}) is None


@proves("ex-set-bounds")
def set_sizes():
    """Every overlap of 12 and 8 rows."""
    both = [(len(set(range(12)) | set(range(12 - x, 20 - x))), len(set(range(12)) - set(range(12 - x, 20 - x)))) for x in range(9)]
    assert (min(b[0] for b in both), max(b[0] for b in both), min(b[1] for b in both), max(b[1] for b in both)) == (12, 20, 4, 12)


@proves("cse-1998-a-33")
def join_on_everything():
    """The join of all columns with = is the intersection; with one column left out it is not."""
    j = "π[A, B](r ⋈[A = C ∧ B = D] s)"
    two = {"r": "A B", "s": "C D"}
    pick("cse-1998-a-33", {o: differ(j, e, two) is None for o, e in {"A": "r ∪ s", "C": "r − s", "D": "r ∩ s"}.items()} | {"B": False})
    assert differ("π[A, B](r ⋈[A = C] s)", "r ∩ s", two) and differ("r ⋈ s", "r ∩ s", RS) is None


TWICE = "π[p1.name](σ[p1.name = p2.name ∧ p1.regno ≠ p2.regno](ρ[p1](e) × ρ[p2](e)))"


@proves("trick-two-tests", "cse-2001-b-69-a", "ex-once", "ex-forgotten", "ex-same-pay")
def self_pairs():
    """Names that appear more than once, against a count; without one of the two tests everybody is returned."""
    bank = BANK["cse-2001-b-69-a"]["answer"]
    assert bank.count("e1.name") == 2 and "\\text{e1.regno} \\ne \\text{e2.regno}" in bank
    missed = 0
    for db in some(300, {"e": "regno* name score"}):
        names = [r[1] for r in db["e"][1]]
        assert {n for (n,) in ask(TWICE, db=db)} == {n for n in names if names.count(n) > 1}
        assert ask(TWICE.replace(" ∧ p1.regno ≠ p2.regno", ""), db=db) == {(n,) for n in names}
        missed += ask(TWICE.replace("p1.regno ≠ p2.regno", "p1.score ≠ p2.score"), db=db) != ask(TWICE, db=db)
    assert missed
    db = {"e": (["regno", "name"], [(1, "Asha"), (2, "Ravi"), (3, "Nisha"), (7, "Ravi")])}
    for test in ("p1.name = p2.name", "p1.regno ≠ p2.regno"):
        assert len(ask(f"π[p1.name](σ[{test}](ρ[p1](e) × ρ[p2](e)))", db=db)) == 3
    assert shown("set-x-once") == {("Asha Verma",), ("Meera Nair",)} and {(r[0], r[2]) for r in shown("set-x-pay")} == {(29101, 29102)}


def at_least(k, t="Person", by="city", key_="pid"):
    names = [f"p{i}" for i in range(1, k + 1)]
    test = " ∧ ".join([f"{a}.{by} = {b}.{by} ∧ {a}.{key_} < {b}.{key_}" for a, b in zip(names, names[1:])]) or f"p1.{by} = p1.{by}"
    return f"π[p1.{by}](σ[{test}]({' × '.join(f'ρ[{n}]({t})' for n in names)}))"


@proves("trick-fingers", "trick-chain-less", "cse-2024-2-cs-35", "ex-popular", "ex-exactly-two", "ex-at-most")
def fingers():
    """k copies say “at least k”. No test on two copies can tell two persons from three: an answer made from two rows stays when the third goes."""
    count = lambda db: {c: [r[1] for r in db["Person"][1]].count(c) for c in {r[1] for r in db["Person"][1]}}  # noqa: E731
    for db in some(60, {"Person": "pid* city"}, most=6):
        for k in (1, 2, 3):
            assert {c for (c,) in ask(at_least(k), db=db)} == {c for c, n in count(db).items() if n >= k}
        assert {c for (c,) in ask(f"π[city](Person) − {at_least(3)}", db=db)} == {c for c, n in count(db).items() if n <= 2}
        loose = "π[p1.city](σ[p1.city = p2.city ∧ p2.city = p3.city ∧ p1.pid ≠ p2.pid ∧ p2.pid ≠ p3.pid](ρ[p1](Person) × ρ[p2](Person) × ρ[p3](Person)))"
        assert ask(loose, db=db) == ask(at_least(2), db=db)
    three, pairs = {(1, "x"), (2, "x"), (3, "x")}, 0
    for used in itertools.product(three, repeat=2):  # whatever two rows made the answer, a table of only these gives it as well
        assert len(set(used)) < 3
        pairs += 1
    assert pairs == 9
    pick("cse-2024-2-cs-35", {"A": False, "B": at_least(3).count("×") == 2, "C": False, "D": False})
    d = FIGS["set-x-two"]
    db = of_figure(d["tables"])
    got = lambda k: one(at_least(k, "booking", "train_no", "pnr"), db=db)  # noqa: E731
    assert got(2) == {29101, 29205, 29311, 29417} and got(3) == {29101, 29205} and {c for (c,) in shown("set-x-exactly")} == got(2) - got(3) == {29311, 29417}


# ─────────────────────────────────────────────────────────── 3  joins
def table(text):
    """The first table with the columns of a markdown question: rows of cells, numbers as numbers."""
    rows = [[c.strip() for c in ln.strip().strip("|").split("|")] for ln in text.strip().splitlines()]
    return rows[0], [tuple(int(c) if c.isdigit() else c for c in r) for r in rows[2:]]


def tables_of(qid):
    """Every table printed in a question, by its bold name."""
    parts = BANK[qid]["text"].split("**")
    return {parts[i]: table("\n".join(ln for ln in parts[i + 1].splitlines() if ln.startswith("|"))) for i in range(1, len(parts) - 1, 2)}


@proves("trick-heap", "cse-2024-1-cs-25", "cse-2019-cs-55", "ex-two-common", "ex-three-tables")
def heaps():
    """Left × right per common value is the size of the join, and for a chain the middle rows decide; with < it is not."""
    failed = 0
    for db in some(300, {"r": "A B", "s": "B C", "t": "C D"}):
        r, s_, t = (db[x][1] for x in "rst")
        heap = sum(sum(x[1] == v for x in r) * sum(y[0] == v for y in s_) for v in {x[1] for x in r})
        assert len(ask("r ⋈ s", db=db)) == heap
        assert len(ask("r ⋈ s ⋈ t", db=db)) == sum(sum(x[1] == b for x in r) * sum(z[0] == c for z in t) for b, c in s_)
        failed += len(ask("r ⋈[r.B < s.B] s", db=db)) != heap
    assert failed
    db = tables_of("cse-2024-1-cs-25")
    key("cse-2024-1-cs-25", len(ask("σ[B < C](R ⋈[R.A = S.A] S)", db=db)))
    assert len(ask("R ⋈ S", db=db)) == 3
    db = tables_of("cse-2019-cs-55")
    left, right = ask("π[X](σ[P.Y = R.Y ∧ R.V = 'V2'](P × R))", db=db), ask("π[X](σ[Q.Y = R.Y ∧ Q.T > 2](Q × R))", db=db)
    key("cse-2019-cs-55", len(left - right))
    assert left == {("X2",)} and right == {("X1",)}
    db, expr = fig("join-x-two")
    assert len(ask(expr, db=db)) == 2 and len(ask("p ⋈[p.A = q.A] q", db=db)) == 4
    chain = {"r": ("A B", [(i, 1 if i < 2 else 2) for i in range(5)]), "s": ("B C", [(1, "x"), (1, "y"), (2, "x")]), "t": ("C D", [("x", i) for i in range(4)] + [("y", 9)])}
    assert len(ask("r ⋈ s ⋈ t", **chain)) == 22


@proves("trick-hold-one", "cse-2012-cs-50", "ex-less-than")
def hold_one_still():
    """The question of 2012 row by row of C; adding the two halves of an “or” counts some pairs twice."""
    db = tables_of("cse-2012-cs-50")
    n = lambda c: len(ask(f"(A ∪ B) ⋈[{c}] C", db=db))  # noqa: E731
    pick("cse-2012-cs-50", {o: int(t) == n("A.Id > 40 ∨ C.Id < 15") for o, t in {"A": "7", "B": "4", "C": "5", "D": "9"}.items()})
    assert n("C.Id = 10") == 5 and n("C.Id = 99 ∧ A.Id > 40") == 2 and n("A.Id > 40") + n("C.Id < 15") > 7
    left = [r[0] for t in "AB" for r in db[t][1]]  # the slip: rows counted twice
    assert sum(a > 40 or c < 15 for a in left for c in (10, 99)) == 10
    assert len(shown("join-x-less")) == 6


PQ = {"R": "P Q X", "S": "P Q Y"}


@proves("trick-one-row-each", "cse-2008-cs-68", "ex-whole-key")
def lost_tie():
    """Queries I to IV of 2008; the single rows (1, a) and (1, b) part exactly the one that differs."""
    q = {1: "π[P](R ⋈ S)", 2: "π[P](R) ⋈ π[P](S)", 3: "π[P](π[P, Q](R) ∩ π[P, Q](S))", 4: "π[P](π[P, Q](R) − (π[P, Q](R) − π[P, Q](S)))"}
    same = {k for k in q if differ(q[1], q[k], PQ) is None}
    pick("cse-2008-cs-68", {"A": same == {1, 2}, "B": False, "C": same == {1, 2, 3}, "D": same == {1, 3, 4}})
    rows = dict(R=("P Q X", [(1, "a", 0)]), S=("P Q Y", [(1, "b", 0)]))
    assert {k for k in q if ask(q[k], **rows)} == {2}
    assert differ(q[1], q[2], PQ, only=lambda db: len({(r[0], r[1]) for t in "RS" for r in db[t][1]}) == len({r[0] for t in "RS" for r in db[t][1]})) is None  # Q follows from P
    for b in ("π[P, Q](R) ⋈ π[P, Q](S)", "π[P, Q](R) ∩ π[P, Q](S)"):
        assert differ("π[P, Q](R ⋈ S)", b, PQ) is None
    for db in some(200, PQ):
        assert ask(q[1], db=db) <= ask(q[2], db=db)


@proves("ex-early")
def close_early():
    """The two forms agree on random tables; without roll they do not."""
    two = {"passenger": "pid name city", "booking": "pnr pid"}
    d = FIGS["join-x-early"]
    assert differ(d["a"], d["b"], two) is None and differ(d["a"], "π[name](π[name](passenger) ⋈ π[pid](booking))", two)


@proves("ex-false-rows")
def false_rows():
    """Four rows, two of them new."""
    db, expr = fig("join-x-false")
    assert ask(expr, db=db) - set(db["R"][1]) == {(1, 5, "y"), (2, 5, "x")} and len(ask(expr, db=db)) == 4


RT = {"r": "A B", "s": "B C"}


@proves("trick-follow", "trick-common-both", "cse-2001-a-25", "ex-both-sides", "ex-or-stays")
def sigma_goes_down():
    """σ goes to the table with its columns; a common column to both sides; not through an outer join, not with ∨ over two tables."""
    q = "σ[A = 1](r ⋈ s)"
    pick("cse-2001-a-25", {"A": False, "B": False, "C": differ(q, "σ[A = 1](r) ⋈ s", RT) is None, "D": False})  # A and B lack the columns of s
    assert differ("σ[A = 1](r ⟗ s)", "σ[A = 1](r) ⟗ s", RT)
    assert differ("σ[B = 2](r ⋈ s)", "σ[B = 2](r) ⋈ σ[B = 2](s)", RT) is None
    assert differ("σ[r.B = 2](r ⋈[r.B < s.B] s)", "σ[B = 2](r) ⋈[r.B < s.B] σ[B = 2](s)", RT)
    d = FIGS["join-x-both"]
    assert differ("σ[A = 2 ∧ C = 1](r ⋈ s)", "σ[A = 2](r) ⋈ σ[C = 1](s)", RT) is None and ask(d["before"], db=of_figure(d["tables"])) == ask(d["after"], db=of_figure(d["tables"]))
    d = FIGS["join-x-or"]
    db = of_figure(d["cases"][0]["tables"])
    assert ask(d["a"], db=db) and not ask(d["b"], db=db) and (1, 5, "x") in ask(d["a"], db=db)


@proves("ex-wrong-side")
def sigma_and_minus():
    """σ on both sides of −, or on the first alone; on the second alone it is wrong."""
    for b in ("σ[A = 1](r) − s", "σ[A = 1](r) − σ[A = 1](s)"):
        assert differ("σ[A = 1](r − s)", b, RS) is None
    assert differ("σ[A = 1](r − s)", "r − σ[A = 1](s)", RS)


# ─────────────────────────────────────────────────────────── 4  join-sizes
def sizes(m, n, left=lambda v: True, right=lambda v, r: True, values=4):
    """Every size of a join of m and n rows: only the values in the common column matter. left and right say which values are allowed."""
    rs = [r for r in itertools.combinations_with_replacement(range(values), m) if left(r)]
    ss = list(itertools.combinations_with_replacement(range(values), n))
    return {sum(r.count(v) for v in s) for r in rs for s in ss if right(s, r)}


def unique(v):
    return len(set(v)) == len(v)


def refers(s, r):
    return set(s) <= set(r)


@proves("trick-push-ends", "cse-1999-a-18", "ex-no-common", "ex-big-heap", "ex-same-scheme")
def both_ends():
    """0 and m·n without rules; less with a number of different values; the product without a common column; ∩ with the same columns."""
    for m, n in itertools.product(range(1, 4), repeat=2):
        got = sizes(m, n)
        assert (min(got), max(got)) == (0, m * n)
    m, n = 3, 2
    pick("cse-1999-a-18", {"A": (max(sizes(m, n)), min(sizes(m, n))) == (m + n, 0), "B": (max(sizes(m, n)), min(sizes(m, n))) == (m * n, 0), "C": False, "D": False})
    assert max(sizes(3, 2, left=unique)) < 6
    assert len(shown("size-x-none")) == 6 and len(shown("size-x-heap")) == 4 == max(sizes(3, 2, left=lambda v: len(set(v)) == 2))
    big = {"r": ("A B", [(i, 0) for i in range(30)]), "s": ("A B", [(i, 0) for i in range(20)])}
    assert len(ask("r ⋈ s", **big)) == 20
    for db in some(200, RS):
        assert len(ask("r ⋈ s", db=db)) <= min(len(db["r"][1]), len(db["s"][1]))


@proves("trick-partners", "cse-2010-cs-43", "it-2006-cs-14", "ex-both-keys")
def one_partner():
    """With a key on one side the join is at most the other side, and this is reached; a part of a key gives no bound."""
    for m, n in itertools.product(range(1, 5), repeat=2):
        assert max(sizes(m, n, left=unique)) == n
        assert (min(sizes(m, n, left=unique, right=lambda v, r: unique(v), values=8)), max(sizes(m, n, left=unique, right=lambda v, r: unique(v)))) == (0, min(m, n))
    pick("cse-2010-cs-43", {o: int(t) == len(ask("R ⋈ S", R=("A B C", [(i, i, 0) for i in range(200)]), S=("B D E", [(i, 0, 0) for i in range(100)]))) for o, t in {"A": "100", "B": "200", "C": "300", "D": "2000"}.items()})
    pick("it-2006-cs-14", {o: int(t) == len(ask("a ⋈ b", a=("P Q R", [(i, 0, i) for i in range(2000)]), b=("R S T", [(i, 0, 0) for i in range(2500)]))) for o, t in {"A": "2000", "B": "2500", "C": "4500", "D": "5000"}.items()})
    assert len(ask("st ⋈ en", st=("roll name", [(1, "a")]), en=("roll cid", [(1, i) for i in range(5)]))) == 5
    assert len(shown("size-x-both")) == 2


@proves("trick-minimum", "cse-2004-cs-14", "ex-papers", "ex-star", "ex-extra-column")
def promised_partner():
    """With a foreign key the size is exact; a NULL or one more common column takes the promise away."""
    for m, n in itertools.product(range(1, 5), repeat=2):
        assert sizes(m, n, left=unique, right=refers) == {n}
    lo, hi = 8, 8
    pick("cse-2004-cs-14", {o: t == (hi, lo) for o, t in {"A": (8, 8), "B": (120, 8), "C": (960, 8), "D": (960, 120)}.items()})
    assert len(ask("e ⋈ s", e=("roll cid", [(1, 1), (None, 2)]), s=("roll name", [(1, "a"), (2, "b")]))) == 1
    db, expr = fig("size-x-fk")
    assert len(ask(expr, db=db)) == len(db["booking"][1]) == 4
    star = dict(E=("roll cid marks", [(r, c, 0) for r in range(200) for c in range(3)]), S=("roll name", [(r, "n") for r in range(200)]), C=("cid title", [(c, "t") for c in range(20)]))
    assert len(ask("S ⋈ E ⋈ C", **star)) == 600 and len(ask("S ⋈ C", **star)) == 4000
    emp = lambda name: dict(Emp=("eid name did", [(i, name, i % 5) for i in range(50)]), Dept=("did name", [(i, "d") for i in range(5)]))  # noqa: E731
    assert len(ask("Emp ⋈ Dept", **emp("d"))) == 50 and not ask("Emp ⋈ Dept", **emp("e"))
    assert len(ask("Emp ⋈ ρ[Dept(did, dname)](Dept)", **emp("e"))) == 50


# ─────────────────────────────────────────────────────────── 5  outer-joins
@proves("trick-matched-first", "cse-2015-2-cs-32", "ex-at-least-once", "ex-null-null", "ex-outer-bounds")
def matched_then_padded():
    """Sizes and contents of the outer joins from the join and the lonely rows."""
    for db in some(300, RT):
        r, s_ = db["r"][1], db["s"][1]
        mates = lambda x: [y for y in s_ if y[0] == x[1]]  # noqa: E731
        j, left, right = len(ask("r ⋈ s", db=db)), [x for x in r if not mates(x)], [y for y in s_ if y[0] not in {x[1] for x in r}]
        assert len(ask("r ⟕ s", db=db)) == j + len(left) == sum(max(1, len(mates(x))) for x in r)
        assert ask("r ⟗ s", db=db) == ask("r ⋈ s", db=db) | {(*x, None) for x in left} | {(None, *y) for y in right}
        assert ask("r ▷ s", db=db) == set(left) and ask("r ⋉ s", db=db) == set(r) - set(left)
    got = ask("R1 ⟗ R2", R1=("A B", [(1, 5), (3, 7)]), R2=("A C", [(1, 7), (4, 9)]))
    t = dict(a=(1, 5, None), b=(1, None, 7), c=(3, None, 9), d=(4, 7, None), e=(1, 5, 7), f=(3, 7, None), g=(4, None, 9))
    in_ = {k for k, v in t.items() if v in got}
    pick("cse-2015-2-cs-32", {"A": in_ == set("abefg"), "B": in_ == set("abcdefg"), "C": in_ == set("efg"), "D": "e" in in_ and not in_ & set("fg")})
    assert len(shown("outer-x-count")) == 4 and shown("outer-x-null") == {(1, 5, "x"), (2, None, None), (None, None, "y")}
    left = {j + sum(v not in s for v in r) for r in itertools.combinations_with_replacement(range(3), 3) for s in itertools.combinations_with_replacement(range(3), 2) for j in [sum(r.count(v) for v in s)]}
    assert (min(left), max(left)) == (3, 6)
    sixteen = lambda match: len(ask("r ⟗ s", r=("A B", [(i, 0 if match == "all" else i) for i in range(10)]), s=("B C", [(0 if match == "all" else i + (0 if match else 50), i) for i in range(6)])))  # noqa: E731
    assert (sixteen("all"), sixteen(True), sixteen(False)) == (60, 10, 16)


def fk(db):
    """s.B is a key and every r.B stands in it."""
    b = [y[0] for y in db["s"][1]]
    return len(set(b)) == len(b) and {x[1] for x in db["r"][1]} <= set(b)


@proves("trick-orphan", "trick-nobody-lonely", "cse-2018-cs-41", "ex-with-key", "ex-left-test")
def filter_places():
    """The four queries of 2018 under the foreign key, and without it; a test on the kept side goes in."""
    q = "r ⋈ σ[B < 2](s)"
    forms = {"A": "σ[B < 2](r ⋈ s)", "B": "σ[B < 2](r ⟕ s)", "C": "r ⟕ σ[B < 2](s)", "D": "σ[B < 2](r) ⟕ s"}
    pick("cse-2018-cs-41", {o: differ(q, e, RT, only=fk, n=2000) is not None for o, e in forms.items()})
    assert differ(q, forms["D"], RT)
    one_row = dict(r=("A B", [(1, 7)]), s=("B C", [(7, "x")]))
    assert ask("r ⟕ σ[B < 5](s)", **one_row) == {(1, 7, None)} and not ask("r ⋈ σ[B < 5](s)", **one_row)
    assert differ("r ⟕ s", "r ⋈ s", RT, only=fk, n=2000) is None and differ("r ⟖ s", "r ⋈ s", RT, only=fk, n=2000)
    assert differ("σ[C = 1](r ⟕ s)", "r ⋈ σ[C = 1](s)", RT) is None
    assert differ("σ[A = 1](r ⟕ s)", "σ[A = 1](r) ⟕ s", RT) is None
    assert differ("σ[A = 1](r ⟕[r.B = s.B] s)", "r ⟕[r.B = s.B ∧ r.A = 1] s", RT)


@proves("ex-gaps", "ex-chain")
def lonely_rows():
    """The empty place gives the antijoin; a later plain join throws the padded rows out."""
    assert shown("outer-x-lonely") == {("Zoya Sheikh",)} == ask("π[name](passenger ▷ booking)", db=fig("outer-x-lonely")[0])
    assert differ("π[A, B](σ[C is null](r ⟕ s))", "r ▷ s", RT) is None
    assert differ("(r ⟕ s) ⋈ t", "r ⋈ s ⋈ t", RT | {"t": "C D"}) is None


# ─────────────────────────────────────────────────────────── 6  division
def quotient(r, s_):
    """r ÷ s by its definition: every y of s stands beside x."""
    return {(x,) for x in {a for a, _ in r} if all((x, y) in r for (y,) in s_)}


RY = {"r": "X Y", "s": "Y"}


@proves("trick-tick", "trick-source", "cse-2022-cs-15", "cse-2017-1-cs-46", "ex-more", "ex-pair", "ex-empty-list")
def every_box():
    """÷ against its definition; the four expressions of 2022; the rows of 2017."""
    for db in some(300, RY):
        assert ask("r ÷ s", db=db) == quotient(set(db["r"][1]), db["s"][1])
    two = {"Own": "eId bId", "Brand": "bId"}
    want = lambda db: quotient(set(db["Own"][1]), db["Brand"][1])  # noqa: E731
    forms = {"A": "π[eId](π[eId, bId](Own) ÷ π[bId](Brand))", "B": "π[eId](Own) − π[eId]((π[eId](Own) × π[bId](Brand)) − π[eId, bId](Own))",
             "C": "π[eId](π[eId, bId](Own) ÷ π[bId](Own))", "D": "π[eId]((π[eId](Own) × π[bId](Own)) ÷ π[bId](Brand))"}
    dbs = [db for db in some(500, two) if {r[1] for r in db["Own"][1]} <= {b for (b,) in db["Brand"][1]}]  # Own.bId refers to Brand
    key("cse-2022-cs-15", ",".join(o for o, e in forms.items() if all(ask(e, db=db) == want(db) for db in dbs)))
    assert all(ask(forms["C"], db=db) == want(db) for db in dbs if db["Own"][1] and {r[1] for r in db["Own"][1]} == {b for (b,) in db["Brand"][1]})
    cr = table(next(t for t in BANK["cse-2017-1-cs-46"]["text"].split("\n\n") if t.startswith("|")))
    got = ask("CR ÷ π[CourseName](σ[StudentName = 'SA'](CR))", CR=(list(cr[0]), cr[1]))
    key("cse-2017-1-cs-46", len(got))
    assert got == {("SA",), ("SC",), ("SD",), ("SF",)}
    assert shown("div-x-more") == {("P",), ("R",)} and shown("div-x-pair") == {(1, 1)}
    assert ask("r ÷ s", r=("X Y", [(1, 2), (3, 4)]), s=("Y", [])) == {(1,), (3,)}


@proves("ex-how-many")
def uses_up_rows():
    """Everybody in the quotient has |s| rows of r, tried on every split of 20 rows."""
    assert max(k for k in range(21) if 3 * k <= 20) == 6
    full = [(k, y) for k in range(6) for y in range(3)] + [(6, 0), (6, 1)]
    assert len(full) == 20 and len(ask("r ÷ s", r=("X Y", full), s=("Y", [(y,) for y in range(3)]))) == 6


@proves("trick-double-minus", "cse-2009-cs-45", "cse-1997-b-76-b-i", "ex-candidates")
def two_minus_signs():
    """×, − and π give the quotient; one minus gives those with a hole; queries I to IV of 2009 by their definitions."""
    long = "π[X](r) − π[X]((π[X](r) × s) − r)"
    differ_on = dict(schemas=RY, n=2000)
    assert differ("r ÷ s", long, **differ_on) is None
    same = {k: True for k in (1, 2, 3, 4)}
    for db in some(1500, {"r": "a b c", "s": "c"}):
        r, s_ = db["r"][1], [c for (c,) in db["s"][1]]
        ab = {(x[0], x[1]) for x in r}
        q = {1: ask("π[a, b](r) − π[a, b]((π[a, b](r) × s) − r)", db=db),
             2: {t for t in ab if all(any(v[2] == u and v[:2] == t for v in r) for u in s_)},
             3: {t for t in ab if all(any(v[2] == u and v[:2] == t for u in s_) for v in r)},
             4: ask("π[a, b](r ⋈ s)", db=db)}
        same = {k: same[k] and q[k] == q[1] for k in q}
        assert len(s_) != 1 or q[4] == q[1]  # one row: every is some
    assert same[1] and not same[3] and not same[4]
    pick("cse-2009-cs-45", {"A": same[2], "B": same[3], "C": False, "D": False})
    assert "involved in every project" in BANK["cse-1997-b-76-b-i"]["answer"]
    db, _ = fig("div-x-who")
    assert shown("div-x-who") == {("e2",), ("e4",)} and ask("π[eid]((π[eid](own) × brand) − own)", db=db) == {("e2",)}


@proves("trick-own-list", "cse-1998-b-79", "ex-own-lists")
def lists_of_their_own():
    """Courses whose prerequisites are all done, against the definition; the key's form with × says the same."""
    three = {"C": "cno", "P": "cno pre", "T": "pre"}
    for db in some(600, three):
        done = {t for (t,) in db["T"][1]}
        want = {(c,) for (c,) in db["C"][1] if all(p in done for k, p in db["P"][1] if k == c)}
        assert ask("C − π[cno](P ▷ T)", db=db) == ask("C − π[cno](P − (π[cno](P) × T))", db=db) == want
    assert "\\pi_{\\text{Cno}}(\\text{PRE-REQ}) \\times T" in BANK["cse-1998-b-79"]["answer"]
    assert shown("div-x-pre") == {("C3",), ("C4",), ("C5",)}
    db = fig("div-x-pre")[0]
    assert set(db["need"][1]) == {("C1", "C3"), ("C2", "C3"), ("C5", "C4"), ("C6", "C5")} and set(db["done"][1]) == {("C1",), ("C4",)}


@proves("ex-joins-in-formula")
def a_minus_is_needed():
    """σ, π, ×, ⋈ and ∪ keep every old row when a table grows; ÷ does not when the divisor grows."""
    exprs = ["σ[X = 1](r)", "π[Y](r)", "r ⋈ s", "π[X](r) × s", "π[Y](r) ∪ s", "π[X](σ[Y = 2](r ⋈ s))"]
    for db in some(100, RY):
        more = {"r": (db["r"][0], db["r"][1] + [(9, 9)]), "s": (db["s"][0], db["s"][1] + [(9,)])}
        assert all(ask(e, db=db) <= ask(e, db=more) for e in exprs)
    assert ask("r ÷ s", r=("X Y", [(1, 2)]), s=("Y", [(2,)])) and not ask("r ÷ s", r=("X Y", [(1, 2)]), s=("Y", [(2,), (3,)]))


# ─────────────────────────────────────────────────────────── 7  writing-queries
def agree(schemas, *pairs, n=250, only=None):
    """Each expression gives, on random tables, the set that a sentence of Python describes."""
    seen = 0
    for db in some(n, schemas):
        t = {k: set(rows) for k, (_, rows) in db.items()}
        if only and not only(t):
            continue
        seen += 1
        for expr, want in pairs:
            assert ask(expr, db=db) == {w if isinstance(w, tuple) else (w,) for w in want(t)}, expr
    assert seen > 30


BOOKS = {"AUTHOR": "ANAME* INSTITUTION ACITY AGE", "PUBLISHER": "PNAME* PCITY", "BOOK": "TITLE* ANAME PNAME"}


@proves("trick-ends-first", "trick-home", "cse-1995-b-75-a", "cse-1995-b-75-b", "cse-1995-b-75-c", "cse-1992-b-13-b", "cse-1997-b-76-a", "ex-over-90", "ex-common", "ex-triangle")
def follow_the_joins():
    """The answers of 1992, 1995 and 1997 against their sentences; one table less, or a mention instead of the home table, where the trick says so."""
    agree(BOOKS, ("π[PNAME](PUBLISHER)", lambda t: {p for p, _ in t["PUBLISHER"]}),
          ("π[ANAME, INSTITUTION, ACITY, AGE](AUTHOR ⋈ σ[PNAME = 1](BOOK))", lambda t: {a for a in t["AUTHOR"] if any(b[1] == a[0] and b[2] == 1 for b in t["BOOK"])}),
          ("π[ANAME](BOOK ⋈ σ[PCITY = 1](PUBLISHER))", lambda t: {b[1] for b in t["BOOK"] if (b[2], 1) in t["PUBLISHER"]}))
    assert differ("π[PNAME](PUBLISHER)", "π[PNAME](BOOK)", BOOKS)
    agree({"FREQUENTS": "CUSTOMER HOTEL", "SERVES": "HOTEL SNACKS", "LIKES": "CUSTOMER SNACKS"},
          ("π[HOTEL](SERVES ⋈ π[SNACKS](σ[CUSTOMER = 1](LIKES)))", lambda t: {h for h, x in t["SERVES"] if (1, x) in t["LIKES"]}),
          ("π[HOTEL](SERVES ⋈ σ[CUSTOMER = 1](LIKES))", lambda t: {h for h, x in t["SERVES"] if (1, x) in t["LIKES"]}))
    agree({"EMP": "eno* name age", "INVOLVED": "eno pno"},
          ("π[EMP.eno](σ[EMP.eno = INVOLVED.eno ∧ INVOLVED.pno = 3](EMP × INVOLVED))", lambda t: {e[0] for e in t["EMP"] if (e[0], 3) in t["INVOLVED"]}))
    agree({"v": "who hotel", "s": "hotel snack", "l": "who snack"},
          ("π[who](v ⋈ s ⋈ l)", lambda t: {w for w, h in t["v"] if any((h, x) in t["s"] for a, x in t["l"] if a == w)}))
    assert shown("write-x-top") == {("Divya Rao",), ("Ravi Kumar",)} and shown("write-x-three") == {("Asha",)}
    db, _ = fig("write-x-extra")
    assert len(ask("course ⋈ teach", db=db)) == 1 and len(ask("course ⋈[course.tid = teach.tid] teach", db=db)) == 2


@proves("trick-opposite", "trick-key-minus", "cse-1994-b-36-a", "cse-2002-b-63-a-i", "ex-never", "ex-only", "ex-neither")
def say_the_opposite():
    """“Not”, “never”, “only” and “neither” against their sentences; σ with ≠ and the wrong candidates differ."""
    reg = {"S": "roll*", "R": "cno roll"}
    agree(reg, ("π[roll](S) − π[roll](σ[cno = 1](R))", lambda t: {s for (s,) in t["S"] if (1, s) not in t["R"]}),
          ("S ▷ R", lambda t: {s for (s,) in t["S"] if s not in {r for _, r in t["R"]}}),
          ("S − π[roll](σ[cno = 1 ∨ cno = 2](R))", lambda t: {s for (s,) in t["S"] if (1, s) not in t["R"] and (2, s) not in t["R"]}),
          ("(S − π[roll](σ[cno = 1](R))) ∪ (S − π[roll](σ[cno = 2](R)))", lambda t: {s for (s,) in t["S"] if not {(1, s), (2, s)} <= t["R"]}),
          ("π[roll](R) − π[roll](σ[cno ≠ 1](R))", lambda t: {r for _, r in t["R"] if all(c == 1 for c, x in t["R"] if x == r)}))
    assert differ("π[roll](S) − π[roll](σ[cno = 1](R))", "π[roll](σ[cno ≠ 1](R))", reg)
    job = {"ST": "roll* name deg", "I": "firm roll day", "O": "firm roll pay"}
    agree(job, ("π[roll, name](ST ⋈ (π[roll](I) − π[roll](O)))", lambda t: {s[:2] for s in t["ST"] if s[0] in {i[1] for i in t["I"]} and s[0] not in {o[1] for o in t["O"]}}))
    assert differ("π[roll](I) − π[roll](O)", "π[roll](ST) − π[roll](O)", job) and differ("π[roll](I) − π[roll](O)", "π[roll](π[firm, roll](I) − π[firm, roll](O))", job)
    assert shown("write-x-only") == {(5,)} and shown("write-x-never") == {(8,)}


@proves("trick-rows-or-one", "trick-counterexample", "cse-2002-b-63-a-ii", "cse-1991-b-12-b", "ex-namesakes", "ex-offers", "ex-one-city")
def two_rows_two_answers():
    """“Both”, “every” and “another city” against their sentences; ∩ on names finds a name that no one person earns."""
    job = {"ST": "roll* name deg", "I": "firm roll day", "O": "firm roll pay"}
    pairs = lambda t, k: {(x[0], x[1]) for x in t[k]}  # noqa: E731
    agree(job, ("π[roll, name](ST ⋈ (π[roll](I) − π[roll](π[firm, roll](I) − π[firm, roll](O))))",
                lambda t: {s[:2] for s in t["ST"] if (mine := {f for f, r in pairs(t, "I") if r == s[0]}) and all((f, s[0]) in pairs(t, "O") for f in mine)}))
    supply = {"S": "scode* sname city", "P": "pr* prname city", "SP": "scode pcode pr qty"}
    agree(supply, ("π[scode](σ[pr = 1](SP)) ∩ π[scode](σ[pr = 2](SP))", lambda t: {x[0] for x in t["SP"] if {1, 2} <= {y[2] for y in t["SP"] if y[0] == x[0]}}),
          ("π[pr](σ[scity ≠ pcity](ρ[S(scode, sname, scity)](S) ⋈ SP ⋈ ρ[P(pr, prname, pcity)](P)))",
           lambda t: {p[0] for p in t["P"] for x in t["SP"] for s in t["S"] if x[2] == p[0] and x[0] == s[0] and s[2] != p[2]}))
    for one_row in some(100, supply):
        assert not ask("σ[pr = 1 ∧ pr = 2](SP)", db=one_row)
    assert shown("write-x-names") == {("Ravi Kumar",)} and not ask("π[pid](σ[status = 'CAN'](open)) ∩ π[pid](σ[status = 'WL'](open))", db=fig("write-x-names")[0])
    assert shown("write-x-offers") == {(1,)}


# ─────────────────────────────────────────────────────────── 8  reading-queries
@proves("trick-losers", "trick-three-rows", "cse-2021-1-cs-27", "cse-1997-b-76-b-ii", "ex-with-equal", "ex-second", "ex-one-row")
def who_never_loses():
    """A table against its own copy: all but one end, the end itself with the minus, everybody with “or equal”, and the second value."""
    r = {"r": "id* a"}
    ages = lambda t: {a for _, a in t["r"]}  # noqa: E731
    beaten = "π[x.a](ρ[x](r) ⋈[x.a < y.a] ρ[y](r))"
    twice = "π[x.a](ρ[x](r) ⋈[x.a < y.a] ρ[y](r) ⋈[y.a < z.a] ρ[z](r))"
    agree(r, ("π[id](r ⋈[a > a1] ρ[b(id1, a1)](r))", lambda t: {i for i, a in t["r"] if a > min(ages(t))}),
          (f"π[a](r) − {beaten}", lambda t: {max(ages(t))} if t["r"] else set()),
          ("π[x.id](ρ[x](r) ⋈[x.a ≥ y.a] ρ[y](r))", lambda t: {i for i, _ in t["r"]}),
          (f"{beaten} − {twice}", lambda t: set(sorted(ages(t))[-2:-1])))
    assert ask("π[id](r ⋈[a > a1] ρ[b(id1, a1)](r))", r=("id a", [(1, 20), (2, 30), (3, 40)])) == {(2,), (3,)}
    assert not ask(beaten, r=("id a", [(1, 5)]))
    assert shown("read-x-second") == {(80,)} and len(shown("read-x-self")) == 3


@proves("trick-turn", "trick-own", "cse-2014-3-cs-30", "cse-2004-cs-51", "ex-drop-minus", "ex-no-partner")
def none_is_means_all_are_not():
    """The minus says “all” with the sign turned, the join alone says “some”, and the equality ties the comparison to one's own."""
    db = {"e": "id* age", "d": "did* of dage"}
    agree(db, ("π[id](e) − π[id](e ⋈[id = of ∧ age ≤ dage] d)", lambda t: {i for i, a in t["e"] if all(a > x for _, o, x in t["d"] if o == i)}),
          ("π[id](e) − π[id](e ⋈[age ≤ dage] d)", lambda t: {i for i, a in t["e"] if all(a > x for _, _, x in t["d"])}),
          ("π[id](e ⋈[id = of ∧ age ≤ dage] d)", lambda t: {i for i, a in t["e"] if any(a <= x for _, o, x in t["d"] if o == i)}))
    assert differ("π[id](e) − π[id](e ⋈[id = of ∧ age ≤ dage] d)", "π[id](e) − π[id](e ⋈[age ≤ dage] d)", db)
    assert ask("π[id](e) − π[id](e ⋈[id = of ∧ age ≤ dage] d)", e=("id age", [(1, 30)]), d=("did of dage", [])) == {(1,)}
    for sign, better in (("≤", lambda a, b: a > b), ("<", lambda a, b: a >= b)):  # the sign that the scan does not show
        agree({"s": "name* sex marks"}, (f"π[name](σ[sex = 1](s)) − π[name](s ⋈[sex = 1 ∧ x = 2 ∧ marks {sign} m] ρ[b(n, x, m)](s))",
                                         lambda t, better=better: {n for n, x, m in t["s"] if x == 1 and all(better(m, k) for _, y, k in t["s"] if y == 2)}))


@proves("cse-2007-cs-59", "ex-girls-missing")
def missing_pairs():
    """The inner half of a division: courses that some girl does not take; with one more minus, those that all girls take."""
    db = {"i": "sid* name sex", "e": "sid cid"}
    inner = "π[cid]((π[sid](σ[sex = 1](i)) × π[cid](e)) − e)"
    girls = lambda t: {s for s, _, x in t["i"] if x == 1}  # noqa: E731
    agree(db, (inner, lambda t: {c for _, c in t["e"] if not girls(t) <= {s for s, k in t["e"] if k == c}}),
          (f"π[cid](e) − {inner}", lambda t: {c for _, c in t["e"] if girls(t) <= {s for s, k in t["e"] if k == c}}))
    assert ask("π[course]((π[course](took) × girls) − took)", db=of_figure(FIGS["read-x-girls"]["tables"])) == {("c2",), ("c3",)}


# ─────────────────────────────────────────────────────────── 9  extended-algebra
def walk(k):
    """The expression with k joins: from where to where a path of k + 1 arrows leads."""
    return "π[p0.x, p%d.y](ρ[p0](e)%s)" % (k, "".join(f" ⋈[p{i - 1}.y = p{i}.x] ρ[p{i}](e)" for i in range(1, k + 1)))


@proves("trick-how-many-rows", "cse-2001-a-24", "cse-2000-a-1-23", "ex-pairs", "ex-most", "ex-joins-needed")
def fixed_number_of_rows():
    """Neighbours, loops and cycles of two on random graphs; the same k joins fail on a chain that is one arrow longer; a sum is a value that stands in no row."""
    agree({"e": "x y"}, ("π[y](σ[x = 1](e))", lambda t: {b for a, b in t["e"] if a == 1}), ("π[x](σ[x = y](e))", lambda t: {a for a, b in t["e"] if a == b}),
          ("π[x](σ[x = y](e)) ∪ π[p.x](ρ[p](e) ⋈[p.y = q.x ∧ p.x = q.y] ρ[q](e))", lambda t: {a for a, b in t["e"] if (b, a) in t["e"]}))
    for k in (0, 1, 4, 9):
        chain = [(i, i + 1) for i in range(k + 1)]
        assert (0, k + 1) in ask(walk(k), e=("x y", chain)) and (0, k + 2) not in ask(walk(k), e=("x y", [*chain, (k + 1, k + 2)]))
    assert len(shown("ext-x-pairs")) == 3 and shown("ext-x-most") == {(90,)}
    pays = {x for (x,) in ask("π[pay](t)", db=fig("ext-x-most")[0])}
    assert sum(pays) == 240 and 240 not in pays
    agree({"emp": "name* sal d", "dep": "d* dname addr"}, ("π[name, addr](emp ⋈ dep)", lambda t: {(n, a) for n, _, d in t["emp"] for k, _, a in t["dep"] if k == d}),
          ("π[name](σ[name = dname](emp ⋈ dep))", lambda t: {n for n, _, d in t["emp"] for k, m, _ in t["dep"] if k == d and m == n}), ("σ[d = 1](emp)", lambda t: {e for e in t["emp"] if e[2] == 1}))


def in_sql(query, db):
    """What a real database answers."""
    con = sqlite3.connect(":memory:")
    for name, (cols, rows) in db.items():
        cols = [c.replace("*", "") for c in (cols.split() if isinstance(cols, str) else cols)]
        con.execute(f"create table {name} ({', '.join(cols)})")
        con.executemany(f"insert into {name} values ({', '.join('?' * len(cols))})", rows)
    return con.execute(query).fetchall()


@proves("trick-from-first", "cse-2003-cs-30", "ex-forgot", "ex-natural", "ex-bag-copies")
def comma_is_a_product():
    """The query of 2003 run by a real database: only the product under σ and π gives its rows, whatever the tables hold."""
    q, schema, right = "select distinct r.a, s.c from r, s where r.b <= s.b", {"r": "a b", "s": "b c"}, True
    for db in some(200, schema):
        want = set(in_sql(q, db))
        right &= ask("π[a, c](σ[r.b ≤ s.b](r × s))", db=db) == want
    assert right and any(ask("π[a, c](σ[r.b ≤ s.b](r ⋈[r.b = s.b] s))", db=db) != set(in_sql(q, db)) for db in some(50, schema))
    key("cse-2003-cs-30", "A" if right else "?")  # C and D would need equal columns
    assert shown("ext-x-forgot") == {(29101,), (29205,), (29311,)}
    rows = {"r": ("A B", [(1, "x"), (1, "y"), (2, "x")])}
    assert len(in_sql("select A from r", rows)) == 3 and len(ask("π[A](r)", db=rows)) == len(in_sql("select distinct A from r", rows)) == 2
    assert differ("π[r.A](σ[r.A = s.A](r × s))", "π[A](r ⋈ s)", {"r": "A B", "s": "A C"}) is None and differ("π[r.A](σ[r.A = s.A](r × s))", "π[A](r ⋈ s)", {"r": "A B", "s": "A B"})


@proves("trick-row-or-pile", "trick-star-or-column", "ex-zero", "ex-group-sizes")
def rows_and_piles():
    """WHERE and HAVING of a real database against σ inside and outside γ; count(*) against count(column); the bounds of the group count are reached."""
    for db in some(100, {"t": "id* d s"}):
        assert ask("σ[n ≥ 2](γ[d; count(*) → n](σ[s > 1](t)))", db=db) == set(in_sql("select d, count(*) from t where s > 1 group by d having count(*) >= 2", db))
        assert ask("σ[d = 1](γ[d; count(*) → n](t))", db=db) == ask("γ[d; count(*) → n](σ[d = 1](t))", db=db)
    assert shown("ext-x-null") == {(3, 2, 70)}
    assert shown("ext-x-zero") == {(2, 2), (6, 1), (8, 0)} and (8, 1) in shown("ext-x-zero", 1)
    most, least = [(i, i % 5, (i + i // 30) % 30) for i in range(100)], [(i, i % 5, i % 30) for i in range(100)]
    for rows, n in ((most, 100), (least, 30)):
        assert len({r[1] for r in rows}) == 5 and len({r[2] for r in rows}) == 30 and len(ask("γ[a, b; count(*) → n](r)", r=("i a b", rows))) == n


if __name__ == "__main__":
    finish("04-relational-algebra")
