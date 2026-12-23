"""Chapter 13: the rules, the open worked examples and the numbers in the text."""
import os
import random
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib12 import figure
from _lib13 import cheapest, colours, edges, fewest, held, label, most_held, orders, registers, trees

# The label is the fewest registers: every tree with up to 5 variables, on every machine, against every order of work.
for machine in ("load", "right", "left"):
    for n in range(2, 6):
        for t in trees(n):
            assert label(t, machine) == fewest(t, machine), (t, machine)
            for first in (0, 1):
                assert label(t, machine, first) >= label(t, machine)
for t in ("(a - 1) * b", "(a - 1) * (b + 2)", "a * 3 + b * c", "((a - 1) * (b + 2)) / 4", "(a + 1) - (b * c - 5)"):
    assert label(t) == fewest(t)

# Lesson 1.
assert label("i + r * 60") == 2 == fewest("i + r * 60")
assert label("(a * b + c) * (d - 2)") == 2 == fewest("(a * b + c) * (d - 2)")
assert label("a * b + c") == 2 and label("d - 2") == 1
t = "a * b - c / d"
assert [label(t, m) for m in ("load", "right", "left")] == [3, 2, 2] and cheapest(t, "right", 2) == 5
assert cheapest(t, "right", 2, cost=lambda k: k in ("load", "op-m", "store", "op-t", "reload")) == 4
assert cheapest("a / (b + c)", "right", 1) == 5
assert label(figure("cd-13-label-task")["expr"]) == 2

# Lesson 2. Straight code: the most values held is enough and is needed (by trying every register), on random programs.
r = random.Random(13)
for _ in range(1500):
    names = "abcde"[: r.randint(2, 5)]
    code = [f"{r.choice(names)} = {r.choice(names)} + {r.choice(names)}" if r.random() < 0.7 else f"{r.choice(names)} = 1" for _ in range(r.randint(1, 7))]
    end = r.sample(names, r.randint(0, 2))
    assert registers(code, end) == max(1, most_held(code, end)), (code, end)
# When each name is written once, the graph of names needs exactly that many colours.
for _ in range(400):
    known, code = ["p", "q"], []
    for x in "abcd":
        code.append(f"{x} = {r.choice(known)} + {r.choice(known)}")
        known.append(x)
    es = edges(code, [known[-1]])
    assert colours(es) == max(1, most_held(code, [known[-1]])) if es else True

code = ["a = 1", "b = a + 2", "c = a * b", "d = b + c", "return d"]
assert held(code)[1:] == [{"a"}, {"a", "b"}, {"b", "c"}, {"d"}, set()] and registers(code) == 2
old = ["p = 3", "x = p * 2", "a = p + 1", "b = a * p", "return b + x"]
new = [old[0], old[2], old[3], old[1], old[4]]
assert new in orders(old) and held(old)[3] == {"p", "x", "a"} and registers(old) == 3
assert [len(x) for x in held(new)[1:5]] == [1, 2, 2, 2] and registers(new) == 2
code = ["a = 1", "b = 2", "c = a + b", "d = a * c", "return c - d"]
assert edges(code) == {frozenset(e) for e in ("ab", "ac", "cd")} and colours(edges(code)) == 2 == most_held(code)
code = ["t = r * 60", "p = i + t", "return p"]
assert held(code) == [{"r", "i"}, {"t", "i"}, {"p"}, set()]
print("rules and worked examples hold")
