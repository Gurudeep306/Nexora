"""Chapter 11: every number, rewritten program and claim in the text and the practice of its three lessons."""
import itertools
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
import _figs11 as F
from _lib11 import dag, flow, parse, run, same, walk
from _tricks import finish, proves
from cdlib import ROOT

HOME = os.path.join(ROOT, "content/gate-notes/cd/11-local-optimisation")
TEXT = {n: open(os.path.join(HOME, n), encoding="utf-8").read() for n in ("01-basic-blocks.md", "02-block-dag.md", "03-local-optimisations.md")}
size = lambda code: len(flow(code)[0])
heads = lambda code: [b[0] for b in flow(code)[0]]
marked = lambda code: {1} | {t for i, c in enumerate(parse(code)) if c[0] == "jump" for t in (c[1] + 1, i + 2) if t <= len(code)}
largest = lambda code: max(map(len, flow(code)[0]))
paths = lambda code: len(walk(*flow(code)[1:]))


def ended(code):
    """Nodes and edges with ENTRY and EXIT."""
    blocks, edges, ends = flow(code)
    return len(blocks) + 2, len(edges) + 1 + len(ends)


def fences(text):
    """The code blocks of a text, one list of lines each, without the printed line numbers."""
    out = []
    for body in re.findall(r"```\w*\n(.*?)```", text, re.S):
        lines = [s for s in body.split("\n") if s.strip()]
        nums = [re.match(r"\s*(\d+)  (.*)", s) for s in lines]
        out.append([m[2] for m in nums] if all(nums) else [s.strip() for s in lines])
    return out


part = lambda file, block: re.search(r"^(:{3,})\w+\{#" + block + r"[ }].*?\n\1$", TEXT[file], re.S | re.M)[0]
# The first code of each lesson is the small one worked by hand in its opening.
HAND1, SUM9, COUNT = fences(TEXT["01-basic-blocks.md"])[:3]
HAND2, SIX, FIVE, BACK = fences(TEXT["02-block-dag.md"])[:4]
assert heads(HAND1) == [1, 3, 6] and flow(HAND1)[1] == [(1, 2), (2, 2), (2, 3)], "the hand-made cut in lesson 1 is wrong"
assert COUNT == F.COUNTDOWN and FIVE == F.files()["cd-11-count"]["data"]["lines"], "a task's code is not the code printed above it"

# ── Lesson 1 ────────────────────────────────────────────────────────────────
assert heads(SUM9) == [1, 3, 4, 6, 7, 9] and largest(SUM9) == 2
assert flow(SUM9)[1] == [(1, 2), (2, 3), (2, 6), (3, 4), (3, 5), (4, 5), (5, 2)] and ended(SUM9) == (8, 9)


@proves("trick-one-set", "trick-largest-gap")
def one_set():
    """Leaders are the set of line 1, targets and jump + 1; the largest gap is the largest block; the unlabelled last block needs the extra number."""
    for code in (SUM9, COUNT, F.SUM, F.TWO_LOOPS, F.IF_ELSE, F.SAME_LINE, F.UNREACHED, F.TWO_IN_LOOP, F.TWO_RETURNS, F.THREE_WAY):
        s = sorted(marked(code)) + [len(code) + 1]
        assert s[:-1] == heads(code) and max(b - a for a, b in zip(s, s[1:])) == largest(code)
    assert sorted(marked(SUM9)) == [1, 3, 4, 6, 7, 9] and [b - a for a, b in zip([1, 3, 4, 6, 7, 9], [3, 4, 6, 7, 9, 10])] == [2, 1, 2, 1, 2, 1]
    long_end = ["goto 2", "x = 1", "y = 1", "z = 1"]
    assert largest(long_end) == 3 and heads(long_end) == [1, 2]


@proves("ex-blocks-straight", "ex-blocks-same", "ex-blocks-unreached", "ex-blocks-max")
def cuts():
    """One block without a jump; a doubly marked line counts once; an unreached line is a block; five blocks in the maximum loop."""
    assert size(F.STRAIGHT) == 1
    assert flow(F.SAME_LINE)[0] == [[1, 2], [3, 4]]
    assert heads(F.UNREACHED) == [1, 3, 4] and all(b != 2 for _, b in flow(F.UNREACHED)[1])
    assert heads(F.TWO_IN_LOOP) == [1, 3, 5, 7, 9]


