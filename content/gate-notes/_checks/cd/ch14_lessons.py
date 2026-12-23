"""Chapter 14: the worked examples and tables of the lessons, and the figures as their script writes them."""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _examples14 import counts, takes
from _figs14 import BLOCK, FIGS, LADDER, SPOT, SUMS
from _lib06 import Grammar, random_grammars
from _lib09 import out
from _lib11 import dag, flow
from _lib13 import held

FIGS.check()
here = os.path.dirname(__file__)
text = "".join(open(os.path.join(here, "../../cd/14-revision", f), encoding="utf-8").read() for f in ("01-cd-revision.md", "02-cd-tricks.md"))
ex = lambda name: re.search(r"^::::example\{#" + name + r" .*?^::::$", text, re.S | re.M)[0]

# What each sign promises is really there, and no earlier sign is.
for name, q in SPOT.items():
    body = "\n".join(q["lines"])
    braces, arrow, call, jump = "→" in body and "{" in body, "→" in body, "void" in body, "goto" in body
    first = next((i for i, hit in enumerate([braces, arrow, call, jump, "\n" in body]) if hit), 5)
    assert first == q["sign"], (name, first)

# The table of methods: equal numbers of sets up to LALR(1), never fewer for CLR(1).
for g in random_grammars(300, seed=5):
    n = [len(g.states(m)) for m in ("lr0", "slr", "lalr", "lr1")]
    assert n[0] == n[1] == n[2] <= n[3]

# ex-climb
g = Grammar(*LADDER["4"][0])
assert takes(g) == ["lalr", "lr1"] and (g.follow("A"), g.follow("B")) == ({"y", "z"}, {"z"})
assert all(r in ex("ex-climb").replace("`", "") for r in LADDER["4"][0])

# ex-block: the printed lines are the block of the figure
assert re.findall(r"`([^`]*)`", ex("ex-block"))[:5] == BLOCK and counts(BLOCK) == (5, 6, 3) and held(BLOCK)[2] == {"a", "b", "q"}

# ex-rules, ex-mixed, ex-signs, and the alias example with its figure
assert (out(FIGS.program("rules"), by="value"), out(FIGS.program("rules"), by="reference")) == ("4 3", "6 9")
assert sum(isinstance(a, int) for *_, a in Grammar(*SUMS).lr_parse("n + n + n".split(), "slr")) == 6
two = [[out(FIGS.program("alias", i), by=b) for b in ("reference", "result")] for i in (0, 1)]
assert two == [["3 8", "3 8"], ["6", "5"]], two
assert dag(SPOT["lines"]["lines"])[0] == 5 and len(flow([l[3:] for l in SPOT["jumps"]["lines"]])[0]) == 3
print("the worked examples of the revision agree with their figures")
