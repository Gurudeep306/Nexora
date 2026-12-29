"""The answers of chapter 11's own practice questions, worked out from the words of each question."""
import itertools
from fractions import Fraction as F

from _lib_cost import all_trees, block_loop, even, external_sort, hash_join, index_loop, join_count, merge_join, size_of, tuple_loop
from _practice import BANK, all_answered, answer, choices

one = lambda b: [[0]] * b  # noqa: E731
runs = lambda b, m: external_sort(one(b), m)[0]  # noqa: E731
number = lambda x: int(x) if x == int(x) else float(x)  # noqa: E731


def the(qid, holds):
    """The one option for which holds(text) is true."""
    got = [o["l"] for o in BANK[qid]["options"] if holds(o["t"])]
    assert len(got) == 1, (qid, got)
    answer(qid, got[0])


def first_out(op, data):
    """How many rows an operator reads before its first row comes out."""
    seen = []
    for i, x in enumerate(data, 1):
        seen.append(x)
        if op(seen):
            return i
    return len(data)


# ── life-of-a-query ─────────────────────────────────────────────────────────
needs = {3: set(), 2: {3}, 4: {2, 3}, 1: {2, 3, 4}}  # what must be finished before a step
order = next(p for p in itertools.permutations(needs) if all(needs[x] <= set(p[:i]) for i, x in enumerate(p)))
the("nx-dbms-11-01-q01", lambda t: t == ", ".join(map(str, order)))
data = [9.1, 8.2, 7.5, 6.9]
waits = lambda seen: False  # noqa: E731  a sort knows its first row only at the end: a smaller one may follow
answer("nx-dbms-11-01-q02", choices(A=first_out(waits, data) == 4, B=first_out(lambda s: s[-1] > 8, data) == 4, C=first_out(waits, data) == 4, D=first_out(lambda s: True, data) == 4))
r, partner = range(500), {i: i % 7 for i in range(500)}
joined = [(x, partner[x]) for x in r]
kept = [x for x in r if x < 40]
answer("nx-dbms-11-01-q03", (len(joined) + sum(x < 40 for x, _ in joined)) - (len(kept) + len([(x, partner[x]) for x in kept])))
the("nx-dbms-11-01-q04", lambda t: "algorithm" in t)  # what a tree of operators leaves open: figure `life`, `ways`
found, read = 0, 0
while found < 3:
    read += 1
    found += read % 10 == 0
answer("nx-dbms-11-01-q05", read)

# ── estimating-sizes ────────────────────────────────────────────────────────
cells = [(m, a) for m in range(1, 11) for a in range(1, 5)]
answer("nx-dbms-11-02-q01", number(F(500 * sum(m >= 9 or a == 4 for m, a in cells), len(cells))))
values = range(11, 36)
answer("nx-dbms-11-02-q02", number(F(750 * sum(v == 12 or v >= 30 for v in values), len(values))))
some = [(F(p, 10), F(q, 10)) for p in range(11) for q in range(11)]
answer("nx-dbms-11-02-q03", choices(
    A=all(p * q == 1 - (1 - p) - (1 - q) + (1 - p) * (1 - q) for p, q in some),
    B=all(p + q - p * q <= p + q for p, q in some),
    C=join_count(120, 120, 6, 12) > join_count(120, 120, 6, 6),
    D=all(join_count(n, k, k, k) == n for n, k in ((60, 6), (120, 12), (7, 7)))))
answer("nx-dbms-11-02-q04", join_count(2000, 500, 40, 50))
city = even(400, 25)
answer("nx-dbms-11-02-q05", sum(city[customer] == 3 for customer in even(8000, 400)))

# ── external-sorting ────────────────────────────────────────────────────────
answer("nx-dbms-11-03-q01", runs(130, 12)[0])
answer("nx-dbms-11-03-q02", external_sort(one(300), 7)[1])
answer("nx-dbms-11-03-q03", max(b for b in range(11, 200) if len(runs(b, 11)) <= 2))
answer("nx-dbms-11-03-q04", choices(
    A=all(runs(b, m)[0] >= b / m for b in range(1, 60) for m in range(3, 12)),
    B=all(len(runs(m * m, m)) > 2 and len(runs(m * (m - 1), m)) == 2 for m in range(3, 12)),  # M runs need more than M frames
    C=len(runs(1000, 80)) * 2 <= len(runs(1000, 40)),
    D=all(len(runs(b, m)) == 1 for m in range(3, 12) for b in range(1, m + 1))))
assert len(runs(500, 20)) == 3
answer("nx-dbms-11-03-q05", next(m for m in range(20, 60) if len(runs(500, m)) == 2) - 20)

