"""The answers of chapter 17's own practice questions, worked out from the words of each question."""

from _lib_cost import external_sort, hash_join, merge_join
from _practice import all_answered, answer, choices

one = lambda b: [[0]] * b  # noqa: E731
runs = lambda b, m: external_sort(one(b), m)[0]  # noqa: E731

# ── reading-explain ─────────────────────────────────────────────────────────
answer("nx-dbms-17-01-q01", sum(2 for _ in range(350)))
answer("nx-dbms-17-01-q02", 5000 - sum([4700, 250]))
answer("nx-dbms-17-01-q03", round(500 * 1 + 40_000 * 0.01 + 40_000 * 0.0025))
answer("nx-dbms-17-01-q04", choices(A=False, B=True, C=False, D=True))  # the PostgreSQL documentation, Using EXPLAIN
people = [(i % 20, i % 400) for i in range(60_000)]
real = sum(city == 3 and pin == 3 for city, pin in people)
guess = len(people) * (sum(c == 3 for c, _ in people) / len(people)) * (sum(p == 3 for _, p in people) / len(people))
answer("nx-dbms-17-01-q05", round(real / guess))


# ── external-sorting ────────────────────────────────────────────────────────
answer("nx-dbms-17-02-q01", runs(130, 12)[0])
answer("nx-dbms-17-02-q02", external_sort(one(300), 7)[1])
answer("nx-dbms-17-02-q03", max(b for b in range(11, 200) if len(runs(b, 11)) <= 2))
answer("nx-dbms-17-02-q04", choices(
    A=all(runs(b, m)[0] >= b / m for b in range(1, 60) for m in range(3, 12)),
    B=all(len(runs(m * m, m)) > 2 and len(runs(m * (m - 1), m)) == 2 for m in range(3, 12)),  # M runs need more than M frames
    C=len(runs(1000, 80)) * 2 <= len(runs(1000, 40)),
    D=all(len(runs(b, m)) == 1 for m in range(3, 12) for b in range(1, m + 1))))
assert len(runs(500, 20)) == 3
answer("nx-dbms-17-02-q05", next(m for m in range(20, 60) if len(runs(500, m)) == 2) - 20)

# ── sort-hash-joins ─────────────────────────────────────────────────────────
answer("nx-dbms-17-03-q01", hash_join(150, 500, 32))
answer("nx-dbms-17-03-q02", merge_join(90, 500, 11, s_sorted=True))
x, y = [1, 4, 4, 7, 9], [2, 4, 7, 8]
less = {(a, b) for a in x for b in y if a < b}
in_buckets = {(a, b) for a, b in less if a % 3 == b % 3}
merged = [a for a in sorted(x) for b in sorted(y) if a == b]
answer("nx-dbms-17-03-q03", choices(
    A=False,  # hash_join() never asks for an order: its cost has no such argument
    B=merged == sorted(merged),
    C=in_buckets == less,
    D=merge_join(200, 400, 22, True, True) == 200 + 400))
equal = {(a, b) for a in x for b in y if a == b}
loops = {(a, b) for a in x for b in y if a < b}
answer("nx-dbms-17-03-q04", next(k for k, got in dict(A=in_buckets, B=equal, C=loops, D=equal).items() if got == less))
answer("nx-dbms-17-03-q05", next(m for m in range(3, 99) if hash_join(90, 700, m) == 3 * 790))


# ── choosing-indexes ────────────────────────────────────────────────────────
index = sorted((m, d) for m in ("Card", "Cash", "UPI") for d in range(10, 20) for _ in range(3))


def in_one_piece(test):
    """The entries that pass stand side by side."""
    at = [i for i, e in enumerate(index) if test(*e)]
    return at[-1] - at[0] + 1 == len(at)


tests = dict(A=lambda m, d: d == 15, B=lambda m, d: m == "UPI" and d > 15, C=lambda m, d: m == "UPI" or d == 15, D=lambda m, d: m != "UPI" and d == 15)
[only] = [k for k, f in tests.items() if in_one_piece(f)]
answer("nx-dbms-17-04-q01", only)
answer("nx-dbms-17-04-q02", sum(t == 7 and 20 <= d < 27 for t in range(50) for d in range(60) for _ in range(20)))
has = {"pid", "status", "day"}
answer("nx-dbms-17-04-q03", choices(A={"day", "pid"} <= has, B={"seat_no", "pid"} <= has, C={"pid", "status"} <= has, D={"pid", "train_no"} <= has))
answer("nx-dbms-17-04-q04", next(r for r in range(999) if r * 90 > r * 2 + 440 * 4))
answer("nx-dbms-17-04-q05", choices(A=True, B=False, C=False, D=True))

all_answered("nx-dbms-17-")
