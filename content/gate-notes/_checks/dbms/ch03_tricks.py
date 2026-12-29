"""Chapter 3: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import random

from _figs03 import FIGS
from _lib_integrity import dangling, delete, may_insert, may_update, row_keys, superkey
from _tricks import finish, proves
from ch03_lessons import allowed, both, lines, no, same, some, store, wave
from dbmslib import key, options, pick

rnd = random.Random(3)


# ── relations ───────────────────────────────────────────────────────────────
@proves("trick-degree-heading", "ex-count", "ex-same-relation", "ex-largest", "cse-2023-cs-6")
def sizes_of_a_relation():
    """Rows come and go and the degree stays; two printed tables are one relation when their sets of named rows agree."""
    t = FIGS["ex-count"]["steps"][0]["tables"][0]
    assert (len(t["cols"]), len(t["rows"])) == (3, 4)
    as_set = lambda cols, rows: {frozenset(zip(cols, r)) for r in rows}  # noqa: E731
    assert as_set("AB", [(1, "x"), (2, "y")]) == as_set("BA", [("y", 2), ("x", 1), ("y", 2)])
    space = list(itertools.product((0, 1), "xyz"))
    assert len(space) == 6 and sum(1 for n in range(7) for _ in itertools.combinations(space, n)) == 64
    says = {o: "attributes" in t.lower() and "domains" not in t for o, t in options("cse-2023-cs-6").items()}
    pick("cse-2023-cs-6", says)


@proves("trick-put-any-value", "ex-both-halves", "ex-two-nulls", "ex-and-or")
def unknown():
    """With the empty place standing once, step by step gives the same as trying every value; standing twice, it does not."""
    values = range(4)
    for op, k, other in itertools.product((lambda a, b: a == b, lambda a, b: a > b), values, (True, False)):
        for join in (both, some):
            tried = {join(op(x, k), other) for x in range(-1, 6)}
            assert join(None, other) == (tried.pop() if len(tried) == 1 else None)
    assert {x == 1 or x != 1 for x in values} == {True} and some(same(None, 1), no(same(None, 1))) is None
    depts = ["CS", "EE", "CS", None]
    assert (sum(same(d, "CS") is True for d in depts), sum(no(same(d, "CS")) is True for d in depts)) == (2, 1)
    assert same(None, None) is None
    rows = [("Ravi", "CS", 2), ("Omar", "ME", 1), ("Zoya", None, 1), ("Vik", None, 4)]
    found = lambda join: [n for n, d, y in rows if join(same(d, "CS"), y == 1) is True]  # noqa: E731
    assert found(some) == ["Ravi", "Omar", "Zoya"] and found(both) == []


@proves("trick-only-false-stops", "ex-fares", "ex-two-columns", "ex-slips-through")
def only_false_stops():
    """The conditions with three answers: a row is refused only for false."""
    above = lambda a, b: None if a is None or b is None else a > b  # noqa: E731
    assert [above(*r) is not False for r in ((5, 3), (3, 5), (None, 3), (None, None))] == [True, False, True, True]
    fares = [("3A", 700), ("2A", 0), ("1A", 900)]
    assert [c for c, a in fares if a > 0 and c in ("SL", "3A", "2A", "CC")] == ["3A"]
    pairs = [("CNF", None), ("WL", None), ("CAN", "C1-13"), ("CNF", "C1-13")]
    assert [p for p in pairs if (p[0] == "CNF") == (p[1] is not None)] == [("WL", None), ("CNF", "C1-13")]


# ── keys ────────────────────────────────────────────────────────────────────
@proves("trick-only-equal-partner", "ex-by-hand", "cse-2014-2-cs-22")
def only_equal_partners():
    """A pair clashes exactly when two rows with one P also share Q."""
    for _ in range(300):
        rows = list({(i, rnd.randrange(3), rnd.randrange(3)) for i in range(4)})
        clash = any(a[2] == b[2] for a, b in itertools.combinations(rows, 2) if a[1] == b[1])
        assert superkey("IPQ", rows, "PQ") == (not clash)
        assert len({r[1] for r in rows}) < len(rows) or superkey("IPQ", rows, "P")
    rows = [line.split() for line in FIGS["ex-by-hand"]["tries"][0]["lines"]]
    assert row_keys("ABCD", rows) == ["A", "BC", "CD"]
    names = [("Shankar", None), ("Swati", 19), ("Shankar", 19), ("Swati", 18), ("Ganesh", 19)]
    bad = [x for x in range(1, 100) if len({(n, x if a is None else a) for n, a in names}) < 5]
    assert len(bad) == 1
    key("cse-2014-2-cs-22", bad[0])


@proves("trick-shared-thing", "ex-room-hour", "ex-supersets", "cse-2011-cs-12")
def can_two_rows_share_it():
    """The joint account is the only story the text allows; a superset of a superkey is one."""
    d = FIGS["ex-room-hour"]
    assert not superkey(d["cols"], d["rows"], ["room"]) and superkey(d["cols"], d["rows"], ["room", "hour"]) and superkey(d["cols"], d["rows"], d["cols"])
    supers = [c for n in range(4) for c in itertools.combinations("KXY", n) if "K" in c]
    assert len(supers) == 4 and all(len([c for r in range(n + 1) for c in itertools.combinations(range(n), r) if set(range(k)) <= set(c)]) == 2 ** (n - k) for n in range(1, 7) for k in range(1, n + 1))
    students = [("r1", "u1", "joint"), ("r2", "u2", "joint")]
    assert superkey(["Reg", "UID", "Acc"], students, ["Reg"]) and superkey(["Reg", "UID", "Acc"], students, ["UID"]) and not superkey(["Reg", "UID", "Acc"], students, ["Acc"])
    for _ in range(200):
        rows = list({tuple(rnd.randrange(3) for _ in range(3)) for _ in range(4)})
        assert not superkey("ABC", rows, "A") or superkey("ABC", rows, "AB")
    pick("cse-2011-cs-12", {o: "BankAccount" in t for o, t in options("cse-2011-cs-12").items()})


@proves("trick-no-is-certain", "ex-shared-phone", "ex-one-row", "ex-what-is-certain", "cse-1994-a-3-7")
def rows_can_only_say_no():
    """A legal instance with distinct A values has a legal successor that repeats one; a clash stays a clash on every part."""
    now = [(1, 2, 3), (2, 2, 4)]
    assert superkey("ABC", now, "A") and not superkey("ABC", now + [(1, 5, 6)], "A")
    assert options("cse-1994-a-3-7") == {}
    d = FIGS["ex-shared-phone"]
    assert superkey(d["cols"], d["rows"], ["phone"]) and not superkey(d["cols"], d["rows"] + [d["more"][0]["cells"]], ["phone"])
    assert all(superkey("ABC", [(1, "x", 5)], c) for n in range(4) for c in itertools.combinations("ABC", n))
    two = [(1, 4, 6, 2), (1, 4, 7, 3)]
    assert not superkey("ABCD", two, "AB") and not superkey("ABCD", two, "A") and superkey("ABCD", two, "ABC") and not superkey("ABCD", two + [(1, 4, 6, 9)], "ABC")


# ── foreign-keys ────────────────────────────────────────────────────────────
@proves("trick-new-thread-lost-post", "ex-shelf", "ex-rekey", "ex-load-order", "it-2004-it-78", "cse-1997-a-50")
def new_thread_or_lost_post():
    """Every change is tried on the tables; in a table that points at itself, insert and delete can both be refused."""
    assert list(allowed("ex-shelf").values()) == [False, True, True] and list(allowed("ex-rekey").values()) == [True, False, True, False]
    needs = {"enrolled": {"student", "course"}, "student": {"department"}, "course": {"teacher"}, "teacher": {"department"}, "department": set()}
    assert sum(all(needs[t] <= set(o[:i]) for i, t in enumerate(o)) for o in itertools.permutations(needs)) == 3
    dept = {"tables": [{"name": "Student", "cols": ["Roll", "Name", "Dept"], "key": "Roll", "rows": [[1, "ABC", 1], [2, "DEF", 1], [3, "GHI", 2], [4, "JKL", 3]]}, {"name": "Department", "cols": ["Dept", "DName"], "key": "Dept", "rows": [[1, "A"], [2, "B"], [3, "C"]]}], "refs": [{"from": "Student", "col": "Dept", "to": "Department"}]}
    one, two = may_update(dept, "Student", 1, "Dept", None), may_update(dept, "Department", 1, "Dept", None)
    pick("it-2004-it-78", {"A": not one and not two, "B": not one and two, "C": one and not two, "D": one and two})
    s = {"tables": [{"name": "R", "cols": ["a"], "key": "a", "rows": [[1], [2]]}, {"name": "S", "cols": ["d", "e"], "key": "e", "rows": [[1, 1]]}], "refs": [{"from": "S", "col": "d", "to": "R"}]}
    breaks = {1: not may_insert(s, "R", [3]), 2: not may_insert(s, "S", [3, 2]), 3: delete(s, "R", 1) is None, 4: delete(s, "S", 1) is None}
    bad = {n for n, b in breaks.items() if b}
    pick("cse-1997-a-50", {"A": not bad, "B": bad == {1, 2, 3, 4}, "C": bad == {1, 4}, "D": bad == {2, 3}})
    own = allowed("self")
    assert not own["A return that is not there"] and not own["Delete 29101"]


@proves("trick-user-minus-owner", "ex-with-null", "ex-chain", "ex-join-size", "cse-2012-cs-43", "cse-2004-cs-13")
def pointer_minus_target():
    """All small legal states are tried: only the difference pointer minus target is empty in each."""
    states = [(b, c) for n in range(1, 4) for c in itertools.combinations((1, 2, 3), n) for m in range(1, 4) for b in itertools.product(c, repeat=m)]
    always = lambda f: all(f(set(b), set(c)) for b, c in states)  # noqa: E731
    pick("cse-2012-cs-43", {"A": always(lambda b, c: not b - c), "B": always(lambda b, c: not c - b), "C": always(lambda b, c: b == c), "D": always(lambda b, c: bool(b - c))})
    pick("cse-2004-cs-13", {"A": always(lambda b, c: not c - b), "B": always(lambda b, c: not b - c), "C": always(lambda b, c: not {d for x in b for d in c if x != d}), "D": always(lambda b, c: not {x for x in b for d in c if x == d})})
    d = FIGS["ex-with-null"]
    used = {r[1] for r in d["a"]["rows"]}
    assert used - {r[0] for r in d["b"]["rows"]} == {None} and {r[0] for r in d["b"]["rows"]} - used == {"S2"}
    for a, b in ((a, b) for c in [(1, 2, 3)] for n in range(1, 4) for b in itertools.combinations(c, n) for a in itertools.product(b, repeat=2)):
        assert set(a) <= set(b) <= {1, 2, 3}
    assert all(sum(x == d for x in b for d in c) == len(b) for b, c in states)


@proves("trick-kill-with-train", "ex-match", "ex-first-boss", "ex-room-pair", "cse-2021-2-cs-6")
def one_table_kills_both():
    """The table train has three foreign keys, one to itself, and an empty one."""
    from railway import rows
    mine = {"from_code": "station", "to_code": "station", "return_no": "train"}
    assert all(r[c] is None or r[c] in {next(iter(x.values())) for x in rows(t)} for c, t in mine.items() for r in rows("train"))
    s1, s2 = len(mine) <= 1, "train" not in mine.values()
    assert next(r for r in rows("train") if r["train_no"] == 29311)["return_no"] is None
    pick("cse-2021-2-cs-6", {"A": s1 and s2, "B": s1 and not s2, "C": s2 and not s1, "D": not s1 and not s2})
    assert [r["to"] for r in FIGS["ex-match"]["refs"]] == ["team", "team"]
    empty = {"tables": [{"name": "emp", "cols": ["eno", "boss"], "key": "eno", "rows": []}], "refs": [{"from": "emp", "col": "boss", "to": "emp"}]}
    assert [may_insert(empty, "emp", r) for r in ([1, 2], [1, 1], [1, None])] == [False, True, True]
    rooms = {("Ganga", 101), ("Yamuna", 101)}
    assert ("Yamuna", 101) in rooms and ("Ganga", 102) not in rooms


# ── referential-actions ─────────────────────────────────────────────────────
def two(t1, t2, s_delete):
    return {"tables": [{"name": "T1", "cols": ["P", "Q"], "key": "P", "rows": [list(r) for r in t1]}, {"name": "T2", "cols": ["R", "S"], "key": "R", "rows": [list(r) for r in t2]}], "refs": [{"from": "T1", "col": "Q", "to": "T2", "onDelete": "cascade"}, {"from": "T2", "col": "S", "to": "T1", "onDelete": s_delete}]}


T1, T2 = [(2, 2), (3, 8), (7, 3), (5, 8), (6, 9), (8, 5), (9, 8)], [(2, 2), (8, 3), (3, 2), (9, 7), (5, 7), (7, 2)]


@proves("trick-first-arrow", "ex-stopped", "cse-2017-2-cs-19")
def the_first_arrow():
    """Set null at the first arrow gives 0 more; with cascade there, the paper's tables lose more rows; a second arrow must be followed too."""
    s = two(T1, T2, "set null")
    assert not dangling(s)
    key("cse-2017-2-cs-19", sum(t == "T1" for t, _ in delete(s, "T1", 3)[0]))
    more = delete(two(T1, T2, "cascade"), "T1", 3)[0]
    assert ("T2", 8) in more and ("T1", 5) in more and ("T1", 9) in more
    own = {"tables": [{"name": "A", "cols": ["k", "f"], "key": "k", "rows": [[1, None], [2, 1]]}, {"name": "B", "cols": ["b", "k"], "key": "b", "rows": [[1, 1]]}], "refs": [{"from": "B", "col": "k", "to": "A", "onDelete": "set null"}, {"from": "A", "col": "f", "to": "A", "onDelete": "cascade"}]}
    assert delete(own, "A", 1)[0] == [("A", 2)]
    s = store("ex-stopped")
    assert delete(s, "customer", "c1") is None and delete(s, "customer", "c2")[0] == [("orders", 3)]


