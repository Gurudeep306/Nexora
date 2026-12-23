"""Chapter 14: every folded example of the revision lessons, worked out from the text of its figure or its lines."""
import os
import random
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _figs14 import AGAIN, BESIDE, BLOCK, FEWER, FIGS, KILL, LADDER, NUMBER, POSTFIX, SAME, STALE, SUMS
from _lib06 import Grammar, reduces
from _lib07 import Scheme
from _lib08 import read as ssa_line, total
from _lib09 import example, out
from _lib11 import dag
from _lib12 import Flow
from _lib13 import held, label, registers
from _tricks import proves

METHODS = ("ll1", "lr0", "slr", "lalr", "lr1")
takes = lambda g: [m for m in METHODS if g.is_a(m)]
work = lambda block: [x for x in block if not x.startswith("return")]
names = lambda block: total([ssa_line(x) for x in work(block)])
counts = lambda block: (dag(work(block))[0], names(block), registers(block))
F = "14-revision"


@proves("ex-braces", "ex-registers", "ex-one-cell")
def signs():
    """What is printed, the two register counts, and one cell found from FOLLOW alone."""
    s = Scheme(["E → T + E { print '+' }", "E → T", "T → id { print id.name }"])
    assert [str(x) for x in s.output("a + b + c")] == list("abc++")
    assert label("(a + b) * (c - d)") == 3 and registers(SAME["lines"][:4]) == 4 == len(held(SAME["lines"][:4])[0])
    g = Grammar("S → A B d", "A → a A | ε", "B → b B | c | ε")
    assert g.rules[g.ll1_table()[("A", "d")][0] - 1] == ("A", ()) and len(g.ll1_table()[("A", "d")]) == 1


@proves("ex-reduces", "ex-beside", "ex-merge")
def methods():
    """The five borders of the ladder, the reduce entries, and the two grammars beside the row."""
    assert [takes(Grammar(*LADDER[k][0])) for k in "12345"] == [list(METHODS), ["lr0", "slr", "lalr", "lr1"], ["slr", "lalr", "lr1"], ["lalr", "lr1"], ["lr1"]]
    g = Grammar(*FEWER)
    assert (len(reduces(g, "lr0")), len(reduces(g, "slr")), g.follow("S")) == (8, 4, {"b", "$"})
    g = Grammar(*BESIDE)
    assert takes(g) == ["ll1", "lalr", "lr1"] and g.follow("A") == g.follow("B") == {"x", "y"}
    g = Grammar(*LADDER["5"][0])
    assert {(t, k) for _, t, k, _ in g.conflicts("lalr")} == {("d", "RR"), ("e", "RR")} and len(g.states("lr1")) == len(g.states("lalr")) + 1


def swaps(block, rng):
    """The block with two neighbours exchanged that do not depend on each other, or None."""
    i = rng.randrange(len(block) - 1)
    (a, x), (b, y) = (line.split(" = ") for line in block[i:i + 2])
    if a == b or a in y.split() or b in x.split():
        return None
    return [*block[:i], block[i + 1], block[i], *block[i + 2:]]


@proves("ex-number", "ex-kill", "ex-dead-end")
def blocks():
    """The three counts of each printed block; and on random blocks an exchange of free lines never changes nodes or names."""
    assert counts(BLOCK) == (5, 6, 3) and counts(AGAIN) == (6, 7, 4)
    assert counts(KILL) == (6, 7, 4)
    assert (dag(work(NUMBER))[0], names(NUMBER)) == (5, 4)
    rng, fell = random.Random(14), 0
    for _ in range(4000):
        block = [f"{rng.choice('pqrs')} = {rng.choice('abpqrs')} {rng.choice('+*-')} {rng.choice('abpqrs')}" for _ in range(5)]
        other = swaps(block, rng)
        if other:
            assert dag(block) == dag(other) and names(block) == names(other), (block, other)
            fell += registers([*block, "return p"]) != registers([*other, "return p"])
    assert fell


@proves("ex-reads", "ex-both", "ex-need")
def programs():
    """What each program prints under the rules that are asked."""
    p = example(F, "ex-reads")
    assert {out(p, by=b) for b in ("value", "reference", "result", "name", "need")} == {"6, 10"} and p == FIGS.program("ex-reads")
    p = example(F, "ex-both")
    assert out(p, "dynamic", "reference") == "5, 6" and p == FIGS.program("ex-both")
    p = "int i = 1;\nvoid f(x) {\n  i = i + 1;\n  print(x);\n  i = i + 1;\n  print(x);\n}\nvoid main() {\n  f(i * 2);\n}"
    assert (out(p, by="name"), out(p, by="need")) == ("4, 6", "4, 4")
    p = FIGS.program("rules")
    assert (out(p, by="value"), out(p, by="reference")) == ("4 3", "6 9")


@proves("ex-postfix", "ex-paths", "ex-changed")
def mixed():
    """The postfix form, one path that spoils an expression, and the steps before and after a repair."""
    s = Scheme(["E → E1 - T { print '-' }", "E → T", "T → T1 * F { print '*' }", "T → F", "F → ( G )", "G → G1 + H { print '+' }", "G → H", "H → id { print id.name }", "F → id { print id.name }"])
    assert " ".join(map(str, s.output(POSTFIX))) == "a b c d + * -"
    p = Flow({"B1": ["x = a + b"], "B2": ["a = 1"], "B3": ["y = 2"], "B4": ["z = a + b"]}, "B1-B2 B1-B3 B2-B4 B3-B4")
    assert not p.redundant("B4") and "b" in p.live()["B1"][1]
    word = "n + n + n".split()
    assert sum(isinstance(a, int) for *_, a in Grammar(*SUMS).lr_parse(word, "slr")) == 6
    assert sum(isinstance(a, int) for *_, a in Grammar("E → T R", "R → + T R | ε", "T → n").ll_parse(word)) == 7


@proves("ex-two", "ex-stale", "ex-books")
def fails():
    """A balanced tree needs 3, a write between equal lines makes a new node, and the 8-rule grammar is LL(1) but not LALR(1)."""
    assert (label("(a + b) * c"), label("(a + b) * (c - d)")) == (2, 3)
    assert dag(STALE)[0] == 6
    text = open(os.path.join(os.path.dirname(__file__), "../../cd/14-revision/02-cd-tricks.md"), encoding="utf-8").read()
    book = re.findall(r"`(\w → [^`]*)`", re.search(r"#ex-books.*?^::::$", text, re.S | re.M)[0])
    assert len(book) == 8 and takes(Grammar(*book)) == ["ll1", "lr1"], book
