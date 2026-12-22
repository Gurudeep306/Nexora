"""Chapter 4: every practice answer worked out from the words of the question."""
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib04 import accepts, equal, grammar_words, language, left_linear_nfa, min_dfa, right_linear_nfa, thompson, parse, to_nfa, words
from toclib import practice

B, AB = "01", "ab"
P = {k[-6:]: v for k, v in practice("04-regular-expressions").items()}
got = {}


def plain(t):
    """An expression in KaTeX → plain text."""
    return t.strip("$").replace("^*", "*").replace("\\varepsilon", "ε")


def options(q):
    return {o["l"]: plain(o["t"]) for o in P[q]["options"]}


def rule(x, says, alphabet, upto=9):
    m = to_nfa(x)
    return all(accepts(m, w) == bool(says(w)) for w in words(alphabet, upto))


def right(q, says, alphabet):
    """The letters of the options that describe exactly the strings of a plain-words rule."""
    return [l for l, e in options(q).items() if rule(e, says, alphabet)]


def one(letters):
    assert len(letters) == 1, letters
    return letters[0]


def states(x, alphabet):
    return len(min_dfa(x, alphabet)[0])


def table(start, accept, rows, alphabet=AB):
    return frozenset([start]), frozenset(accept), [(p, c, q) for p, to in rows.items() for c, qs in zip(alphabet, to.split()) for q in qs.split(",") if q != "-"]


val = lambda w: int(w or "0", 2)

# ── Lesson 1 ────────────────────────────────────────────────────────────────
says = {"A": lambda w: "aa" not in w, "B": lambda w: "bb" not in w, "C": lambda w: w.count("a") == 1, "D": lambda w: w.endswith("b")}
got["01-q01"] = one([l for l, f in says.items() if rule("(b+ab)*(a+ε)", f, AB)])
got["01-q02"] = one(right("01-q02", lambda w: "11" not in w and not w.endswith("1"), B))
got["01-q03"] = right("01-q03", lambda w: len(w) % 2 == 0, AB)
got["01-q04"] = one([l for l, e in options("01-q04").items() if equal(e, "(a+ba)*", AB)])
m = to_nfa("(b+ab)*a*(b+ba)*")
miss = next(w for w in words(AB, 8) if not accepts(m, w))
assert miss == "aabaa"
got["01-q05"] = len(miss)
m = to_nfa("0*1*0*")
gaps = [w for w in words(B, 4) if not accepts(m, w)]
assert set(gaps) == {"101", "0101", "1010", "1001", "1011", "1101"}
got["01-q06"] = len(gaps)
f = [sum(accepts(to_nfa("(0+10)*"), w) for w in words(B, n, n)) for n in range(7)]
assert f == [1, 1, 2, 3, 5, 8, 13] and sum("11" not in w for w in words(B, 6, 6)) == 21
got["01-q07"] = f[6]

got["01-q08"] = one([l for l, e in options("01-q08").items() if equal(e.replace("\\varnothing", "∅"), "a*", AB)])
assert equal("∅*(ε+a)*+∅b", "a*", AB)
got["01-q10"] = len(language("a*b*", AB, 4) & language("b*a*", AB, 4))
got["01-q09"] = sum("11" not in w for w in words(B, 7, 7))
assert sum("11" not in w for w in words(B, 8, 8)) == 55 and rule("(0+10)*(ε+1)", lambda w: "11" not in w, B)
assert [sum(accepts(to_nfa("(0+10)*"), w) for w in words(B, n, n)) for n in (6, 7)] == [13, 21]


def lost(e, w, alphabet=AB):
    assert not accepts(to_nfa(e), w), (e, w)


def made(e, w):
    assert accepts(to_nfa(e), w), (e, w)


# The strings the solutions name
lost("(10)*0*", "010"), lost("(0*10)*", "0"), made("(1*0)*", "110"), lost("(aa+bb)*(ab+ba)*", "abaa"), made("((a+b)*(a+b)*)*", "a")
lost("(a*ba)*", "a"), lost("a*(ba)*", "baa"), made("(a*ba)*a*b*", "b")

# ── Lesson 2 ────────────────────────────────────────────────────────────────
shared = lambda t: {"sym": lambda: 2, "alt": lambda: shared(t[1]) + shared(t[2]) + 2, "star": lambda: shared(t[1]) + 2, "cat": lambda: shared(t[1]) + shared(t[2]) - 1}[t[0]]()
got["02-q01"] = shared(parse("(a+b)*ab"))
assert states("(a+b)*ab", AB) == 3
star = [("s", "", "1"), ("1", "a", "2"), ("2", "", "e"), ("s", "", "e"), ("e", "b", "f")]  # the arrow 2 → 1 is deleted
got["02-q02"] = one([l for l, e in options("02-q02").items() if equal((frozenset("s"), frozenset("f"), star), e, AB)])
m = table("P", "R", {"P": "P,Q P", "Q": "- R", "R": "- -"})
got["02-q03"] = one([l for l, e in options("02-q03").items() if equal(m, e, AB)])
got["02-q04"] = states("a(a+b)*b", AB)
got["02-q05"] = [o["l"] for o in P["02-q05"]["options"] if accepts(to_nfa("(ab+a)*b"), o["t"].strip("`"))]
got["02-q06"] = states("ab(a+b)*+ba(a+b)*", AB)
follow = lambda x: tuple(accepts(to_nfa("(a+b)*ab(a+b)*"), x + w) for w in words(AB, 4))
got["02-q07"] = [o["l"] for o in P["02-q07"]["options"] if follow(o["t"].strip("`")) == follow("bba")]