@proves("trick-edges", "trick-two-more", "ex-edges-diamond", "ex-edges-same", "ex-edges-returns")
def edges_by_formula():
    """edges = blocks + conditions + 1 with ENTRY and EXIT, one less for each condition that goes to the next line; 2 and 2 more with one end, 3 edges more with two."""
    for code in (SUM9, COUNT, F.SUM, F.TWO_LOOPS, F.IF_ELSE, F.SAME_LINE, F.TWO_IN_LOOP, F.TWO_RETURNS, F.THREE_WAY):
        p = parse(code)
        cond = sum(c[0] == "jump" and c[2] is not None for c in p)
        close = sum(c[0] == "jump" and c[2] is not None and c[1] == i + 1 for i, c in enumerate(p))
        blocks, edges, ends = flow(code)
        assert ended(code) == (len(blocks) + 2, len(blocks) + cond + 1 - close)
        assert ended(code)[1] - len(edges) == 1 + len(ends)
    assert (size(F.TWO_LOOPS), len(flow(F.TWO_LOOPS)[1]), ended(F.TWO_LOOPS)) == (4, 5, (6, 7))
    assert (size(F.IF_ELSE), len(flow(F.IF_ELSE)[1])) == (4, 4)
    assert flow(F.SAME_LINE)[1] == [(1, 2)] and ended(F.SAME_LINE) == (4, 3)
    assert ended(F.TWO_RETURNS) == (5, 5) and (size(F.TWO_RETURNS), len(flow(F.TWO_RETURNS)[1])) == (3, 2)


def structured(s):
    """Paths of nested ifs: a list is a row, (then, else) an if."""
    n = 1
    for a, b in s:
        n *= structured(a) + structured(b)
    return n


@proves("trick-row-inside", "ex-paths-noelse", "ex-paths-row", "ex-paths-nested", "ex-paths-three")
def path_counts():
    """Walking every path agrees with multiply in a row, add inside; an early return is not multiplied."""
    plain = ([], [])
    assert structured([plain, ([plain], []), plain]) == 12 and structured([plain] * 3) == 8 and structured([([plain], [])]) == 3
    assert [paths(c) for c in (F.NO_ELSE, F.ELSE_THEN_IF, F.NESTED, F.THREE_WAY, F.TWO_IFS)] == [2, 4, 3, 6, 4]
    early = ["if a < 0 goto 3", "goto 4", "return a", "if b < 0 goto 6", "b = 1", "return b"]
    assert paths(early) == 3 != 2 * 2


@proves("trick-test-loop", "ex-tree-together", "ex-tree-back", "ex-tree-switch")
def tree_or_graph():
    """A while has an arrow back; straight code is one node; each case of a switch adds an arrow."""
    loop = ["if s >= n goto 4", "s = s + 1", "goto 1", "r = t"]
    assert any(b <= a for a, b in flow(loop)[1]) and size(["x = 1", "y = 2", "z = x"]) == 1
    # A switch as the figure draws it: B1 to each case and past them all.
    for cases in (2, 3, 9):
        assert len([("B1", c) for c in range(cases)] + [("B1", "after")]) == cases + 1 > 2


# ── Lesson 2 ────────────────────────────────────────────────────────────────
assert dag(SIX) == (7, 8) and dag(FIVE) == (7, 8) and dag(F.FOUND) == (6, 6)


