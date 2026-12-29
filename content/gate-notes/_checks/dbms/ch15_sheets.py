"""Chapter 15, the formula sheet and the trick sheet: the examples, the tricks and the ten questions, worked out by trying every case."""
import itertools

from _figs15s import CIRCLE, FIGS, GATES, LEAF, ORDERS
from _lib_btree import build, drawn, inner_order, leaf_order, sound
from _lib_cost import block_loop
from _lib_fd import keys, superkeys
from _lib_nf import level
from _lib_schedule import mixes, orders, parse, view_orders
from _practice import answer, choices
from _tricks import finish, proves

FIGS.check()


def supers(n, k):
    """The superkeys of n columns whose only key is the first k: every set is looked at."""
    cols = "ABCDEFGH"[:n]
    return sum(set(cols[:k]) <= set(c) for i in range(n + 1) for c in itertools.combinations(cols, i))


@proves("trick-differ")
def small_case():
    """Two columns do not decide between 2^(n-k) and 2^n - 2^k, three do."""
    assert supers(2, 1) == 2 ** 1 == 2 ** 2 - 2 ** 1
    assert supers(3, 1) == 4 == 2 ** 2 != 2 ** 3 - 2 ** 1 == 6
    assert len(superkeys("ABC", "A -> BC")) == 4


@proves("ex-doubt-node")
def one_key_left():
    """10, 20, 30 into a B-tree of order 3 leaves two nodes with one key."""
    t = build([10, 20, 30], 3, type="b")
    assert sound(t) and drawn(t) == [[[20]], [[10], [30]]]


@proves("ex-doubt-mix")
def three_places():
    """Two steps and one step have three mixes."""
    assert len(list(mixes(parse("r1(X) w1(X)"), parse("w2(X)")))) == 3


@proves("ex-doubt-frames")
def two_rounds():
    """Three frames and an outer table of 2 blocks: the inner one is read twice."""
    assert block_loop(2, 5, 3) == 2 + 2 * 5


@proves("trick-condition")
def condition():
    """With one key, 3NF and BCNF agree on every set of dependencies over three columns; with two keys they may not."""
    sides = [f"{x} -> {y}" for x in ("A", "B", "C", "AB", "AC", "BC") for y in "ABC" if y not in x]
    for n in (1, 2, 3):
        for f in itertools.combinations(sides, n):
            f = "; ".join(f)
            if len(keys("ABC", f)) == 1:
                assert level("ABC", f) != 3, f
    one, two = GATES
    assert len(keys("ABC", one["fds"])) == 1 and level("ABC", one["fds"]) == 2
    assert {"".join(sorted(k)) for k in keys("ABC", two["fds"])} == {"AB", "AC"} and level("ABC", two["fds"]) == 3


@proves("ex-lonely")
def lonely():
    """One of the four orders names a customer who is not there."""
    r, s = ORDERS["r"]["rows"], ORDERS["s"]["rows"]
    assert sum(a[1] == b[0] for a in r for b in s) == 3 and len(r) == 4


@proves("ex-circle")
def circle():
    """No serial order by conflicts, but T1, T2, T3 by view."""
    s = parse(CIRCLE)
    assert not list(orders(s)) and "123" in view_orders(s)


@proves("ex-dense")
def dense():
    """An entry for each record against one for each block."""
    assert 100_000 // 100 == 1000 and 100_000 // 10 // 100 == 100


# ex-leaf: a leaf of two pairs
assert 2 * (10 + 8) + 6 == LEAF["block"] == 42
assert (42 - 6) // 18 == 2 == leaf_order(42, 10, 6, 8) and (42 + 10) // 16 == 3 == inner_order(42, 10, 6)

F, T = "nx-dbms-15-01-q", "nx-dbms-15-02-q"
turn = 60_000 / 60
answer(F + "11", next(k for k, v in dict(A=60_000 / 60, B=30_000 / 60, C=60 / 60, D=60 / 60).items() if v == turn / 2))
answer(F + "12", supers(6, 2))
answer(F + "13", leaf_order(1024, 12, 8, 10))
n, k = 3, 1
answer(F + "14", choices(A=2 ** (n - k) == supers(n, k), B=2 ** n - 2 ** k == supers(n, k), C=2 ** n - 2 ** (n - k) == supers(n, k), D=2 ** (k + 1) == supers(n, k)))
assert [2 ** 1, 2 ** 3 - 2 ** 1, 2 ** 3] == [2, 6, 8] and supers(3, 2) == 2
answer(F + "15", block_loop(100, 400, 12))
answer(T + "11", "ABCD"[level("ABCD", "AB -> CD; D -> B") - 1])
s = range(30)
r = [i % 30 for i in range(68)] + [99] * 12
answer(T + "12", sum(max(1, sum(b == c for c in s)) for b in r))
sch = parse("r1(X) r2(X) w1(X) w2(X)")
answer(T + "13", {(True, True): "A", (False, True): "B", (True, False): "C", (False, False): "D"}[bool(list(orders(sch))), bool(view_orders(sch))])
answer(T + "14", ["A", "C"])   # equality and a list of equalities; see hash-indexes, trick-equals-sign
level_, total = 60_000, 0
while level_ > 1:
    level_ = -(-level_ // 150)
    total += level_
answer(T + "15", total)
finish("15-revision")
print("the two sheets: examples, tricks and ten questions worked out")
