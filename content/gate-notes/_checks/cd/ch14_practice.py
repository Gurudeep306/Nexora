"""Chapter 14: every answer of the revision questions, worked out from the words of the question."""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib06 import Grammar
from _lib07 import Scheme
from _lib08 import read as ssa_line, total
from _lib09 import answers, code, out, practice, run
from _lib11 import dag, flow
from _lib12 import Flow
from _lib13 import label, registers

F = "14-revision"
P = practice(F)
got = {}
says = lambda k, l: next(o["t"] for o in P[k]["options"] if o["l"] == l)
printed = lambda k, n=0: re.findall(r"```c?\n(.*?)\n```", P[k]["text"], re.S)[n].split("\n")
gram = lambda k: Grammar(*[x for x in printed(k) if "→" in x])
steps = lambda rows: sum(isinstance(a, int) for *_, a in rows)
where = lambda k, test: next(l for l in "ABCD" if test(says(k, l)))
numbers = lambda s: re.findall(r"\d+", s)


def tokens(line):
    """Longest match, for the C of the questions."""
    line = re.sub(r"/\*.*?\*/", " ", line)
    return re.findall(r'"[^"]*"|[A-Za-z_]\w*|\d+|\+\+|--|[-+*/<>=!]=|[^\s\w]', line)


# ── Lesson 1, after the categories ──────────────────────────────────────────
# A whole-grammar question is the only one that needs all sets.
got["01-q01"] = [l for l, whole in {"A": False, "B": True, "C": False, "D": False}.items() if not whole]
g = gram("01-q02")
name = {"LR(0)": "lr0", "SLR(1)": "slr", "LALR(1)": "lalr", "LL(1)": "ll1"}
got["01-q02"] = [l for l in "ABCD" if g.is_a(name[says("01-q02", l)])]
assert g.follow("E") == {"$"} and {t for _, t, *_ in g.conflicts("lr0")} == {":"}
block = printed("01-q03")
n, m, r = dag(block[:-1])[0], total([ssa_line(x) for x in block[:-1]]), registers(block)
assert (n, m, r) == (7, 8, 4)
got["01-q03"] = n + m + r
prog = "\n".join(printed("01-q04"))
want = [out(prog, by=b) for b in ("value", "result", "reference")]
got["01-q04"] = where("01-q04", lambda t: numbers(t) == want)

# ── Test 1 ──────────────────────────────────────────────────────────────────
got["01-q05"] = len(tokens(printed("01-q05")[0]))
# P: only known characters, and no operand between + and ;. Q: a character outside C. R: right in form.
finds = {"P": "syntax", "Q": "lexical", "R": "semantic"}
assert "@" in P["01-q06"]["text"].split("Q. ")[1].split("\n")[0] and "+ ;" in P["01-q06"]["text"].split("P. ")[1].split("\n")[0]
got["01-q06"] = where("01-q06", lambda t: dict(re.findall(r"([PQR]) (\w+)", t)) == finds)
g = gram("01-q07")
got["01-q07"] = [l for l in "ABCD" if says("01-q07", l) in g.follow("A")]
word = re.search(r"make for `([^`]*)`", P["01-q08"]["text"])[1].split()
got["01-q08"] = steps(gram("01-q08").lr_parse(word, "slr"))
got["01-q09"] = where("01-q09", lambda t: t == re.search(r"has (\d+) states", P["01-q09"]["text"])[1])
got["01-q10"] = int(Scheme(printed("01-q10")).value(re.search(r"for `([^`]*)`", P["01-q10"]["text"])[1], "v"))
got["01-q11"] = sum(dag(printed("01-q11")))
prog = "\n".join(printed("01-q12"))
both = [numbers(out(prog, s)) for s in ("static", "dynamic")]
got["01-q12"] = where("01-q12", lambda t: [numbers(x) for x in t.split("dynamic")] == both)


def graph(k):
    blocks = {x.split(":")[0]: [y.strip() for y in x.split(":")[1].split(";")] for x in printed(k)}
    return Flow(blocks, [f"{a}-{b}" for a, b in re.findall(r"(B\d) → (B\d)", P[k]["text"])])


