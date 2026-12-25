"""Chapter 4: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import random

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
    assert one("π[name](σ[year = 2](student))") == {"Asha", "Ravi", "Kiran"}


@proves("trick-key-in-pi", "ex-copies", "ex-bounds")
def key_or_values():
    """With a key inside, π loses no row; without one it counts different values. The bounds of ex-bounds are reached and not passed."""
    for db in some(300, {"r": "A* B C"}):
        n = len(db["r"][1])
        assert len(ask("π[A, B](r)", db=db)) == n and len(ask("π[B, C](r)", db=db)) == len({r[1:] for r in db["r"][1]})
    assert len(ask("π[roll, year](student)")) == 8 and len(ask("π[year](student)")) == len(ask("π[year](π[roll, year](student))")) == 3
    assert shown("sel-x-copies") == {(90000,), (70000,), (80000,), (60000,)}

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
    assert len(shown("sel-x-null")) == 4 and len(ask("σ[dept_id = 'CS'](student)")) == 3 and len(ask("student")) == 8
    assert len(ask("σ[dept_id = 'EE'](student)")) == len(ask("σ[dept_id = 'ME'](student)")) == 2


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


if __name__ == "__main__":
    finish("04-relational-algebra")
