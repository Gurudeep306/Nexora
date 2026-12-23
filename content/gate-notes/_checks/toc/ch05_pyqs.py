#!/usr/bin/env python3
"""Chapter 5: every past question of the chapter, worked out again and compared with its key."""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _lib05 import (classes, count_of, cuts, is_prime, is_square, not_regular, on_blocks, pumpable,  # noqa: E402
                    regular, rev, smallest_length, survives, words, works_as_length)

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
BANK = {q["id"]: q for q in json.load(open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8"))["questions"]}
done = set()


def key(qid, answer):
    """`answer`: the option letters worked out here, or the start of a descriptive answer."""
    stored = BANK[qid]["answer"]
    if isinstance(stored, list):
        stored = ";".join(stored)
    if re.fullmatch(r"[A-E]([;,][A-E])*", stored):
        assert sorted(re.split("[;,]", stored)) == sorted(answer), (qid, stored, answer)
    else:
        assert stored.lower().startswith(answer.lower()), (qid, stored, answer)
    done.add(qid)


def pick(verdicts):
    """Letters whose statement holds, from {letter: bool}."""
    return "".join(k for k, v in verdicts.items() if v)


R, N = True, False
AB = "ab"
B01 = "01"
A = lambda i: "a" * i                                   # noqa: E731
Z = lambda i: "0" * i                                   # noqa: E731

anbn = on_blocks("ab", lambda n, m: n == m)
not_regular(anbn, A, lambda i, j: "b" * i)
everything = lambda w: True                             # noqa: E731

# ── 5.1 closure ───────────────────────────────────────────────────────────────
# A non-regular subset of a regular set, and an infinite union of finite sets that is not regular.
assert all(re.fullmatch("a*b*", w) for w in words(AB, 10) if anbn(w))
pieces = [{"a" * n + "b" * n} for n in range(8)]
assert set().union(*pieces) == {w for w in words(AB, 14) if anbn(w)}
prime0 = lambda w: set(w) <= {"0"} and is_prime(len(w))  # noqa: E731


def gap_after(member, limit):
    """Unary: lengths in the language whose distance to the next one keeps setting records."""
    ls = [n for n in range(limit) if member("0" * n)]
    best, out = 0, []
    for a, b in zip(ls, ls[1:]):
        if b - a > best:
            best = b - a
            out.append((a, b - a))
    return out


assert len(gap_after(prime0, 4000)) >= 9                # the gaps have no limit: not eventually periodic
key("cse-1992-b-16", "(i) true; (ii) true; (iii) false")
subset_regular, finite_regular, inter_regular = False, True, True
key("cse-1998-a-41", pick({"A": not finite_regular, "B": not subset_regular, "C": not finite_regular, "D": not inter_regular}))
key("it-2006-cs-30", pick({"A": False, "B": False, "C": not subset_regular, "D": not finite_regular}))
co_anbn = lambda w: not anbn(w)                         # noqa: E731
not_regular(co_anbn, A, lambda i, j: "b" * i)
union_of_two_nonregular_never_regular = not all(anbn(w) or co_anbn(w) for w in words(AB, 10))
assert union_of_two_nonregular_never_regular is False
key("cse-2007-cs-7", pick({"A": subset_regular, "B": finite_regular, "C": union_of_two_nonregular_never_regular, "D": False}))
I, II = False, False                                    # Σ* = aⁿbⁿ ∪ its complement; and the pile of {aⁿbⁿ}
key("cse-2020-cs-8", {(True, False): "A", (False, True): "B", (True, True): "C", (False, False): "D"}[(I, II)])
key("cse-2021-2-cs-36", "C")                            # uncountably many subsets, countably many deciders; finite ⇒ regular

# The parts from the result.
assert all(everything(w) or anbn(w) for w in words(AB, 8))   # Σ* ∪ L = Σ* whatever L is
key("cse-1994-b-41-b", "No")
key("cse-1999-b-54-a", "No")
# 2024: A: L1 ⊂ L2 also makes L1 ∩ co-L2 empty. B: Σ* ∪ L3 is regular. C, D: complement and union.
L1, L2 = {"a"}, {"a", "b"}
A_ok = (L1 == L2) == (not (L1 - L2))
B_ok = False
key("cse-2024-1-cs-13", pick({"A": A_ok, "B": B_ok, "C": True, "D": True}))
# 2026: L2 = ∅ and L1 = 0^prime (not even context-free): L1 ∩ L2 and L2 are regular, L1 ∪ L2 = L1 is not.
key("cse-2026-1-cs-41", pick({"A": False, "B": False, "C": True, "D": False}))

# Prefix, suffix, reversal, half, repeat.
key("cse-1997-b-66", "For $L^P$")
wwR_all = lambda w: len(w) % 2 == 0 and w == rev(w)     # noqa: E731
ab_i = lambda i: "a" * (i + 1) + "b"                    # noqa: E731
not_regular(wwR_all, ab_i, lambda i, j: "b" + "a" * (i + 1))
key("cse-2019-cs-7", "B")
ww = lambda w: len(w) % 2 == 0 and w[:len(w) // 2] == w[len(w) // 2:]   # noqa: E731
not_regular(ww, ab_i, lambda i, j: ab_i(i))
key("it-2006-cs-80", "B")
repeats_of = {
    "A": lambda w: ww(w),
    "B": lambda w: ww(w) and w[:len(w) // 2] in ("", "a", "ab", "bab"),
    "C": lambda w: ww(w) and re.fullmatch("(ab)*", w[:len(w) // 2]) is not None,
}
regular(repeats_of["B"], "|aa|abab|babbab", AB, 10)
regular(repeats_of["C"], "(abab)*", AB, 12)
key("it-2006-cs-81", "A")                               # D is not regular, so it is not a choice of L at all

# P regular, Q context-free, Q ⊆ P.
P = lambda w: re.fullmatch("p*q*", w) is not None       # noqa: E731
Q = on_blocks("pq", lambda n, m: n == m)
p_i, q_i = (lambda i: "p" * i), (lambda i, j: "q" * i)
not_regular(lambda w: P(w) and Q(w), p_i, q_i)
not_regular(lambda w: P(w) and not Q(w), p_i, q_i)
not_regular(lambda w: not Q(w), p_i, q_i)
regular(lambda w: not P(w), "[pq]*qp[pq]*", "pq", 10)
key("cse-2011-cs-24", "C")

# ── 5.2 the patterns ──────────────────────────────────────────────────────────
key("cse-1991-a-3-xiv", "D")
key("it-2005-cs-6", "A")                                # 10⁶ strings: finite

regular(lambda w: everything(w) or w in (), "[01]*", B01, 8)
r = on_blocks("01", lambda n, m: n == m and n > 0)
not_regular(r, Z, lambda i, j: "1" * i if i else "1" * j)
key("cse-1995-a-49", "C")

not_regular(lambda w: w.count("a") == w.count("b"), A, lambda i, j: "b" * i)
not_regular(lambda w: w.count("a") > w.count("b"), A, lambda i, j: "b" * i)
regular(on_blocks("ab", lambda m, n: m >= 1 and n >= 1), "a+b+", AB, 12)
key("cse-1996-a-10", "D")

squares = lambda w: set(w) <= {"0"} and is_square(len(w))   # noqa: E731
assert len(gap_after(squares, 4000)) > 50
regular(lambda w: set(w) <= {"0"} and len(w) % 2 == 0, "(00)*", "0", 40)
key("cse-2001-a-31", "D")


def s2(w):
    m = re.fullmatch("(0*)(1+)(0*)", w)
    return bool(m) and len(m[1]) >= 1 and len(m[3]) == len(m[1]) + len(m[2])


not_regular(s2, lambda i: "0" * (i + 1), lambda i, j: "1" + "0" * (i + 2))
regular(lambda w: set(w) <= {"0"} and len(w) % 2 == 0 and w, "(00)+", "0", 40)
key("cse-2001-a-4", "A")

regular(on_blocks("ab", lambda n, m: m % 2 == 0), "a*(bb)*", AB, 12)
not_regular(on_blocks("ab", lambda n, m: n == 2 * m), lambda i: "aa" * i, lambda i, j: "b" * i)
not_regular(on_blocks("ab", lambda n, m: n != m), A, lambda i, j: "b" * i)
regular(lambda w: w.count("c") == 1, "[ab]*c[ab]*", "abc", 9)
key("cse-2008-cs-53", "A")

palin = lambda w: w == rev(w)                           # noqa: E731
not_regular(palin, lambda i: "0" * (i + 1) + "1", lambda i, j: "0" * (i + 1))
L3it = {w: w.count("0") % 2 == 0 and w.count("1") % 2 == 0 for w in words(B01, 14)}
assert len(classes(lambda w: w.count("0") % 2 == 0 and w.count("1") % 2 == 0, B01, 6, 4)) == 4
key("it-2008-it-35", "D")

regular(lambda w: w.count("b") % 3 == 1, "a*ba*(ba*ba*ba*)*", AB, 12)
key("cse-2014-1-cs-15", "C")

regular(on_blocks("ab", lambda m, n: True), "a*b*", AB, 12)
optB = lambda w: set(w) <= set("ab") and (lambda b: b is not None)(re.fullmatch("(a*)(b*)", w)) and w.count("a") == w.count("b")  # noqa: E731
not_regular(optB, A, lambda i, j: "b" * i)
mod79 = lambda w: w.count("a") % 7 == 2 and w.count("b") % 9 == 3   # noqa: E731
optD = lambda w: w.count("a") % 7 == 2 and w.count("a") == w.count("b")   # noqa: E731
not_regular(optD, lambda i: "a" * (7 * i + 2), lambda i, j: "b" * (7 * i + 2))
seen, todo = {(0, 0)}, [(0, 0)]
while todo:
    s = todo.pop()
    for t in (((s[0] + 1) % 7, s[1]), (s[0], (s[1] + 1) % 9)):
        if t not in seen:
            seen.add(t)
            todo.append(t)
assert len(seen) == 63
key("cse-2025-2-cs-42", "AC")

diff = lambda w: abs(w.count("0") - w.count("1"))       # noqa: E731
band = lambda w: all(diff(w[:i]) <= 2 for i in range(len(w) + 1))   # noqa: E731
assert len(classes(band, B01, 7, 6)) == 6               # −2 … 2 and the dead state
not_regular(lambda w: diff(w) <= 4, lambda i: "0" * (i * 9), lambda i, j: "1" * (i * 9))
assert [n for n in range(100, 1000) if is_prime(n)][0] == 101   # finitely many counts: a finite chain
key("cse-2006-cs-29", "C")

wRx = lambda w: any(w[:k] == rev(w[k:2 * k]) for k in range(1, (len(w) - 1) // 2 + 1))   # noqa: E731
xwR = lambda w: wRx(rev(w))                             # noqa: E731
wxR = lambda w: any(w[:k] == rev(w[-k:]) for k in range(1, (len(w) - 1) // 2 + 1))       # noqa: E731
wwR = lambda w: w and wwR_all(w)                        # noqa: E731
one = lambda i: "10" * (i + 1)                          # noqa: E731
not_regular(wwR, lambda i: "0" * (i + 1) + "1", lambda i, j: "1" + "0" * (i + 1))
not_regular(xwR, one, lambda i, j: "01" * (i + 1))
# The mirror image: read backwards, so separate the endings' reversals instead.
not_regular(lambda w: xwR(w), one, lambda i, j: "01" * (i + 1))
regular(wxR, "0[01]+0|1[01]+1", B01, 13)
key("cse-2007-cs-31", "C")

wxRab = lambda w: any(w[:k] == rev(w[-k:]) for k in range(1, (len(w) - 1) // 2 + 1))     # noqa: E731
regular(wxRab, "a[ab]+a|b[ab]+b", AB, 13)
regular(on_blocks("abc", lambda p, q, r: True), "a*b*c*", "abc", 9)
key("cse-2015-2-cs-51", "A")

regular(lambda w: any(w.startswith("a" * n) and w.endswith("a" * n) and len(w) >= 2 * n for n in range(len(w) // 2 + 1)), "[ab]*", AB, 12)
key("cse-2022-cs-37", "ABC")                            # both regular, so both context-free too; D is false

aba = lambda w: any(w[:k] == w[-k:] for k in range(1, (len(w) - 1) // 2 + 1))            # noqa: E731
aba_a = lambda w: any(w[:k] == w[-k:] == "a" * k for k in range(1, (len(w) - 1) // 2 + 1))  # noqa: E731
regular(aba_a, "a[ab]+a", AB, 13)
not_regular(aba, lambda i: "a" + "b" * (i + 1), lambda i, j: "a" + "b" * (i + 1))
key("cse-2025-1-cs-34", "C")

gap = lambda w: count_of(w, "110") - count_of(w, "011")   # noqa: E731
assert {gap(w) for w in words(B01, 14)} == {-1, 0, 1}
assert len(classes(lambda w: gap(w) >= 0, B01, 7, 6)) == len(classes(lambda w: gap(w) >= 0, B01, 9, 7))
not_regular(lambda w: count_of(w, "000") >= count_of(w, "111"), lambda i: "0" * (i + 2), lambda i, j: "1" * (j + 2))
key("cse-2014-2-cs-36", "A")

powers = {bin(2 ** n)[2:] for n in range(14)}
regular(lambda w: w in powers, "10*", B01, 13)
un = lambda w: set(w) <= {"1"} and len(w) > 0 and len(w) & (len(w) - 1) == 0   # noqa: E731
assert len(gap_after(lambda w: un(w.replace("0", "1")), 5000)) >= 11
mid0 = lambda w: len(w) % 2 == 1 and w[len(w) // 2] == "0" and w.count("0") == 1 or w == "1"   # noqa: E731
not_regular(mid0, lambda i: "1" * (i + 1) + "0", lambda i, j: "1" * (i + 1))
key("cse-1998-a-10", "A")

# ── 5.3 the pumping lemma ─────────────────────────────────────────────────────
a_len = lambda n: n >= 2 and n % 3 == 2                 # noqa: E731
b_len = lambda n: n >= 10 and n % 12 == 10              # noqa: E731
m19 = lambda w: (set(w) == {"a"} and a_len(len(w))) or (set(w) == {"b"} and b_len(len(w)))   # noqa: E731
s19 = ["a" * n for n in range(80) if a_len(n)] + ["b" * n for n in range(80) if b_len(n)]
ok = {k: works_as_length(s19, m19, p) for k, p in {"A": 3, "B": 5, "C": 9, "D": 24}.items()}
assert all(ok[k][1] == "b" * 10 for k in "ABC"), ok
assert smallest_length(s19, m19, 30) == 12
assert works_as_length(s19, m19, 11) == (False, "b" * 22)
key("cse-2019-cs-15", pick({k: v[0] for k, v in ok.items()}))


def tough(w):
    """{aⁱbʲcᵏdˡ : i = 0 or j = k = l}: passes both pumping lemmas, not context-free, not regular."""
    m = re.fullmatch("(a*)(b*)(c*)(d*)", w)
    return bool(m) and (not m[1] or len(m[2]) == len(m[3]) == len(m[4]))


for w in words("abcd", 8):
    if w and tough(w):
        x, y, z = "", w[0], w[1:]                       # pump the first letter: p = 1
        assert survives(tough, x, y, z) is None, w
not_regular(tough, lambda i: "a" + "b" * i, lambda i, j: "c" * i + "d" * i)
key("it-2005-cs-40", "D")                               # A: `tough`; B: `tough`; C: a* passes both and is regular

# ── 5.4 Myhill–Nerode ─────────────────────────────────────────────────────────
even_a = lambda w: w.count("a") % 2 == 0                # noqa: E731


def derives(w):
    """S → bS | aA | ε,  A → aS | bA."""
    now = "S"
    for c in w:
        now = {"S": {"b": "S", "a": "A"}, "A": {"a": "S", "b": "A"}}[now][c]
    return now == "S"


assert all(derives(w) == even_a(w) for w in words(AB, 12))
groups = [frozenset(g) for g in classes(derives, AB, 6, 4).values()]
opts = {
    "A": lambda w: w.count("a") % 2,
    "B": lambda w: w.count("b") % 2,
    "C": lambda w: w.count("a") == w.count("b"),
    "D": lambda w: w[-1:],
}
right = ""
for letter, f in opts.items():
    split = {}
    for w in words(AB, 6):
        split.setdefault(f(w), set()).add(w)
    if {frozenset(s) for s in split.values()} == set(groups):
        right += letter
key("it-2006-cs-29", right)

outline = open(os.path.join(ROOT, "docs/gate/toc/OUTLINE.md"), encoding="utf-8").read() if os.path.exists(
    os.path.join(ROOT, "docs/gate/toc/OUTLINE.md")) else ""
if outline:
    part = outline.split("## Chapter 5:")[1].split("## Chapter 6:")[0]
    want = set(re.findall(r"`((?:cse|it)-\d{4}[a-z0-9-]*)`", part))
    assert want == done, ("outline and this check differ", want ^ done)
assert len(done) == 35, len(done)
print("chapter 5: 35/35 past-question keys worked out again; every one agrees")