@proves("trick-key-to-foreign", "ex-manager", "ex-ring", "ex-chain-of-numbers", "cse-2005-cs-76", "cse-2001-a-50")
def from_key_to_foreign_key():
    """The wave of the definition; the wrong way gives the trap of 2005; in 2001 the numbers only fall."""
    ask = lambda name: sorted(k for _, k in delete(lines(name)[0], "R", lines(name)[1])[0])  # noqa: E731
    assert ask("ex-manager") == ["4", "5"] and ask("ex-ring") == ["1", "2", "4"]
    rows = [(2, 4), (3, 4), (4, 3), (5, 2), (7, 2), (9, 5), (6, 4)]
    sets = {"A": [3, 6], "B": [5, 7], "C": [5, 7, 9], "D": [3, 4, 6]}
    pick("cse-2005-cs-76", {o: wave(rows, 2) == ks for o, ks in sets.items()})
    assert [k for k, c in rows if c == 4 and k != 2] == sets["A"]
    can = {"A": False, "B": False, "C": False, "D": False}
    for ubs in itertools.product(*[range(lb, 5) for lb in range(1, 5)]):
        geq = list(enumerate(ubs, 1))
        for x, y in geq:
            for z in wave(geq, x):
                w = dict(geq)[z]
                can = {"A": can["A"] or z > y, "B": can["B"] or z > x, "C": can["C"] or w < x, "D": False}
    pick("cse-2001-a-50", can)
    up = lambda rows, k: wave([(h, low) for low, h in rows], k)  # noqa: E731
    assert max(up([(1, 1), (1, 2), (2, 3)], 1)) > 1


@proves("ex-new-key")
def a_new_key():
    """Only rows that hold the changed key change; no other key is touched."""
    s = store("ex-new-key")
    club, student, _ = (t["rows"] for t in s["tables"])
    assert [r[0] for r in student if r[1] == "CS"] == [1, 2] and all(r[1] != "CS" for r in club)


if __name__ == "__main__":
    finish("03-relational-model")