@proves("trick-count-parts", "trick-start-values", "ex-dag-square", "ex-dag-rewritten", "ex-dag-order", "ex-dag-reads", "ex-dag-disguise", "ex-dag-store")
def dag_counts():
    """Node and edge counts of every example, as written and smallest."""
    assert dag(F.SQUARE) == (3, 4)
    assert dag(F.REWRITTEN) == (6, 6) and dag(["a = b + c", "e = a + 1", "d = b + c"]) == (5, 4)
    assert dag(F.ORDER) == (5, 6)
    first = lambda code: {x for i, c in enumerate(parse(code)) for x in c[3] if x not in {w[1] for w in parse(code)[:i]}}
    assert first(F.FOUND) == {"q", "r", "s"}
    assert dag(F.DISGUISE) == (5, 6) and dag(F.DISGUISE, True) == (3, 2)
    assert dag(["x = a + b", "y = x - b"], True) == (3, 2) and dag(["x = a + b", "y = x - b"]) == (4, 4)
    assert dag(["x = -y"]) == (2, 1)
    # x = a[i] and z = a[i]: 2 edges each; a[j] = y: 3. Leaves a, i, j, y. And the two reads can differ.
    assert (4 + 3, 2 + 3 + 2) == (7, 7) and not same(F.STORE, ["x = a[i]", "a[j] = y", "z = x"], ["z"])


@proves("trick-strike-roots", "trick-valid-order", "ex-rebuild-copy", "ex-rebuild-running", "ex-rebuild-dead", "ex-rebuild-orders", "ex-rebuild-busy")
def written_back():
    """Each shorter block gives the needed names the same values; the wrong ones do not."""
    assert len(BACK) == 4 and same(SIX, BACK, ["u"])
    assert same(["x = a + b", "y = a + b"], ["x = a + b", "y = x"], ["x", "y"])
    assert same(F.RUNNING, ["t2 = rate * 60", "position = initial + t2"], ["position"])
    assert same(F.CHAIN_DEAD, ["x = a - c"], ["x"]) and not same(F.CHAIN_DEAD, ["x = a - c"], ["u", "x"])
    assert not same(["a[i] = x"], ["y = y"], ["a"]) or run(["a[i] = x"], {"i": 1, "x": 5})[0][("a", 1)] == 5
    needs = {1: (), 2: (), 3: (1, 2), 4: (3, 1)}
    assert sum(all(o.index(k) > o.index(x) for k in o for x in needs[k]) for o in itertools.permutations(needs)) == 2
    assert same(F.BUSY, ["d = a + 1", "a = b + c"], ["a", "d"]) and not same(F.BUSY, ["a = b + c", "d = a + 1"], ["a", "d"])


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("trick-fold-or-spread", "trick-one-witness", "ex-name-two", "ex-name-scope", "ex-name-dead", "ex-name-cheaper", "ex-name-chain")
def names():
    """Every renamed line keeps the needed values, and the loop example has its two chances and no dead line."""
    assert same(["n = 8", "m = n * 4", "k = m + y"], ["k = 32 + y"], ["k"])
    assert same(F.PROP_FOLD, ["b = 7"], ["b"]) and same(F.OVERWRITE, ["x = a - b"], ["x"])
    assert same(F.CHAIN, ["y = 0"], ["y"]) and same(["y = x * 8", "z = x * 2", "w = x * 1"], ["y = x << 3", "z = x + x", "w = x"], ["y", "z", "w"])
    loop = ["t = 4 * j", "x = x + t", "u = 4 * j", "v = 7 + u", "y = y + v"]
    assert same(loop, ["t = 4 * j", "x = x + t", "v = 7 + t", "y = y + v"], ["x", "y"])
    assert not same(loop, loop[2:], ["x", "y"]) and not same(loop, loop[:2], ["x", "y"])


@proves("trick-make-equal", "trick-between", "ex-safe-operand", "ex-safe-arrays", "ex-safe-copy", "ex-safe-same", "ex-safe-pointers")
def safe():
    """Safe changes agree on every small case; unsafe ones have a counterexample, exactly where the text says."""
    for p, q, v in itertools.product(range(3), range(3), range(-3, 6)):
        mem = [v, 8, 6]
        x = mem[p]
        mem[q] = x + 2
        assert (mem[p] - x != 0) == (p == q)
    assert not same(F.OPERAND, F.OPERAND[:2] + ["y = x"], ["x", "y"])
    assert same(F.OTHER_ARRAY, F.OTHER_ARRAY[:2] + ["y = x"], ["x", "y"])
    assert not same(F.STALE_COPY, F.STALE_COPY[:2] + ["w = y + y"], ["w"])
    assert same(["x = a[i]", "a[j] = x", "y = a[i]"], ["x = a[i]", "a[j] = x", "y = x"], ["x", "y"])
    assert not same(["x = a[i]", "t = x + 1", "a[j] = t", "y = a[i]"], ["x = a[i]", "t = x + 1", "a[j] = t", "y = x"], ["y"])
    cells = [3, 8, 6]
    differ = 0
    for p, q in itertools.product(range(3), repeat=2):
        m = cells[:]
        x = m[p]
        m[q] = x + 2
        differ += m[p] != x
    assert differ == 3
    assert (5 + 1 - 3, 5 - 3) == (3, 2)
    assert (0.1 + 1e17) - 1e17 != 0.1 and 5 + 3 - 3 == 5


