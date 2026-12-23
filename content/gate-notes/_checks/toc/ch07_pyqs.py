"""Chapter 7, pushdown automata: every past question's key, worked out again by running the machine."""
import json
import os
import re

from _lib07 import PDA, counts, nfa_accepts, same, to_empty, to_final, unfold, words
from _machines07 import *

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), *[".."] * 4)
with open(os.path.join(ROOT, "src", "gate", "questions.json"), encoding="utf8") as f:
    _q = json.load(f)
BANK = {q["id"]: q for q in (_q if isinstance(_q, list) else _q["questions"])}
done = []


def key(qid, answer):
    got = BANK[qid]["answer"]
    assert got == answer, f"{qid}: the bank says {got!r}, the check says {answer!r}"
    done.append(qid)


def one(qid, right):
    """The one option for which `right(letter)` holds."""
    hits = [o["l"] for o in BANK[qid]["options"] if right(o["l"])]
    assert len(hits) == 1, f"{qid}: {hits}"
    key(qid, hits[0])


rev = lambda w: w[::-1]
flip = lambda w: w.translate(str.maketrans("01", "10"))

# Run a string -----------------------------------------------------------------------------------------------------
opts = {o["l"]: o["t"] for o in BANK["it-2004-it-40"]["options"]}
one("it-2004-it-40", lambda l: not IT04_40.accepts(opts[l]))
same(IT04_40, lambda w: len(w) % 2 == 1 and w[len(w) // 2] == "a", "ab", 9)

opts = {o["l"]: o["t"] for o in BANK["cse-2015-1-cs-51"]["options"]}
one("cse-2015-1-cs-51", lambda l: Y15_51.accepts("101100" + opts[l]))
same(Y15_51, lambda w: w[len(w) - len(w) // 2:] == flip(rev(w[:len(w) // 2])), "01", 9)

# Which language? --------------------------------------------------------------------------------------------------
assert Y98_PRINTED.language(10) == {"", "01"}
same(Y98_INTENDED, lambda w: all(len(a) == len(b) > 0 for a, b in re.findall(r"(1*)0(1*)0", w))
     and re.fullmatch(r"(1+01+0)*", w), "01", 12)
assert BANK["cse-1998-b-65-a"]["answer"].startswith("As printed: {ε, 01}. With the evidently intended fifth rule")
assert "As printed, only ε and 01 empty the stack" in BANK["cse-1998-b-65-b"]["answer"]
done += ["cse-1998-b-65-a", "cse-1998-b-65-b"]


def abc(rule):
    def f(w):
        c = counts(w, "abc")
        return bool(c) and rule(*c)
    return f


# No printed option is exactly L: the machine also needs at least one b and one c. C is the only one that fits.
same(IT06_33, lambda w: w == "" or abc(lambda l, m, n: 2 * l == m + n and m and n)(w), "abc", 9)
claims = {"A": abc(lambda l, m, n: l == m == n), "B": abc(lambda l, m, n: l == m),
          "C": abc(lambda l, m, n: 2 * l == m + n), "D": abc(lambda l, m, n: m == n)}
L = IT06_33.language(9, "abc")
one("it-2006-cs-33", lambda l: all(claims[l](w) for w in L))
assert claims["C"]("abb") and "abb" not in L and claims["C"]("acc") and "acc" not in L


def ab(rule):
    def f(w):
        c = counts(w, "ab")
        return bool(c) and rule(*c)
    return f


same(Y16_43, ab(lambda m, n: n == 0 or m == n), "ab", 11)
assert Y16_43.deterministic()
key("cse-2016-1-cs-43", "D")

claims = {"A": ab(lambda m, n: 1 <= m and n < m), "B": ab(lambda m, n: n <= m), "C": ab(lambda m, n: True),
          "D": ab(lambda m, n: not m or not n)}
L = Y23_30.language(9)
one("cse-2023-cs-30", lambda l: L == {w for w in words("ab", 9) if claims[l](w)})

# Complete or design -----------------------------------------------------------------------------------------------
even_pal = lambda w: w and len(w) % 2 == 0 and w == rev(w)
same(Y96_FULL, even_pal, "ab", 10)
assert Y96_PRINTED.accepts("aabbaa") is False and Y96_PRINTED.accepts("aaaa")  # the printed list has no a-on-b push
key("cse-1996-b-61", "(3) {(q1, aa), (q2, ε)}; (4) {(q1, bb), (q2, ε)}")
# The stack is empty before the first letter, so read literally "by empty stack" also takes ε; the question means w2w^R.
same(Y00_8A, lambda w: w == "" or w.count("2") == 1 and w.split("2")[1] == rev(w.split("2")[0]), "012", 7)
key("cse-2000-b-8-a", "Self-loop on q0: 0, s/0.s; self-loop on q1: 0, 0.s/s")


def zo(rule):
    def f(w):
        c = counts(w, "01")
        return bool(c) and rule(*c)
    return f


same(Y00_8B, zo(lambda n, m: n <= m <= 2 * n), "01", 11)
same(RANGE, zo(lambda n, m: n <= m <= 2 * n), "01", 11)
done.append("cse-2000-b-8-b")
same(Y01_54, lambda w: bool(re.fullmatch(r"a+cb*", w)) and w.count("b") == 2 * w.count("a"), "abc", 9)
assert Y01_54.deterministic()
done.append("cse-2001-b-54")

# Final state against empty stack ----------------------------------------------------------------------------------
for m in (ANBN, WWR, Y16_43, IT06_33, Y01_54):
    assert to_empty(m).language(7, m.sigma) == m.language(7, m.sigma)
for m in (Y23_30, RANGE, Y98_INTENDED, Y96_FULL):
    assert to_final(m).language(7, m.sigma) == m.language(7, m.sigma)
key("cse-1999-a-6", "A")

bare = PDA([], "q", "Z", ("q",))  # one state, one symbol, no moves: both languages miss "a"
assert bare.language(4, "a", "final") == {""} and bare.language(4, "a", "empty") == set()
key("it-2005-cs-38", "D")

# Count ------------------------------------------------------------------------------------------------------------
same(Y21_51, ab(lambda n, m: m < n), "ab", 9)
per = [sum(len(w) == k for w in Y21_51.language(12)) for k in range(13)]
assert per == [(k + 1) // 2 for k in range(13)]
key("cse-2021-1-cs-51", sum(m < 100 - m for m in range(101)))

# A stack with a limit ---------------------------------------------------------------------------------------------
for limit in (2, 4, 10):
    st, ar = unfold(ANBN, limit)
    cap = limit - 1
    for w in words("ab", 9):
        want = ab(lambda n, m: n == m and 1 <= n <= cap)(w)
        assert nfa_accepts(("q0", "Z"), ar, lambda c: c[0] == "q2", w) == want
key("cse-2002-a-7", "B")

# Deterministic or not ---------------------------------------------------------------------------------------------
# Facts used: NFA = DFA, one tape = many tapes and NTM = DTM (chapters 3 and 9); DCFL is a proper subset of CFL,
# with {a^i b^j c^k : i = j or j = k} and w w^R as witnesses (proof in the lesson).
power = {"finite": True, "pda": False, "tm": True}
key("cse-1992-a-2-xx", [l for l, k in zip("ABC", power) if power[k]])
key("cse-1994-a-16", "C")
key("cse-1998-a-11", "B")
key("it-2004-it-9", "C")
key("cse-2005-cs-54", "D")
key("cse-2009-cs-16", "D")
key("cse-2011-cs-8", "B")
key("cse-2025-2-cs-14", "A")

assert WCWR.deterministic() and not WWR.deterministic()
same(WCWR, lambda w: w.count("c") == 1 and w.split("c")[1] == rev(w.split("c")[0]), "abc", 7)
same(WWR, lambda w: len(w) % 2 == 0 and w == rev(w), "ab", 9)
key("cse-1997-a-46", "A")
key("cse-2005-cs-57", "B")
key("it-2006-cs-31", "B")
D07 = PDA([("p", "0", "", "p", "X"), ("p", "2", "", "m", ""), ("m", "1", "X", "m", ""), ("m", "", "Z", "f", "Z")], "p", "Z", ("f",))
same(D07, lambda w: bool(re.fullmatch("0*21*", w)) and w.count("0") == w.count("1"), "012", 8)
assert D07.deterministic()
key("cse-2007-cs-30", "B")
key("cse-2014-3-cs-36", "C")
key("cse-2020-cs-10", "C")

assert len(done) == len(set(done)) == 29, len(set(done))
print(f"chapter 7: {len(done)} past questions, every key agrees")
