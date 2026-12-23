"""Chapter 10: the rules and numbers of the two lessons, and the programs of their figures."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _figs10 import FIGS
from _lib09 import Bad, out, run, same_programs

FIGS.check()
assert same_programs("10-scope-and-parameters", FIGS) >= 20
prog = FIGS.program
both = lambda p, by="value": (out(p, "static", by), out(p, "dynamic", by))
ways = lambda p, *by: [out(p, by=b) for b in by]

# ── Lesson 1 ────────────────────────────────────────────────────────────────
assert out(prog("boxes")) == "3 2 4, 3 5, 1"


def visible(program, line, at=0):
    """The names that a print on this line could use, with their values."""
    names, rows = {}, program.split("\n")
    for n in ("x", "y", "z", "n"):
        try:
            text = "\n".join(rows[:line - 1] + [f"print({n}); return;"] + rows[line:])
            names[n] = run(text).out[at]
        except Bad:
            pass
    return names


assert visible(prog("boxes"), 7) == {"x": "3", "y": "2", "z": "4", "n": "5"}  # z of inner, x and n of outer, the global y
in_main = prog("boxes").replace("  outer(5);\n  print(x);", "  outer(5);\n")
line = in_main.split("\n").index("  outer(5);") + 2
assert visible(in_main, line, -1) == {"x": "1", "y": "2"}

assert both(prog("scopes", 0)) == ("1, 1", "1, 2")
assert both(prog("scopes", 1)) == ("2, 11", "12, 1")

# ── Lesson 2 ────────────────────────────────────────────────────────────────
RULES = ("value", "reference", "result", "name", "need")
assert len({(o, tuple(r)) for o, r in zip(RULES, ways(prog("five"), *RULES))}) == 5
assert ways("void swap(x, y) { int t = x; x = y; y = t; } void main() { int a = 3; int b = 8; swap(a, b + 1); print(a, b); }", "reference") == ["9 8"]
P = "int b = 3; void f(a) { a = 5; print(b); b = 9; } void main() { f(b); print(b); }"
assert ways(P, "reference", "result") == ["5, 9", "3, 5"] == ways(prog("pair", 0), "reference", "result")
N = "int i = 1; void f(x) { i = 2; print(x); i = 3; print(x); } void main() { f(i * 10); }"
assert ways(N, "value", "need", "name") == ["10, 10", "20, 20", "20, 30"]
assert ways(prog("name"), "name", "need") == ["11, 15", "11, 11"]
assert out(prog("both"), "dynamic", "reference") == "6, 5, 6"
# Up to ten runs of the last figure: the text says "up to", because some print the same.
assert 2 < len({out(prog("both"), s, b) for s in ("static", "dynamic") for b in RULES}) <= 10

if __name__ == "__main__":
    print("chapter 10: lessons agree")