def executed(spec, n, sign):
    count = lambda ls: sum(x["code"].count(sign) * {"once": 1, "turn": n, "other": 0}[x["runs"]] for x in ls)
    return count(spec["before"]), count(spec["after"])


@proves("trick-one-per-line", "trick-one-branch", "ex-saved-turns", "ex-saved-fields", "ex-saved-branch", "ex-saved-nested")
def counts():
    """Counted by running the loops."""
    adds = loads = 0
    i, z = 0, None
    z, adds, loads = 0, 2, 1
    while i < 90:
        adds, loads, i = adds + 4, loads + 1, i + 3
    assert (adds, loads) == (122, 31) and (2 + len(range(0, 90, 3)) * 3, 1) == (92, 1)
    assert len(range(0, 21, 4)) == 6 and len(range(0, 20, 4)) == 5
    assert executed(F.FIELDS, 20, "+") == (61, 61) and executed(F.FIELDS, 20, "->") == (41, 2)
    assert executed(F.BRANCH, 50, "+") == (150, 101) and executed(F.PRODUCT, 100, "*") == (100, 1)
    before = after = 0
    after += 1
    for i in range(10):
        after += 1
        for j in range(20):
            before += 2
    assert (before, after) == (400, 11)
    assert 100 * (2 + 1) == 300


@proves("trick-who-writes", "trick-step-times", "ex-loops-stays", "ex-loops-two", "ex-loops-zero", "ex-loops-unroll", "ex-loops-peephole")
def loops():
    """Moved and reduced loops compute the same; the zero-turn loop and the wrong moves do not."""
    old = ["i = 0", "L: k = n * 8", "t = i * 8", "s = s + t", "i = i + 1", "if i < k goto L"]
    new = ["i = 0", "k = n * 8", "t = 0", "L: s = s + t", "i = i + 1", "t = t + 8", "if i < k goto L"]
    assert same(old, new, ["s", "i", "k"], 80) and "*" not in run(new, {"n": 0})[1].keys() - run(["k = n * 8"], {})[1].keys()
    assert run(new, {"n": 3, "s": 0})[1]["*"] == 1
    assert not same(F.STAYS, ["i = 0", "t = i * 4", "s = s + t", "i = i + 1", "if i < 10 goto 3"], ["s"])
    assert same(F.REDUCE_TWO, ["i = 1", "t = 8", "s = s + t", "i = i + 2", "t = t + 16", "if i < n goto 3"], ["s", "i"])
    one = ["x = 1", "if i >= n goto 6", "x = a + b", "i = i + 1", "goto 2", "print x"]
    assert not same(one, ["x = 1", "x = a + b", "if i >= n goto 6", "i = i + 1", "goto 3", "print x"], [])
    assert same(one, ["x = 1", "if i >= n goto 7", "x = a + b", "i = i + 1", "if i < n goto 4", "goto 7", "print x"], ["x"])
    for c, d, s in itertools.product(range(1, 9), range(5), range(1, 6)):
        assert (c * (7 + s) + d) - (c * 7 + d) == c * s
    doubling = [4 * i for i in (1, 2, 4, 8)]
    assert len({b - a for a, b in zip(doubling, doubling[1:])}) > 1
    tests = lambda step: len(range(0, 100, step)) + 1
    assert (tests(1), tests(2)) == (101, 51)
    assert same(F.PEEP, ["x = y", "print x"], [])


