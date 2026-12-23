"""Chapter 9: the rules and numbers of the three lessons, and the programs of their figures."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _figs09 import FIGS
from _lib09 import a_stack_is_enough, one_record_is_enough, out, run, same_programs

FIGS.check()
assert same_programs("09-runtime-environments", FIGS) >= 15

# ── Lesson 1 ────────────────────────────────────────────────────────────────
assert out(FIGS.program("areas")) == "6 7"
fact = FIGS.program("ex-stack-fact", N=3)
assert out(fact) == "6" and not one_record_is_enough(fact) and a_stack_is_enough(fact)
returned, inside = FIGS.program("closure", 0), FIGS.program("closure", 1)
assert not a_stack_is_enough(returned) and run(returned, keep=True).out == ["1"]
assert a_stack_is_enough(inside) and out(inside) == "1, 2"

# ── Lesson 2 ────────────────────────────────────────────────────────────────
f = lambda n: run(FIGS.program("tree", N=n))
names = lambda r: [c.label for c in r.calls]
assert names(f(3)) == ["main", "f(3)", "f(2)", "f(1)", "f(0)", "f(1)"]
assert f(3).returns == ["f(1)", "f(0)", "f(2)", "f(1)", "f(3)", "main"]
assert [len(f(n).calls) - 1 for n in range(7)] == [1, 1, 3, 5, 9, 15, 25]
four = f(4)
assert len(four.calls) == 10 and four.most == 5 and four.stack(5) == ["main", "f(4)", "f(3)", "f(2)", "f(1)"]
assert f(3).stack(5) == ["main", "f(3)", "f(2)", "f(0)"]

# Calls are the preorder and returns the postorder of the tree, for every tree with up to 7 calls.


def trees(n):
    """Every ordered tree with n nodes, as nested lists."""
    if n == 1:
        return [[]]
    return [forest for forest in forests(n - 1)]


def forests(n):
    if n == 0:
        return [[]]
    return [[t] + rest for k in range(1, n + 1) for t in trees(k) for rest in forests(n - k)]


def as_program(tree):
    """A program whose activation tree this is: one procedure for each node."""
    text, count = [], [0]

    def write(t):
        name = "main" if count[0] == 0 else f"p{count[0]}"
        count[0] += 1
        kids = [write(k) for k in t]
        text.append(f"void {name}() {{ {' '.join(k + '();' for k in kids)} }}")
        return name
    write(tree)
    return "\n".join(text)


def orders(tree):
    pre, post = [], []

    def walk(t):
        me = "main" if not pre else f"p{len(pre)}"
        pre.append(me)
        for k in t:
            walk(k)
        post.append(me)
    walk(tree)
    return pre, post


pairs = set()
for size in range(1, 8):
    for t in trees(size):
        r = run(as_program(t))
        pre, post = orders(t)
        assert ([c.name for c in r.calls], r.returns) == (pre, post)
        # x is above y exactly when it is earlier in the calls and later in the returns: so the two lists fix the tree.
        for y in r.calls:
            above, c = [], y.caller
            while c in r.calls:
                above.append(c.name)
                c = c.caller
            assert set(above) == {x for x in pre[:pre.index(y.name)] if post.index(x) > post.index(y.name)}
            assert not above or above[0] == max(above, key=pre.index)
            # The stack at the call is this path.
            assert r.stack(r.calls.index(y) + 1) == above[::-1] + [y.name]
        pairs.add((size, tuple(pre), tuple(post)))
        depth = lambda u: 1 + max(map(depth, u), default=0)
        assert r.most == depth(t) <= size
assert len(pairs) == sum(len(trees(n)) for n in range(1, 8))

# ── Lesson 3: links and display, over many nested programs ──────────────────


def links_of(r):
    """The access links are what the rule in the text says: up m - k + 1 from the caller, m - k to a variable."""
    for c in r.calls[1:]:
        at = c.caller
        for _ in range(c.caller.level - c.level + 1):
            at = at.around
        assert at is c.around
        # The newest open record of the surrounding procedure.
        open_ = []
        x = c.caller
        while x in r.calls:
            open_.append(x)
            x = x.caller
        if c.level > 1:
            assert next(o for o in open_ if o.name == c.around.name and o.level == c.level - 1) is c.around


for name in ("links", "ex-links-brother", "ex-links-recursive", "display", "ex-display-size", "ex-display-jump", "ex-display-same-name"):
    for i in range(len(FIGS[name]["data"].get("tries", [0]))):
        links_of(run(FIGS.program(name, i)))
links_of(run(FIGS.program("try-links")))
r = run(FIGS.program("links"))
swap = next(c for c in r.calls if c.name == "swap")
assert (swap.caller.name, swap.around.name, swap.level, swap.caller.level) == ("part", "main", 2, 3)
assert swap.caller.around.name == "sort" and swap.caller.around.around.name == "main"
print("chapter 9: lessons agree")