# ── nested-loop-joins ───────────────────────────────────────────────────────
answer("nx-dbms-11-04-q01", min(block_loop(40, 300, 12), block_loop(300, 40, 12)))
T, U = [[0] * 30] * 30, [[0] * 40] * 15
the("nx-dbms-11-04-q02", lambda t: int(t.replace(",", "")) == min(tuple_loop(T, U), tuple_loop(U, T)))
answer("nx-dbms-11-04-q03", next(m for m in range(3, 99) if block_loop(60, 1, m) - 60 <= 5))
costs = dict(A=index_loop([[0] * 10] * 10, 4), B=block_loop(10, 250), C=block_loop(250, 10), D=external_sort(one(10), 3)[1] + block_loop(10, 250))
assert (costs["A"], costs["B"], costs["C"]) == (410, 2510, 2750)
answer("nx-dbms-11-04-q04", min(costs, key=costs.get))
answer("nx-dbms-11-04-q05", max(n for n in range(1000) if 50 + sum(6 for _ in range(n)) < 2000))

# ── sort-hash-joins ─────────────────────────────────────────────────────────
answer("nx-dbms-11-05-q01", hash_join(150, 500, 32))
answer("nx-dbms-11-05-q02", merge_join(90, 500, 11, s_sorted=True))
x, y = [1, 4, 4, 7, 9], [2, 4, 7, 8]
less = {(a, b) for a in x for b in y if a < b}
in_buckets = {(a, b) for a, b in less if a % 3 == b % 3}
merged = [a for a in sorted(x) for b in sorted(y) if a == b]
answer("nx-dbms-11-05-q03", choices(
    A=False,  # hash_join() never asks for an order: its cost has no such argument
    B=merged == sorted(merged),
    C=in_buckets == less,
    D=merge_join(200, 400, 22, True, True) == 200 + 400))
equal = {(a, b) for a in x for b in y if a == b}
loops = {(a, b) for a in x for b in y if a < b}
answer("nx-dbms-11-05-q04", next(k for k, got in dict(A=in_buckets, B=equal, C=loops, D=equal).items() if got == less))
answer("nx-dbms-11-05-q05", next(m for m in range(3, 99) if hash_join(90, 700, m) == 3 * 790))

# ── optimisation ────────────────────────────────────────────────────────────
rs, ss = [(1, 5), (1, 6), (2, 5)], [(5, 2), (6, 3), (7, 2)]
nat = lambda p, q: {(a, b, c) for a, b in p for b2, c in q if b == b2}  # noqa: E731
want = {(a, b, c) for a, b, c in nat(rs, ss) if a == 1 and c == 2}
ra, sc = [x for x in rs if x[0] == 1], [x for x in ss if x[1] == 2]
right = dict(A=nat(ra, sc) == want, B=False, C=nat(ra, ss) == want, D={(a, b, c) for a, b in ra for _, c in sc} == want)  # B names columns that are not there
answer("nx-dbms-11-06-q01", choices(**right)[0])
assert sum(right.values()) == 1
# r: B runs through all 2000 keys for every value of A in turn; C = B mod 10.
left = [(i // 200, i % 2000) for i in range(6000)]
assert len({a for a, _ in left}) == 30
answer("nx-dbms-11-06-q02", len([1 for a, b in left if a == 7 and b % 10 == 3]))
tables = [set(t) for n in range(3) for t in itertools.combinations([(1, 2), (1, 3), (2, 2)], n)]
hold = dict.fromkeys("ABCD", True)
for r_, s_ in itertools.product(tables, repeat=2):
    p = lambda t: t[1] == 2  # noqa: E731
    hold["A"] &= {t for t in r_ | s_ if p(t)} == {t for t in r_ if p(t)} | {t for t in s_ if p(t)}
    hold["B"] &= {t[:1] for t in r_ - s_} == {t[:1] for t in r_} - {t[:1] for t in s_}
    j = lambda a, b, outer=False: {(*t, u[1]) for t in a for u in b if t[0] == u[0]} | ({(*t, None) for t in a if not any(t[0] == u[0] for u in b)} if outer else set())  # noqa: E731
    hold["C"] &= {t for t in j(r_, s_) if p(t)} == j({t for t in r_ if p(t)}, s_)
    hold["D"] &= {t for t in j(r_, s_, True) if t[2] == 2} == j(r_, {t for t in s_ if p(t)}, True)
answer("nx-dbms-11-06-q03", choices(**hold))
n, share = dict(X=1000, Y=500, Z=20), dict(XY=1 / 500, YZ=1 / 20)
pair = {f"${a}$ and ${b}$": size_of((a, b), n, share) for a, b in ("XY", "YZ", "XZ")}
assert sorted(pair.values()) == [500, 1000, 20_000]
the("nx-dbms-11-06-q04", lambda t: t == min(pair, key=pair.get))
is_deep = lambda t: isinstance(t, str) or (isinstance(t[1], str) and is_deep(t[0]))  # noqa: E731
answer("nx-dbms-11-06-q05", sum(not is_deep(t) for t in all_trees("ABCD")))

all_answered("nx-dbms-11-")