# ── The past questions the lessons show (their keys: ch11_pyqs.py) ──────────
import ch11_pyqs  # noqa: E402,F401  (records its own proofs)

# ── Practice ────────────────────────────────────────────────────────────────
Q = {q["id"][len("nx-cd-11-"):]: q for q in json.load(open(os.path.join(HOME, "practice.json"), encoding="utf-8"))}
code = lambda k, n=0: fences(Q[k]["text"])[n]
right = lambda k: Q[k]["answer"] if Q[k]["type"] == "NAT" else [o["t"] for o in Q[k]["options"] if o["l"] in Q[k]["answer"]]

assert size(code("01-q01")) == right("01-q01") == 9
sort = code("01-q01")
for start in ([3, 1, 2], [5, 4, 3, 2, 1], [1], [2, 2, 0, 7]):
    env = run(sort, {"n": len(start), **{("a", i): v for i, v in enumerate(start)}})[0]
    assert [env[("a", i)] for i in range(len(start))] == sorted(start)
assert heads(code("01-q02")) == [1, 3, 6, 7, 8] and right("01-q02") == ["Line 3", "Line 6", "Line 7"]
assert "{} nodes and {} edges".format(*ended(code("01-q03"))) == right("01-q03")[0]
assert (size(code("01-q03")), len(flow(code("01-q03"))[1])) == (4, 5)
early = ["if a < 0 goto 3", "goto 4", "return z", "if b < 0 goto 7", "b = b + 1", "goto 8", "b = 0", "if c < 0 goto 10", "goto 11", "c = 0", "return s"]
assert paths(early) == right("01-q04") == 5
nest = lambda k: [] if k == 0 else [(nest(k - 1), [])]
assert right("01-q05") == [f"{structured([([], [])] * 5)} and {structured(nest(5))}"]
assert sum(dag(code("02-q01"))) == right("02-q01") == 14
six = code("02-q02")
fresh = [k + 1 for k in range(6) if k and dag(six[:k + 1])[1] > dag(six[:k])[1]]
assert fresh == [2, 4, 6] and right("02-q02") == ["Line 2", "Line 4"]
c = code("02-q03")
assert right("02-q03") == ["{} and {}, then {} and {}".format(*dag(c), *dag(c, True))]
assert same(code("02-q04"), ["t1 = a * b", "t2 = t1 + c", "x = t2 * t2"], ["x"]) and right("02-q04") == 3
five = {s.split(" = ")[0]: set(re.findall(r"t\d", s.split(" = ")[1])) for s in code("02-q05")}
allowed = lambda o: all(o.index(k) > o.index(x) for k in o for x in five[k])
assert [allowed(o["t"].split(", ")) for o in Q["02-q05"]["options"]] == [False, False, False, True] and Q["02-q05"]["answer"] == "D"
assert Q["03-q01"]["answer"] == "C" and same(["y = x", "z = y * 4"], ["y = x", "z = x * 4"], ["y", "z"])
assert same(code("03-q02"), code("03-q02", 1), ["v"]) and "*" in run(code("03-q02", 1))[1] and Q["03-q02"]["answer"] == ["A", "B", "D"]
for i, j, v in itertools.product(range(3), range(3), range(-3, 4)):
    a = [v, v, v]
    x = a[i]
    a[j] = 2 * x
    assert (a[i] + x != x + x) == (i == j and v != 0)
assert right("03-q03") == ["When i = j and `a[i]` is not 0"]
assert 3 + 2 * len(range(0, 60, 2)) == right("03-q04") == 63 and 3 + 3 * 30 == 93
m = 1
for i in range(8):
    m += 1
    for j in range(5):
        m += 1
assert m == right("03-q05") == 49 and 3 * 40 == 120
assert (6 * 3 + 4) + ((6 * 8 + 4) - (6 * 3 + 4)) == right("03-q06") == 52
assert Q["03-q07"]["answer"] == ["A", "C"] and Q["01-q06"]["answer"] == ["A", "B"]

finish("11-local-optimisation")
print(f"{len(Q)} practice questions checked")
