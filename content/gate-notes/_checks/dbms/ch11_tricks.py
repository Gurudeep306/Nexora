"""Chapter 11: every trick where it works and where it is said to fail, every folded example, and each past question with its trick."""
import itertools
import math
import random
import re
from fractions import Fraction as F

from _figs11 import FIGS
from _lib_cost import all_trees, best_middle, block_loop, even, external_sort, hash_join, index_loop, join_count, merge_join, middle, select_count, size_of, tables_in, tuple_loop
from _tricks import finish, proves
from college import rows
from dbmslib import BANK, key, options, pick

rnd = random.Random(11)
one = lambda b: [[0]] * b  # noqa: E731  a file of b blocks with one record in each
runs = lambda b, m: external_sort(one(b), m)[0]  # noqa: E731
file = lambda n, b: [[0] * (n // b)] * b  # noqa: E731  n rows in b full blocks
E, S, C = rows("enrolled"), rows("student"), rows("course")
marks = lambda test: [e for e in E if e["marks"] is not None and test(e["marks"])]  # noqa: E731


def said(qid, *parts):
    """The numbers used here stand in the question."""
    text = BANK[qid]["text"].replace(" ", "")
    for p in parts:
        assert p.replace(" ", "") in text, f"{qid}: {p} is not in the question"


# ────────────────────────────────────────────────────────────────── 1  life-of-a-query
KNOWS = [("parser", {"grammar"}), ("catalog", {"grammar", "names"}), ("optimiser", {"grammar", "names", "sizes"}), ("executor", {"grammar", "names", "sizes", "rows"})]


@proves("trick-needs")
def the_first_part_that_knows():
    """The first part that has what is needed finds the mistake; a value written in the text needs no row."""
    first = lambda need: next(part for part, has in KNOWS if need <= has)  # noqa: E731
    need = [{"grammar"}, {"names"}, {"rows"}]
    assert [first(n) for n in need] == [g["answer"] for g in FIGS["who"]["gaps"]] and first({"sizes"}) == "optimiser"
    assert first(set()) != "executor"  # 1 / 0


def read_until(data, test, wanted=1, sort=None):
    """Rows read until `wanted` rows came out, without and with a sort in the plan."""
    if sort:
        return len(data)
    got = 0
    for i, x in enumerate(data, 1):
        got += bool(test(x))
        if got == wanted:
            return i
    return len(data)


@proves("trick-last-row", "ex-first-row", "ex-blocking", "ex-limit")
def last_row():
    """The smallest value can move to the last row and change the first answer; a filter's first answer cannot change that way."""
    cg = [s["cgpa"] for s in S]
    assert min(cg[:-1]) != min(cg[:-1] + [0]) and next(x for x in cg if x > 8) == next(x for x in cg + [10] if x > 8)
    assert min(sorted(cg)) == sorted(cg)[0]  # sorted already: the first row is the answer
    assert read_until(E, lambda e: e["course_id"] == "C3") == 3 and len(E) == 12
    cs = sorted((s for s in S if s["dept_id"] == "CS"), key=lambda s: s["cgpa"])
    assert (cs[0]["name"], cs[0]["cgpa"], len(cs)) == ("Ravi", 8.2, 3) and read_until(S, None, sort="cgpa") == 8
    high = lambda e: e["marks"] is not None and e["marks"] > 90  # noqa: E731
    assert [i for i, e in enumerate(E, 1) if high(e)] == [3, 9] and read_until(E, high, 2) == 9 and read_until(E, high, 2, sort="marks") == 12


# ────────────────────────────────────────────────────────────────── 2  estimating-sizes
def field(a, b, test, n):
    """n rows spread evenly over all pairs of values."""
    cells = list(itertools.product(a, b))
    return F(n * sum(test(x, y) for x, y in cells), len(cells))


@proves("trick-losers", "ex-and", "ex-not", "ex-three", "cse-2021-1-cs-23")
def losers():
    """1 − (1 − p)(1 − q) is the share for OR when all pairs are equally likely; on one column two values never overlap."""
    for _ in range(40):
        A, B = range(rnd.randint(2, 9)), range(rnd.randint(2, 9))
        i, j = rnd.randint(0, len(A)), rnd.randint(0, len(B))
        assert field(A, B, lambda x, y: x < i or y < j, 1) == 1 - (1 - F(i, len(A))) * (1 - F(j, len(B)))
    assert 1 - F(1, 2) * F(2, 3) == F(2, 3)
    six = [v == 1 or v == 2 for v in range(1, 7)]
    assert F(sum(six), 6) == F(1, 6) + F(1, 6) != 1 - F(5, 6) ** 2
    assert field(range(1, 9), range(1, 7), lambda a, b: a <= 3 and b >= 5, 960) == 120
    assert field(range(1, 7), range(1, 11), lambda a, b: a != 4 or b <= 2, 1200) == 1040
    assert 800 * (1 - F(1, 2) * F(3, 4) * F(4, 5)) == 560
    said("cse-2021-1-cs-23", "1200 tuples", "from 6 to 20", "from 1 to 20", "(A>10)\\vee(B=18)")
    got = field(range(6, 21), range(1, 21), lambda a, b: a > 10 or b == 18, 1200)
    assert got == 820 and 1200 * F(5, 15) * F(19, 20) == 380 and 1200 * F(10, 15) * F(1, 20) == 40
    assert "819 to 820" in BANK["cse-2021-1-cs-23"]["answer"]  # the other range, 205, is not reached by this reading


@proves("trick-fence", "ex-interval", "it-2007-cs-65")
def fence():
    """Whole numbers are counted with both ends; an interval is measured."""
    assert len(range(6, 21)) == 20 - 6 + 1 == 15 and select_count(6, 20, lambda x: x > 10) == (10, 15)
    d = FIGS["ex-interval"]
    fine = [d["min"] + (i + F(1, 2)) * F(d["max"] - d["min"], d["n"]) for i in range(d["n"])]  # evenly spread, not whole numbers
    assert sum(x <= d["v"] for x in fine) == 150 and F(350, 800) != F(1, 4)
    said("it-2007-cs-65", "1000 tuples", "A\\le100", "[0, 500]")
    fine = [(i + F(1, 2)) / 2 for i in range(1000)]
    got = sum(x <= 100 for x in fine)
    pick("it-2007-cs-65", {o: int(t) == got for o, t in options("it-2007-cs-65").items()})
    assert select_count(0, 5, lambda x: x <= 1) == (2, 6)


@proves("trick-key-side", "ex-fk", "ex-more-values", "ex-filter-join")
def key_side():
    """Each row finds one row on the key side, so the other side's rows are the answer; without a key the product of the groups counts."""
    for n, k in ((60, 6), (120, 12), (35, 7)):
        assert join_count(n, k, k, k) == n
    assert join_count(60, 6, 6, 6) == 60 and join_count(80, 70, 4, 7) == 800 == 80 * 70 // 7
    dept, course = even(200, 4), even(24_000, 200)
    assert sum(dept[c] == 0 for c in course) == 6000 and dept.count(0) == 50 and course.count(0) == 120
    assert sum(c < 100 for c in course) == 12_000  # half of the courses are left: half of the rows find one


# ────────────────────────────────────────────────────────────────── 3  external-sorting
@proves("trick-divide", "ex-fits", "ex-no-write")
def divide():
    """The numbers after each division are the runs after each pass; dividing by M every time can lose a pass."""
    for _ in range(200):
        b, m = rnd.randint(1, 400), rnd.randint(3, 25)
        n = [math.ceil(b / m)]
        while n[-1] > 1:
            n.append(math.ceil(n[-1] / (m - 1)))
        assert n == runs(b, m)
    assert runs(90, 4) == [23, 8, 3, 1]
    assert runs(500, 11) == [46, 5, 1] and external_sort(one(500), 11)[1] - 500 == 2500
    assert external_sort(FIGS["ex-fits"]["blocks"], 3)[1] == 6


@proves("trick-two-passes", "ex-three-way", "ex-one-more", "ex-backwards")
def two_passes():
    """Two passes reach exactly M(M − 1) blocks, three reach M(M − 1)²."""
    for m in range(3, 9):
        for p, most in ((2, m * (m - 1)), (3, m * (m - 1) ** 2)):
            assert len(runs(most, m)) == p and len(runs(most + 1, m)) == p + 1
    assert 31 * 30 == 930
    assert next(m for m in range(3, 40) if len(runs(900, m)) == 2) == 31 and 30 * 29 == 870
    assert min(m for m in range(3, 9) if len(runs(3 * m, m)) == 2) == 4
    assert [runs(240, m) for m in (16, 17, 60, 15)] == [[15, 1], [15, 1], [4, 1], [16, 2, 1]]
    assert [external_sort(one(240), m)[1] for m in (16, 17, 60, 15)] == [960, 960, 960, 1440]


# ────────────────────────────────────────────────────────────────── 4  nested-loop-joins
@proves("trick-dense", "ex-swap", "it-2005-cs-82-1")
def dense():
    """Row by row, the table with fewer rows in a block is the better outer one; block by block this can be wrong."""
    for _ in range(150):
        p, b, q, c = (rnd.randint(1, 5) for _ in range(4))
        r, s = file(p * b, b), file(q * c, c)
        outer_r, outer_s = tuple_loop(r, s), tuple_loop(s, r)
        if p != q:
            assert (outer_r < outer_s) == (p < q) or abs(p - q) * b * c <= abs(b - c)
            if b * c > abs(b - c):
                assert (outer_r < outer_s) == (p < q)
        elif b != c:
            assert (outer_r < outer_s) == (b < c)
    r, s = file(4, 4), file(12, 2)
    assert (tuple_loop(r, s), tuple_loop(s, r)) == (12, 50) and block_loop(2, 4) < block_loop(4, 2)
    said("it-2005-cs-82-1", "2000 records and occupies 80 disk blocks", "400 records and occupies 20 disk blocks")
    t1, t2 = file(2000, 80), file(400, 20)
    best = min(tuple_loop(t1, t2), tuple_loop(t2, t1))
    assert best == tuple_loop(t2, t1) == 32_020 and (len(t1[0]), len(t2[0])) == (25, 20)
    pick("it-2005-cs-82-1", {o: int(t) == best for o, t in options("it-2005-cs-82-1").items()})


@proves("trick-product", "ex-uneven", "ex-rounding", "cse-2014-2-cs-30", "it-2005-cs-82-2")
def product():
    """With one frame for each table the two orders differ by b_s − b_r; with loads, rounding can turn it round."""
    for b, c in itertools.product(range(1, 12), repeat=2):
        assert block_loop(c, b) - block_loop(b, c) == c - b
    assert (block_loop(20, 80), block_loop(80, 20)) == (1620, 1680)
    assert (block_loop(7, 4, 4), block_loop(4, 7, 4)) == (23, 18) and (block_loop(7, 8, 6), block_loop(8, 7, 6)) == (23, 22)
    said("cse-2014-2-cs-30", "3 buffers", "size(r(R)) < size(s(S))")
    assert all(block_loop(b, c, 3) < block_loop(c, b, 3) for c in range(2, 20) for b in range(1, c))
    pick("cse-2014-2-cs-30", {"A": True, "B": False, "C": False, "D": False})  # block_loop() never looks at how many rows match
    t1, t2 = file(2000, 80), file(400, 20)
    less = tuple_loop(t2, t1) - min(block_loop(20, 80), block_loop(80, 20))
    assert less == 30_400 == (400 - 20) * 80
    pick("it-2005-cs-82-2", {o: int(t) == less for o, t in options("it-2005-cs-82-2").items()})


@proves("trick-turn", "ex-dive", "ex-turn", "ex-scattered")
def turn():
    """Below (other − b_r) / c rows the index is cheaper, above it is not."""
    for b, c, other in ((200, 4, 1800), (100, 5, 1200)):
        t = (other - b) // c
        cost = lambda n: b + index_loop([[0] * n], c) - 1  # noqa: E731,B023  n rows are left, and b blocks were read to find them
        assert cost(t) == other and cost(t - 1) < other < cost(t + 1)
    assert (1800 - 200) // 4 == 400 and (1200 - 100) // 5 == 220
    assert len([e for e in E if e["course_id"] == "C2"]) == 2 and not [e for e in E if e["course_id"] == "C6"]
    assert 1 + 3 + 2 == 6
    matches = join_count(500, 10_000, 500, 500) // 500
    assert matches == 20 and index_loop(file(500, 20), 3 + matches) == 11_520 and index_loop(file(500, 20), 3 + 1) == 2020


@proves("cse-2006-cs-69")
def filter_before_or_after():
    """Both plans give the same rows, a course can come twice, and one database is against each of the two timing claims."""
    enrolled = [(1, "DB"), (2, "DB"), (2, "OS"), (3, "CN")]
    paid = {1: 6000, 2: 9000, 3: 10000, 4: 7000, 5: 8000}

    def plan(x, before):
        """The rows, the dives into the index and the checks of an amount."""
        out, dives, checks = [], 0, 0
        for student, amount in paid.items():
            if before:
                checks += 1
                if amount <= x:
                    continue
            dives += 1
            for who, course in enrolled:
                if who == student:
                    if not before:
                        checks += 1
                        if amount <= x:
                            continue
                    out.append(course)
        return sorted(out), dives, checks
    for x in range(5000, 10001, 500):
        assert plan(x, True)[0] == plan(x, False)[0]
    assert plan(5000, True)[0].count("DB") == 2
    few, all_ = plan(9000, True), plan(9000, False)
    assert few[1] < all_[1]  # (D): plan 1 dives less, so it is not slower
    assert plan(5000, True)[1] == plan(5000, False)[1] and plan(5000, True)[2] > plan(5000, False)[2]  # (C): plan 1 checks more here
    pick("cse-2006-cs-69", {"A": False, "B": True, "C": False, "D": False})


# ────────────────────────────────────────────────────────────────── 5  sort-hash-joins
@proves("trick-three", "ex-tiny", "ex-twice", "ex-frames")
def three_times():
    """3(b_r + b_s) while the smaller table has at most (M − 1)(M − 2) blocks and does not fit as a whole."""
    for m in range(3, 25):
        for b in range(1, (m - 1) * (m - 2) + 9):
            got = hash_join(b, 700, m) / (b + 700)
            assert got == 1 if b <= m - 2 else got == 3 if b <= (m - 1) * (m - 2) else got > 3
    assert 200 <= 21 * 20 and hash_join(200, 400, 22) == 1800
    assert hash_join(10, 300, 14) == block_loop(10, 300, 14) == 310 < merge_join(10, 300, 14)
    assert hash_join(100, 300, 8) == 2000 and (math.ceil(100 / 7), math.ceil(15 / 7)) == (15, 3)
    assert {next(m for m in range(3, 99) if hash_join(200, big, m) == 3 * (200 + big)) for big in (200, 400, 9000)} == {16}


@proves("trick-sorted", "ex-equal", "ex-one-sorted")
def sorted_already():
    """Each sorted table strikes its own term."""
    assert merge_join(200, 400, 22, True, True) == 600 and merge_join(200, 400, 22) == 3000
    assert merge_join(200, 400, 22, s_sorted=True) == 1400 < hash_join(200, 400, 22) == 1800
    by_name = sorted([(3, "a"), (1, "b"), (2, "c")], key=lambda t: t[1])
    assert [t[0] for t in by_name] != sorted(t[0] for t in by_name)  # an order by another column is no order here
    d = FIGS["ex-equal"]
    assert sum(x == y for x in d["left"] for y in d["right"]) == 6


# ────────────────────────────────────────────────────────────────── 6  optimisation
def outer(a, b, on):
    """a ⟕ b"""
    out = []
    for x in a:
        got = [y for y in b if y[on] == x[on]]
        out += [{**y, **x} for y in got] or [{**dict.fromkeys(b[0] if b else [], None), **x}]
    return out


@proves("trick-own-columns", "ex-both-sides", "ex-too-narrow", "ex-saved")
def own_columns():
    """A condition may sink below a join to the table with its columns, but not to the inner side of an outer join."""
    inner = lambda a, b, on: [{**y, **x} for x in a for y in b if x[on] == y[on]]  # noqa: E731
    second = [s for s in S if s["year"] == 2]
    above = [x for x in inner(S, E, "roll") if x["year"] == 2 and x["marks"] is not None and x["marks"] > 70]
    assert inner(second, marks(lambda m: m > 70), "roll") == above
    assert (len(S), len(second), len(marks(lambda m: m > 70)), len(above), len(inner(S, E, "roll"))) == (8, 3, 8, 3, 12)
    top = {x["roll"] for x in outer(S, E, "roll") if x["marks"] is not None and x["marks"] > 80}
    low = {x["roll"] for x in outer(S, marks(lambda m: m > 80), "roll")}
    assert (len(top), len(low)) == (3, 8)
    assert "roll" not in {"name"} and len(inner(S, marks(lambda m: m > 85), "roll")) == 5
    # 10,000 students in 20 departments, 50,000 enrolments, every tenth above 90 marks
    cs = {s for s, d in enumerate(even(10_000, 20)) if d == 0}
    made = sum(1 for i in range(50_000) if (i // 10_000 * 2 + i // 20) % 10 == 0 and i % 10_000 in cs)
    assert len(cs) == 500 and made == 250 == 500 * 5000 // 10_000


@proves("trick-strike-first", "it-2007-cs-68")
def strike_first():
    """An option that tests a missing column is struck; of the two that are left, A keeps account and depositor apart."""
    qid = "it-2007-cs-68"
    said(qid, "b-Schema = (b-name, b-city, assets)", "a-Schema = (a-num, b-name, bal)", "d-Schema = (c-name, a-number)", "much bigger than the branch relation")
    cols = dict(branch={"b-name", "b-city", "assets"}, account={"a-num", "b-name", "bal"}, depositor={"c-name", "a-number"})
    allowed = {}
    for o, t in options(qid).items():
        t = t.replace("\\text{-}", "-").replace(" ", "")
        tests = re.findall(r"\\sigma_\{((?:[^{}]|\{[^}]*\})*)\}(branch|account|depositor)", t)
        allowed[o] = all(c in cols[table] for cond, table in tests for c in re.findall(r"(b-city|bal)(?==)", cond))
    assert allowed == dict(A=True, B=True, C=False, D=False)
    # 20 branches (one in Agra), 2000 accounts (a tenth of them empty), 3000 depositors
    branch = [(b, "Agra" if b == 0 else "Pune") for b in range(20)]
    account = [(a, a % 20, 0 if a // 20 % 10 == 0 else 5) for a in range(2000)]
    depositor = [(f"c{i}", i % 2000) for i in range(3000)]
    agra = [b for b, city in branch if city == "Agra"]
    a1 = [a for b in agra for a in account if a[1] == b]
    a2 = [a for a in a1 if a[2] == 0]
    owners = {}
    for c, a in depositor:
        owners.setdefault(a, []).append(c)
    result_a = sorted(c for a in a2 for c in owners.get(a[0], []))
    b1 = [a for a in account if a[2] == 0]
    b2 = [(a, c) for a in b1 for c in owners.get(a[0], [])]
    result_b = sorted(c for a, c in b2 if a[1] in agra)
    assert result_a == result_b and result_a
    middle_a, middle_b = len(a1) + len(a2), len(b1) + len(b2)
    assert middle_a < middle_b
    pick(qid, {o: ok and o == "A" for o, ok in allowed.items()})


@proves("trick-smallest-pair", "ex-chain", "ex-four")
def smallest_pair():
    """With three tables the smallest pair is always right; with four it can be wrong."""
    for _ in range(300):
        n = {k: rnd.choice([1, 5, 20, 100, 900]) for k in "ABC"}
        sh = {k: rnd.choice([1, 0.5, 0.1, 0.01]) for k in ("AB", "BC", "AC")}
        assert abs(min(size_of(tuple(p), n, sh) for p in ("AB", "BC", "AC")) - best_middle(n, sh)) < 1e-5
    n, sh = dict(A=200, B=20, C=10, D=50), dict(AB=0.1, BC=0.5, CD=0.5)
    size = {p: size_of(tuple(p), n, sh) for p in ("AB", "BC", "CD")}
    assert size == dict(AB=400, BC=100, CD=250)

    def holds(t, pair):
        return not isinstance(t, str) and (set(tables_in(t)) == set(pair) or holds(t[0], pair) or holds(t[1], pair))
    assert best_middle(n, sh) == 650 < min(middle(t, n, sh) for t in all_trees(n) if holds(t, "BC")) == 2100
    d = FIGS["ex-chain"]
    assert [size_of(tuple(p), d["rows"], d["share"]) for p in ("AB", "BC", "AC")] == [10, 1000, 10_000] and best_middle(d["rows"], d["share"]) == 10
    d = FIGS["ex-four"]
    size = lambda t: size_of(tuple(t), d["rows"], d["share"])  # noqa: E731
    assert [size(t) for t in ("AB", "BC", "CD", "BCD"[:2])] == [100, 10, 50, 10]
    assert size_of((("B", "C"), "D"), d["rows"], d["share"]) == 10 and size_of((("B", "C"), "A"), d["rows"], d["share"]) == 100
    assert best_middle(d["rows"], d["share"]) == middle(((("B", "C"), "D"), "A"), d["rows"], d["share"]) == 20
    assert middle((("A", "B"), ("C", "D")), d["rows"], d["share"]) == 150


@proves("trick-skip-product")
def skip_product():
    """On large tables a product is larger than a join on a key; two tiny tables beside a huge one turn it round."""
    n = dict(A=1000, B=5000, C=800)
    sh = dict(AB=1 / 1000, BC=1 / 800)
    assert size_of(("A", "C"), n, sh) > max(size_of(("A", "B"), n, sh), size_of(("B", "C"), n, sh))
    n, sh = dict(A=2, B=100_000, C=3), dict(AB=0.01, BC=0.01)
    assert size_of(("A", "C"), n, sh) == 6 and min(size_of(("A", "B"), n, sh), size_of(("B", "C"), n, sh)) == 2000


@proves("ex-count")
def count():
    """Five tables: 5! and 8!/4!."""
    trees = list(all_trees("ABCDE"))
    deep = lambda t: isinstance(t, str) or (isinstance(t[1], str) and deep(t[0]))  # noqa: E731
    assert (sum(map(deep, trees)), len(trees)) == (120, 1680) == (math.factorial(5), math.factorial(8) // math.factorial(4))


if __name__ == "__main__":
    finish("11-query-processing")
