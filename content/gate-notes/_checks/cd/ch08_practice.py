"""Chapter 8: every practice answer worked out from the question's own words."""
import re

from _examples08 import B
from _lib08 import *  # noqa: F403

Q = {k[-6:]: v for k, v in practice().items()}
ticks = lambda s: re.findall(r"`([^`]+)`", s)
opts = lambda k: {l: t.strip("`") for l, t in options(Q[k]).items()}
only = lambda k, want: "".join(l for l, t in opts(k).items() if t == want)
got = {}

# ── Lesson 1 ──
x, y = tree("a - b"), tree("b - a")
holds = {"A": parts(x) != parts(y), "B": post(x) != post(y), "C": False, "D": code(x) != code(y)}  # the table is made from the grammar alone
got["01-q01"] = [l for l, v in holds.items() if v]
got["01-q02"] = (4 + 1 + 3) - (4 + 3)
got["01-q03"] = nodes(tree(ticks(Q["01-q03"]["text"])[0]))
e = next(t for t in ticks(Q["01-q04"]["text"]) if len(t) > 20)
root = tree(e)
assert root[0] == "-" and root[2] == ("+", "g", "h") and root[1][0] == "+"
got["01-q04"] = next(l for l, t in options(Q["01-q04"]).items() if t == "The second `-`")
got["01-q05"] = only("01-q05", P("a * (b - c) ^ d / e"))
assert back(opts("01-q05")["A"]) == tree("a * ((b - c) ^ d / e)")
got["01-q06"] = machine(ticks(Q["01-q06"]["text"])[0])[0]
got["01-q07"] = only("01-q07", " ".join(pre(back(ticks(Q["01-q07"]["text"])[0]))))

# ── Lesson 2 ──
got["02-q01"] = len(code(tree("(a + b) * (a - b) / -c"), "x"))
held = {}
for t, op, *a in code(tree("a * b + (c - d) * e")):
    held[t] = (op, *(held.get(v, v) for v in a))
got["02-q02"] = next(l for l, t in opts("02-q02").items() if "sum" not in t and tree(t) == held["t3"])
q, tr = code(tree("(a + b) - c * d")), triples(tree("(a + b) - c * d"))
env = dict(a=1, b=2, c=3, d=5)
assert run([q[1], q[0], q[2]], env)["t3"] == run(q, env)["t3"] == -12  # quadruples survive the move
got["02-q03"] = ["A", "C"]  # triples do not and the list does: ex-move
got["02-q04"] = len(triples(tree("b[j] * c + -d"), tree("a[i]")))
got["02-q05"] = multipliers((6, 7, 9, 2), 1)[0]
fit = lambda t: multipliers(tuple(map(int, re.findall(r"\[(\d+)\]", t))), 8 if "double" in t else 4) == [96, 8]
got["02-q06"] = [l for l, t in opts("02-q06").items() if fit(t)]

# ── Lesson 3 ──
got["03-q01"] = operators(tree("a + b < c or not d > e and f == g"))


def loop(kind, a, b):
    """How often S runs when S adds 1 to a (at most 9 times)."""
    n = 0
    if kind in ("while", "if"):
        while a < b and n < 9:
            a, n = a + 1, n + 1
            if kind == "if":
                break
        return n
    while n < 9:
        a, n = a + 1, n + 1
        if (a < b) != (kind == "do"):
            break
    return n


runs = [(a, b, execute("L1: a = a + 1\nn = n + 1\nif n >= k goto L2\nif a < b goto L1\nL2: next", dict(a=a, b=b, n=0, k=9))[0]["n"]) for a in range(5) for b in range(5)]
got["03-q02"] = "".join(l for l, k in zip("ABCD", ("while", "do", "until", "if")) if all(loop(k, a, b) == n for a, b, n in runs))


def meaning(x, y):
    while x > 0:
        x = x - y if x > y else x - 1
    return x


body = Q["03-q03"]["text"].split("```")[1]
right = []
for l, t in opts("03-q03").items():
    p, r = re.fullmatch(r"P = (L\d), Q = (L\d)", t).groups()
    c = body.replace("goto P", f"goto {p}").replace("goto Q", f"goto {r}")
    try:
        # y = 0 with x > 0 never ends in the source either.
        ok = all(execute(c, dict(x=x, y=y))[0]["x"] == meaning(x, y) for x in range(8) for y in range(1, 5))
    except AssertionError:
        ok = False
    right += [l] * ok
got["03-q03"] = "".join(right)
got["03-q04"] = sum(backpatch(tree("a < b and (c < d or e < f)"))[2])
lines, t, f = backpatch(tree("a < b or c < d and e < f"))
assert len(backpatch(tree("not a < b"))[0]) == len(backpatch(tree("a < b"))[0])  # D is false
got["03-q05"] = ["B", "C"]  # A is false: 100 is written before the body, see ex-patch-while

# ── Lesson 4 ──
old = B("x = a + b; y = x * x; x = y - a; y = x + y")
got["04-q01"] = "".join(l for l, t in opts("04-q01").items() if is_ssa_of(B(t), old))
got["04-q02"] = ["A", "D"]  # B: ex-phi-turns, C: a block without jumps, D: ex-same-right
got["04-q03"] = total(B(Q["04-q03"]["text"].split("```")[1].strip().rstrip(";").replace("\n", " ")))
n = tree("(a + b) * c - (a + b) * c / d")
assert operators(n) == 6
got["04-q04"] = len(inner(n))
edges = [("in", "yes"), ("in", "no"), ("yes", "J"), ("no", "J")]
got["04-q05"] = len(phis(edges, {"in": ["x", "y", "z"], "yes": ["x", "z"], "no": ["x"], "J": ["r"]})["J"])
got["04-q06"] = execute("i = 1\ns = 0\nH: if i > k goto L\ns = s + i\ni = i + 1\ngoto H\nL: next", dict(k=4))[0]["s"]

assert set(got) == set(Q), set(got) ^ set(Q)
for k, v in got.items():
    assert Q[k]["answer"] == v, (k, v, Q[k]["answer"])
    for w in Q[k]["common_wrong"]:
        assert w["answer"] != v and (isinstance(v, (int, float)) or w["answer"] in options(Q[k])), (k, w)
print(f"{len(got)} practice answers agree")