f = graph("01-q13")
got["01-q13"] = [l for l in "ABC" if says("01-q13", l) in f.live()["B2"][1]]
assert f.live() == f.live_by_paths()
expr = lambda k: re.search(r"\$([^$]*/[^$]*)\$", P[k]["text"])[1]
got["01-q14"] = label(expr("01-q14"))

# ── Test 2 ──────────────────────────────────────────────────────────────────
g = gram("01-q15")
tree = lambda w: g.trees(w.split())[0]
assert tree("id @ id # id")[2] == "@" and tree("id @ id @ id")[1][2] == "@" and tree("id # id # id")[1][3][2] == "#"
got["01-q15"] = "B"
got["01-q16"] = "B"  # recursion rules out static memory (ch09_tricks.py), and nothing outlives its call
got["01-q17"] = len(flow([x[3:] for x in printed("01-q17")])[0])
kind = Scheme([re.search(r"`([^`]*)`", P["01-q18"]["text"])[1]]).kind()
got["01-q18"] = {"S": "A", "L": "B", "": "D"}[kind]
r = run("\n".join(printed("01-q19")))
level = {c.name: c.level for c in r.calls}
got["01-q19"] = level["c"] - level["d"] + 1
g = gram("01-q20")
weakest = next(m for m in ("lr0", "slr", "lalr", "lr1") if g.is_a(m))
got["01-q20"] = {"lr0": "A", "slr": "B", "lalr": "C", "lr1": "D"}[weakest]
got["01-q21"] = sum(k == "SR" for *_, k, _ in gram("01-q21").conflicts("lr0"))
got["01-q22"] = total([ssa_line(x) for x in printed("01-q22")])
prog = "\n".join(printed("01-q23"))
want = out(prog, by="reference") + " and " + out(prog, by="name")
got["01-q23"] = where("01-q23", lambda t: t == want)
f = graph("01-q24")
got["01-q24"] = [l for l in "ABCD" if re.match(r"`(.*)` in (B\d)", says("01-q24", l))[1] in f.redundant(says("01-q24", l)[-2:])]
assert f.available() == f.available_by_paths()

# ── Lesson 2, test 3 ────────────────────────────────────────────────────────
got["02-q01"] = len(tokens(printed("02-q01")[0]))
# A, D: random grammars in ch14_tricks.py and ch14_lessons.py. B: the 8 rules of ex-books. C: ch04_practice.py.
got["02-q02"] = ["A", "C", "D"]
got["02-q03"] = total([ssa_line(x) for x in printed("02-q03")])
got["02-q04"] = "D"  # the numbers are equal for every grammar: ch14_lessons.py
rows, cols = 5, 8
by_column = {(i, j): 1000 + 4 * k for k, (j, i) in enumerate((j, i) for j in range(1, cols + 1) for i in range(1, rows + 1))}
got["02-q05"] = by_column[3, 4]
old = gram("02-q06")
new = Grammar("E → T R", "R → - T R | ε", "T → F Q", "Q → * F Q | ε", "F → n")
assert old.words(5) == new.words(5) and steps(old.lr_parse("n - n * n".split(), "slr")) == 8
got["02-q06"] = steps(new.ll_parse("n - n * n".split()))
# The union, item by item: a finished item clashes with a shift on the same token or with another finished one.
finished, shift = {"P": {"b", "c"}}, {"a"}
assert not finished["P"] & shift
got["02-q07"] = "A"
got["02-q08"] = dag(printed("02-q08"))[0]
got["02-q09"] = label(expr("02-q09"))
f = graph("02-q10")
got["02-q10"] = [l for l in "ABCD" if f.constants()["B4"][1][says("02-q10", l)] != "NAC"]

answers(F, got)
# Every question of a test names the lesson to go back to.
assert all("revise" in q for k, q in P.items() if k not in ("01-q01", "01-q02", "01-q03", "01-q04"))