# ── Lesson 3 ────────────────────────────────────────────────────────────────
m = table("P", "R", {"P": "Q P", "Q": "Q R", "R": "Q P"})
got["03-q01"] = one([l for l, e in options("03-q01").items() if equal(m, e, AB)])
lost("b*aa*b", "abbab"), made("(a+b)*ab(a+b)*", "aba"), lost("a(a+b)*b", "bab")
m = table("X", "XY", {"X": "Y X", "Y": "Z Y", "Z": "X Z"})
got["03-q02"] = [l for l, e in options("03-q02").items() if equal(m, e, AB)]
lost(options("03-q02")["B"], ""), lost(options("03-q02")["D"], "b")
m = table("X", "Y", {"X": "X Y", "Y": "Y X"}, B)
got["03-q03"] = one([l for l, e in options("03-q03").items() if equal(m, e, B)])
got["03-q04"] = one(right("03-q04", lambda w: val(w) % 3 == 1, B))
lost("0*1(01*0)*", "111")
got["03-q05"] = right("03-q05", lambda w: val(w) % 4 == 0, B)
got["03-q06"] = one(right("03-q06", lambda w: "aa" not in w and "bb" not in w, AB))
lost(options("03-q06")["A"], "ba"), made(options("03-q06")["B"], "abba"), lost(options("03-q06")["D"], "a")

# ── Lesson 4 ────────────────────────────────────────────────────────────────


def grammar(t):
    rules = {}
    for line in re.split(r",\s*(?:\\;)?\s*(?=[A-Z] )", plain(t).replace("\\;", " ")):
        v, rs = re.split(r"\s*\\to\s*", line.strip())
        rules[v] = ["" if r.strip() == "ε" else r.strip() for r in rs.split("\\mid")]
    return rules


m = table("P", "Q", {"P": "Q P", "Q": "Q P"})
got["04-q01"] = one([o["l"] for o in P["04-q01"]["options"] if equal(right_linear_nfa(grammar(o["t"]), "P"), m, AB)])
m = right_linear_nfa({"S": ["aS", "bA"], "A": ["aB"], "B": ["aB", "bA", ""]}, "S")
each = lambda w: "bb" not in w and not w.endswith("b")
says = {"A": lambda w: w.endswith("ba"), "B": each, "C": lambda w: "b" in w and each(w), "D": lambda w: w.count("b") >= 2}
got["04-q02"] = one([l for l, f in says.items() if rule(m, f, AB)])
assert equal(m, "a*ba(a+ba)*", AB)
got["04-q03"] = states(right_linear_nfa({"S": ["aaS", "aaaaa"]}, "S"), "a")
langs = {o["l"]: grammar(o["t"]) for o in P["04-q04"]["options"]}
regular = {"A": "a(aa)*", "C": "b(ab)*", "D": "(a+b)(a+b)*"}
for l, e in regular.items():
    assert grammar_words(langs[l], "S", 7) == {w for w in words(AB, 7) if accepts(to_nfa(e), w)}, l
assert equal(left_linear_nfa(langs["C"], "S"), regular["C"], AB)
assert grammar_words(langs["B"], "S", 8) == {"a" * n + "b" * n for n in range(1, 5)}
got["04-q04"] = sorted(regular)
assert grammar_words({"S": ["0A", ""], "A": ["S1"]}, "S", 8) == {"0" * n + "1" * n for n in range(5)}
got["04-q05"] = "D"
left = left_linear_nfa({"S": ["S0", "A1"], "A": ["A1", ""]}, "S")
assert equal(left, "1*10*", B)
langs = {o["l"]: right_linear_nfa(grammar(o["t"]), "S") for o in P["04-q06"]["options"]}
got["04-q06"] = one([l for l, m in langs.items() if equal(m, left, B)])
assert equal(langs["B"], "0*11*", B) and accepts(left, "11") and not accepts(langs["D"], "11") and not accepts(left, "01")

assert set(got) == set(P), set(got) ^ set(P)
for k, v in got.items():
    assert P[k]["answer"] == v, (k, v, P[k]["answer"])
    for w in P[k]["common_wrong"]:
        assert w["answer"] != v, (k, "a common wrong answer is the right one")
print(f"{len(got)} practice answers agree")
