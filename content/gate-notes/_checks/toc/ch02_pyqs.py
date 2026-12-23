"""Chapter 2: every past question's key worked out again, and compared with the bank."""
import os
import sys
from itertools import permutations

sys.path.insert(0, os.path.dirname(__file__))
from toclib import Fsm, agree, bank, dfa, equal, product_of, smallest, witness, words

B, AB = "01", "ab"
val = lambda w: int(w or "0", 2)
got = {}

# ── Lesson 1. Machines read from the printed figures ────────────────────────
m = dfa(AB, "s", {"t"}, {"s": "r t", "t": "t s", "r": "s r"})
assert [m.accepts(w) for w in ("abbaba", "bab", "aabb")] == [True, False, False]
got["it-2006-cs-3"] = "D"

m = dfa("10", "q0", {"q0"}, {"q0": "q1 p0", "q1": "q2 p1", "q2": "q0 p2", "p0": "p1 q0", "p1": "p2 q1", "p2": "p0 q2"})
agree(m, lambda w: w.count("1") % 3 == 0 and w.count("0") % 2 == 0)
got["cse-2004-cs-86"] = "A"

m = dfa(AB, "q0", {"q3"}, {"q0": "q1 q0", "q1": "q4 q2", "q2": "q4 q3", "q3": "q1 q3", "q4": "q4 q4"})
two = lambda w: all(w[i + 1:i + 3] == "bb" for i, c in enumerate(w) if c == "a")
agree(m, lambda w: "a" in w and two(w))  # B is exact only for strings with an a: b, bb and the empty string are rejected
assert not m.accepts("bb") and two("bb")
assert m.accepts("abbb")  # so A is wrong
assert not m.accepts("abba")  # so C is wrong
assert m.accepts("abb") and not m.accepts("ab")  # so D is wrong
got["cse-2005-cs-53"] = "B"

m = dfa("xy", "s0", {"s1", "s3"}, {"s0": "s1 s3", "s1": "s0 s2", "s2": "s3 s1", "s3": "s2 s0"})
agree(m, lambda w: (w.count("x") + w.count("y")) % 2 == 1)
got["it-2007-cs-47"] = "D"

m = dfa(B, "q0", {"q2"}, {"q0": "q1 q0", "q1": "q2 q0", "q2": "q2 q0"})
agree(m, lambda w: w.endswith("00"))
got["cse-2009-cs-41"] = "C"

m = dfa(AB, "q0", {"q3"}, {"q0": "q0 q1", "q1": "q2 q1", "q2": "q0 q3", "q3": "q2 q1"})
agree(m, lambda w: w.endswith("bab"))
got["cse-2025-1-cs-40"] = "C"

m = dfa(B, "q0", {"q3"}, {"q0": "q1 q0", "q1": "q2 q0", "q2": "q2 q3", "q3": "q3 q3"})
agree(m, lambda w: "001" in w)
assert sum(m.accepts(w) for w in words(B, 7, 7) if w[0] == w[3] == w[6] == "1") == 7
got["cse-2003-cs-50"] = "C"

m = dfa(B, "s", {"f"}, {"s": "u l", "u": "ur lr", "l": "ur lr", "ur": "f f", "lr": "f f", "f": "f f"})
assert m.count(8) == 256
got["cse-2021-2-cs-17"] = 256

d1 = Fsm(B, "s", {"s"}, {"s": {"0": "m", "1": "r"}, "m": {"0": "t", "1": "f"}, "t": {"0": "s", "1": "s"}, "f": {"0": "s"}, "r": {"0": "l"}, "l": {"1": "s"}})
d2 = Fsm(B, "s", {"s"}, {"s": {"0": "u", "1": "v"}, "u": {"1": "x"}, "x": {"1": "s"}, "v": {"1": "xw", "0": "w"}, "w": {"0": "s"}})
both = Fsm(B, "S", {"S"}, {**{"S": {"": {("a", "s"), ("b", "s")}}}, **{(k, q): {**{c: {(k, t) for t in ts} for c, ts in row.items()}, **({"": {"S"}} if q == "s" else {})} for k, d in (("a", d1), ("b", d2)) for q, row in d.delta.items()}})
right = set()
if equal(d1, d2):
    right.add("A")
if witness(d1, d2, lambda x, y: x and not y) is None and not equal(d1, d2):
    right.add("B")
if equal(product_of(d1, d2, lambda x, y: x and y), smallest(B, lambda w: w == "")):
    right.add("C")
if equal(both, smallest(B, lambda w: len(w) % 3 == 0)):
    right.add("D")
got["cse-2026-2-cs-37"] = "; ".join(sorted(right))

# ── Lesson 2. State counts from the words of the question ───────────────────
size = lambda alphabet, rule, **k: len(smallest(alphabet, rule, **k).delta)
letter = lambda options, v: next(l for l, x in options.items() if x == v)

