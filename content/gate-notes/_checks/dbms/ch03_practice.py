"""The answers of chapter 3's own practice questions, worked out from the words of each question."""
import itertools

from _lib_integrity import delete, may_insert, may_update, row_keys, superkey
from _practice import BANK, all_answered, answer, choices
from ch03_lessons import both, no, same, some, wave


def letter(qid, word):
    found = [o["l"] for o in BANK[qid]["options"] if word in o["t"].lower()]
    assert len(found) == 1, (qid, word, found)
    return found[0]


# ── relations ───────────────────────────────────────────────────────────────
answer("nx-dbms-03-01-q01", len("flight day gate pilot".split()) + 40 - 12 + 7)
space = list(itertools.product(range(2), range(4), range(5)))
one_a = max(sum(t[0] == a for t in space) for a in range(2))
answer("nx-dbms-03-01-q02", choices(A=len(space) <= 40, B=False, C=len(set(space)) == len(space), D=one_a <= 20))
bonus = [None] * 8 + [2000] * 30 + [500] * 12
answer("nx-dbms-03-01-q03", sum(no(None if b is None else b > 1000) is True for b in bonus))
got = both(some(None, True), no(same(None, 3)))
answer("nx-dbms-03-01-q04", letter("nx-dbms-03-01-q04", {True: "true", False: "false", None: "unknown"}[got]))
answer("nx-dbms-03-01-q05", letter("nx-dbms-03-01-q05", "none of the three"))
positive = lambda v, least: None if v is None else v >= least  # noqa: E731
taken = lambda ino, price, stock: ino is not None and positive(price, 1) is not False and positive(stock, 0) is not False  # noqa: E731
answer("nx-dbms-03-01-q06", choices(A=taken(1, None, 0), B=taken(2, 0, 5), C=taken(3, 80, None), D=taken(None, 80, 5)))

# ── keys ────────────────────────────────────────────────────────────────────
keys = row_keys("ABC", [(1, 1, 2), (1, 2, 1), (2, 1, 1), (2, 2, 2), (3, 1, 3), (3, 3, 1)])
answer("nx-dbms-03-02-q01", choices(A="A" in keys, B="AB" in keys, C="BC" in keys, D="AC" in keys))
# Loans that the rules of the library allow: one copy goes out at most once a day, everything else may repeat.
loan = [(1, 7, 1, 1), (1, 7, 2, 3), (1, 8, 1, 1), (2, 7, 3, 3), (2, 8, 2, 3), (1, 8, 3, 4)]
cols = ["card", "copy", "out", "back"]
sets = {"A": ["card"], "B": ["copy"], "C": ["copy", "out"], "D": ["card", "copy", "out"]}
sup = {o: superkey(cols, loan, s) for o, s in sets.items()}
answer("nx-dbms-03-02-q02", next(o for o in "ABCD" if sup[o] and not any(superkey(cols, loan, [c for c in sets[o] if c != x]) for x in sets[o])))
bad = [x for x in range(20) if not superkey("PQ", [(4, 7), (5, 7), (4, 9), (5, x), (6, 2)], "PQ") or len({(4, 7), (5, 7), (4, 9), (5, x), (6, 2)}) < 5]
assert len(bad) == 1
answer("nx-dbms-03-02-q03", bad[0])
rows = [(1, 2, 3), (1, 2, 4), (2, 2, 5)]
later = rows + [(3, 3, 5)]
answer("nx-dbms-03-02-q04", choices(A=not superkey("ABC", rows, "AB"), B=superkey("ABC", later, "C"), C=not superkey("ABC", rows, "B"), D=superkey("ABC", later, "ABC")))
answer("nx-dbms-03-02-q05", letter("nx-dbms-03-02-q05", "unless a was declared"))

# ── foreign-keys ────────────────────────────────────────────────────────────
shop = {"tables": [{"name": "orders", "cols": ["ono", "cid"], "key": "ono", "rows": [[1, 1], [2, 2]]}, {"name": "customer", "cols": ["cid", "name"], "key": "cid", "rows": [[1, "x"], [2, "y"]]}], "refs": [{"from": "orders", "col": "cid", "to": "customer"}]}
answer("nx-dbms-03-03-q01", choices(A=may_insert(shop, "customer", [3, "z"]), B=delete(shop, "orders", 1) is not None, C=may_update(shop, "orders", 1, "cid", None), D=may_update(shop, "customer", 1, "name", "w")))
firm = {"tables": [{"name": "emp", "cols": ["eno", "dno"], "key": "eno", "rows": []}, {"name": "dept", "cols": ["dno", "name"], "key": "dno", "rows": []}], "refs": [{"from": "emp", "col": "dno", "to": "dept"}]}
refused = [not may_insert(firm, t, r) for t, r in (("emp", [7, None]), ("dept", [None, "Sales"]), ("dept", [9, None]))]
answer("nx-dbms-03-03-q02", "ABC"[refused.index(True)] if sum(refused) == 1 else "D")
legal = [(set(x), set(y), set(t)) for t in [(1, 2, 3)] for x in itertools.product(t, repeat=2) for y in itertools.product(t, repeat=2)]
empty = {"A": all(not x - y for x, y, t in legal), "B": all(not t - x for x, y, t in legal), "C": all(not (x | y) - t for x, y, t in legal), "D": all(not x & y for x, y, t in legal)}
answer("nx-dbms-03-03-q03", *[o for o, e in empty.items() if e])
answer("nx-dbms-03-03-q04", choices(A=True, B="head_id" == "teacher_id", C=True, D=True))
diamonds = {"writes": 2, "has": 1, "borrows": 1, "invites": 1}  # M:N: a table with two foreign keys; every other diamond is one column or group
answer("nx-dbms-03-03-q05", sum(diamonds.values()))

# ── referential-actions ─────────────────────────────────────────────────────
answer("nx-dbms-03-04-q01", len(wave([(1, 1), (2, 1), (3, 2), (4, 2), (5, 4), (6, 5), (7, 3), (8, 1)], 2)))
T = lambda name, cols, rows: {"name": name, "cols": cols.split(), "key": cols.split()[0], "rows": rows}  # noqa: E731
F = lambda a, col, b, act: {"from": a, "col": col, "to": b, "onDelete": act}  # noqa: E731
four = {"tables": [T("A", "a", [[1]]), T("B", "b a", [[10, 1], [11, 1]]), T("C", "c b", [[20, 10], [21, 11], [22, 11]]), T("D", "d c", [[30, 20], [31, 21]])], "refs": [F("B", "a", "A", "cascade"), F("C", "b", "B", "set null"), F("D", "c", "C", "cascade")]}
answer("nx-dbms-03-04-q02", len(delete(four, "A", 1)[0]))
home = {"tables": [T("parent", "pid", [[5]]), T("child", "cno pid", [[1, 5]])], "refs": [F("child", "pid", "parent", "cascade")]}
gone, after = delete(home, "child", 1)
assert gone == [] and after["tables"][0]["rows"] == [[5]]
answer("nx-dbms-03-04-q03", letter("nx-dbms-03-04-q03", "nothing"))
answer("nx-dbms-03-04-q04", choices(A=True, B=len(wave([(1, 2), (2, 3), (3, 1)], 1)) == 2, C=delete(home, "child", 1) is not None, D=False))
dept, emp = [[1, 7], [2, 9]], [[7, 1], [8, 1], [9, 2]]
answer("nx-dbms-03-04-q05", 1 + sum(e[1] == 1 for e in emp))

all_answered("nx-dbms-03-")