got["cse-1998-a-40"] = letter({"A": 2, "B": 5, "C": 8, "D": 3}, size(B, lambda w: len(w) > 1 and w[-1] == w[-2]))
got["cse-2015-2-cs-53"] = size(B, lambda w: w.endswith("10"))
chain = {"q0": "q1 q0", "q1": "q1 q2", "q2": "q1 q3"}
options = {"A": "q1 q3", "B": "q3 q3", "C": "q1 q2", "D": "q1 q0"}
target = smallest(B, lambda w: w.endswith("011"))
got["cse-2021-1-cs-38"] = "".join(l for l, last in options.items() if equal(dfa(B, "q0", {"q3"}, {**chain, "q3": last}), target))
desc = {"cse-2001-b-53-a": (AB, lambda w: "baab" in w, 5), "cse-1993-ii-c-27": (AB, lambda w: "bbb" not in w, 4), "cse-2000-b-7-a": (B, lambda w: "00" not in w and "11" not in w, 4)}
got["cse-2015-3-cs-18"] = letter({"A": 4, "B": 5, "C": 6, "D": 8}, size(B, lambda w: "0011" not in w))
few = lambda w: all(w[i:i + 3].count("0") <= 2 for i in range(len(w) - 2))
arcs = {"00": {"0": "q", "1": "01"}, "01": {"1": "11"}, "10": {"0": "00"}, "11": {"0": "10"}}
given = {"e": {"0": "0", "1": "1"}, "0": {"0": "00", "1": "01"}, "1": {"0": "10", "1": "11"}, "01": {"0": "10"}, "10": {"1": "01"}, "11": {"1": "11"}, "q": {"0": "q", "1": "q"}}
m = Fsm(B, "e", {"e", "0", "1", "00", "01", "10", "11"}, {q: {c: {t} for c, t in {**given.get(q, {}), **arcs.get(q, {})}.items()} for q in set(given) | set(arcs)})
assert m.is_dfa()
agree(m, few)
got["cse-2012-cs-46"] = "D"
got["cse-2023-cs-53"] = size(B, lambda w: "111" not in w)
got["cse-2017-2-cs-25"] = size(AB, lambda w: len(w) >= 6 and w[2] == "a", look=6)
for n in range(1, 5):
    assert size(B, lambda w: len(w) == n) == n + 2
got["cse-1999-a-4"] = "C"
got["cse-2002-a-38"] = letter({"A": 2, "B": 3, "C": 4, "D": 5}, size(AB, lambda w: len(w) % 3 == 0))
got["cse-2016-2-cs-16"] = size(B, lambda w: len(w) >= 1)
mods = lambda alphabet, m, n: (lambda w: w.count(alphabet[0]) % m == 0 and w.count(alphabet[1]) % n == 0)
desc["cse-1997-b-65"] = (AB, mods(AB, 2, 3), 6)
desc["cse-2001-b-53-b"] = (AB, lambda w: w.count("a") % 2 == w.count("b") % 2 == 1, 4)


def grid(m, n):
    return Fsm(AB, (0, 0), {(0, 0)}, {(i, j): {"a": {((i + 1) % m, j)}, "b": {(i, (j + 1) % n)}} for i in range(m) for j in range(n)}).size()


got["cse-2001-a-30"] = letter({"A": 8, "B": 14, "C": 15, "D": 48}, grid(6, 8))
got["cse-2007-cs-29"] = letter({"A": 15, "B": 11, "C": 10, "D": 9}, grid(3, 5))
got["cse-2020-cs-51"] = size(AB, lambda w: w.count("a") % 2 == 0 and w.count("a") % 3 != 0, look=6)
desc["cse-1998-a-57"] = (B, lambda w: val(w) % 5 == 0, 5)
rem = Fsm(B, 0, {r for r in range(35) if r % 5 == 2 and r % 7 == 4}, {r: {b: {(2 * r + int(b)) % 35} for b in B} for r in range(35)})
agree(rem, lambda w: val(w) % 5 == 2 and val(w) % 7 == 4, 10)
got["cse-2006-cs-30"] = "D"  # a DFA exists, so L is regular
made = lambda n: any((n - 3 * i) % 5 == 0 for i in range(n // 3 + 1))
got["cse-2006-cs-34"] = letter({"A": 3, "B": 5, "C": 8, "D": 9}, size("1", lambda w: made(len(w)), look=20, verify=60))
for n in range(1, 7):
    assert size("a", lambda w: len(w) > 0 and len(w) % n == 0, look=16, verify=40) == n + 1
got["cse-2011-cs-42"] = "B"

ident = tuple(range(5))
seen, todo = {ident}, [ident]
while todo:
    p = todo.pop()
    for f in permutations(range(5)):
        q = tuple(p[f[i]] for i in range(5))
        if q not in seen:
            seen.add(q)
            todo.append(q)
# Two different products are told apart by the one symbol that undoes the first of them.
got["cse-2019-cs-48"] = len(seen)


def prod(w):
    p = 1
    for c in w:
        p = p * int(c) % 7
    return p


got["cse-2025-2-cs-50"] = size("1234", lambda w: prod(w) == 2, look=3, verify=6)

# ── The written-answer questions: the machine in the key has the least size ──
for i, (alphabet, rule, n) in desc.items():
    assert size(alphabet, rule) == n, i
    got[i] = None

rows = bank(got)
assert len(got) == 33, len(got)
for i, key in got.items():
    if key is None:
        assert rows[i]["type"] == "DESC", i
        continue
    k = rows[i]["answer"]
    if isinstance(k, str) and " to " in k:
        lo, hi = map(float, k.split(" to "))
        assert lo <= key <= hi, (i, key, k)
    else:
        assert k == key, (i, key, k)
print(f"{len(got)} keys agree with the bank")
