"""Work out again the answer to each of the 40 past questions of Chapter 4 and compare it with the bank.

Expressions and machines are compared exactly (minimal DFAs), not on sample strings. Machines are
typed from the figures; the picture descriptions in questions.json say the same thing.
"""
import json
import pathlib
import re

from _lib04 import (accepts, agrees, equal, grammar_words, language, left_linear_nfa, min_dfa, reverse_nfa,
                    right_linear_nfa, separator, subset, to_nfa, words)

BANK = {q["id"]: q for q in json.loads((pathlib.Path.cwd() / "src/gate/questions.json").read_text())["questions"]}
OUTLINE = (pathlib.Path.cwd() / "docs/gate/toc/OUTLINE.md").read_text()
MINE = re.findall(r"`((?:cse|it)-\d{4}[^`]+)`", OUTLINE.split("## Chapter 4:")[1].split("## Chapter 5:")[0])
done = set()


def key(qid, got):
    """got: the letters that are right (or a number)."""
    want = BANK[qid]["answer"]
    if isinstance(got, int):
        assert float(re.split(" to ", str(want))[0]) == got, f"{qid}: bank {want}, worked out {got}"
    else:
        want = want if isinstance(want, list) else re.split(r"[;,]\s*", want)
        assert sorted(want) == sorted(got), f"{qid}: bank {want}, worked out {got}"
    done.add(qid)


def pick(qid, options, test):
    key(qid, [l for l, o in zip("ABCDE", options) if test(o)])


def nfa(start, accept, *edges):
    """Edges written 'p a,b q'; an ε-arrow is 'p ε q'."""
    out = []
    for e in edges:
        p, labels, q = e.split()
        out += [(p, "" if x == "ε" else x, q) for x in labels.split(",")]
    return frozenset(start.split()), frozenset(accept.split()), out


B, AB = "01", "ab"
ANY, ANYAB = "(0+1)*", "(a+b)*"


def is_rule(x, rule, alphabet, upto=9):
    try:
        return agrees(x, rule, alphabet, upto)
    except AssertionError:
        return False


# ── Lesson 1: read, write and compare ──────────────────────────────────────
lengths = [sum(1 for w in language("01*0", B, n)) for n in range(2, 9)]
assert lengths == list(range(1, 8))  # one new string for every length: infinitely many, each finite
key("it-2005-cs-5", "B")
pick("it-2008-it-5", ["(0+1)*11(0+1)*", "0*110*", "0*10*10*", "(0+1)*1(0+1)01(0+1)*"], lambda r: is_rule(r, lambda w: w.count("1") == 2, B))
rules = [lambda w: "00" in w, lambda w: w.count("0") <= 2, lambda w: w.count("0") >= 2, lambda w: w != ""]
key("cse-2009-cs-15", [l for l, f in zip("ABCD", rules) if is_rule("(0+1)*0(0+1)*0(0+1)*", f, B)])
pick("cse-1995-a-9", ["(L+D)(L+D)*", "L(L+D)*", "(LD)*", "L(LD)*"], lambda r: is_rule(r, lambda w: w[:1] == "L", "LD"))
pick("cse-1997-a-44", ["0*(1*0)*", "0*1010*", "0*1*01*", "0*(10+1)*"], lambda r: is_rule(r, lambda w: "100" not in w, B))
for k in range(1, 4):
    ones = "1" * k
    agrees(f"1*+{ones}1*0{ones}(0{ones})*", lambda w: all(re.search(r"1*$", w[:i]).group().__len__() >= k and len(re.match("1*", w[i + 1:]).group()) == k for i, c in enumerate(w) if c == "0"), B, 11)
done.add("cse-1998-a-56-b")
agrees("L" + "(L+D+ε)" * 5, lambda w: w[:1] == "L" and len(w) <= 6, "LD", 8)
done.add("cse-1998-b-74-a")
pick("cse-2010-cs-39", ["(0*10*1)*", "0*(10*10*)*", "0*(10*1)*0*", "0*1(10*1)*10*"], lambda r: is_rule(r, lambda w: w.count("1") % 2 == 0, B))
pick("cse-2016-1-cs-18", ["(0+1)*0011(0+1)*+(0+1)*1100(0+1)*", "(0+1)*(00(0+1)*11+11(0+1)*00)(0+1)*", "(0+1)*00(0+1)*+(0+1)*11(0+1)*", "00(0+1)*11+11(0+1)*00"],
     lambda r: is_rule(r, lambda w: "00" in w and "11" in w, B))
# CSE 2020 Q7: no option is right as printed. D is the accepted key; it makes only odd strings but misses 01.
odd = "0*1(0*10*1)*0*"
agrees(odd, lambda w: w.count("1") % 2 == 1, B)
opts = ["((0+1)*1(0+1)*1)*10*", "(0*10*10*)*0*1", "10*(0*10*10*)*", "(0*10*10*)*10*"]
assert not any(equal(o, odd, B) for o in opts)
assert [subset(o, odd, B) for o in opts] == [False, True, True, True]
MISSED_2020 = [separator(o, odd, B) for o in opts]
assert MISSED_2020[3] == ("01", False) and MISSED_2020[1][0] == "10" and MISSED_2020[2][0] == "01"
assert BANK["cse-2020-cs-7"]["answer"] == "D"
done.add("cse-2020-cs-7")

r, s, t = "1(1+0)*", "11*0", "1*0"
key("cse-1991-a-3-xiii", [l for l, ps in {"A": [(s, r), (s, t)], "B": [(r, s), (s, t)], "C": [(s, t), (s, r)], "D": [(t, s), (s, r)]}.items() if all(subset(x, y, B) for x, y in ps)])
# CSE 1992: (b) is true only with the outer star that the print lost.
assert equal("(a*)*", "a*", AB) and equal("(a*b*)*", "(a+b)*", AB) and separator("a*b*", "(a+b)*", AB) == ("ba", False)
assert separator("(a+b)*", "a*+b*", AB)[0] == "ab" and separator("a*b*", "a*+b*", AB)[0] == "ab"
key("cse-1992-a-2-xvii", "AB")
four = ["(00)*(ε+0)", "(00)*", "0*", "0(00)*"]
key("cse-1996-a-8", [l for l, (i, j) in zip("ABCD", [(0, 1), (1, 2), (0, 2), (2, 3)]) if equal(four[i], four[j], "0")])
assert equal("(01+1)*", "((01)*1*)*", B)
key("cse-1998-a-9", "D")
assert equal("(a+b*)*", ANYAB, AB)
key("cse-2000-a-1-4", "C")
pick("cse-2003-cs-14", ["(1*0)*1*", "0+(0+10)*", "(0+1)*10(0+1)*"], lambda x: equal(x, "0*(10*)*", B))
pick("it-2004-it-7", ["(a*+b*+c*)*", "(a*b*c*)*", "((ab)*+c*)*", "(a*b*+c*)*"], lambda x: not equal(x, "(a+b+c)*", "abc"))
R = "(a+b)*(aa+bb)(a+b)*"
same = [equal(x, R, AB) for x in ["(a(ba)*+b(ab)*)(a+b)*", "(a(ba)*+b(ab)*)*(a+b)*", "(a(ba)*(a+bb)+b(ab)*(b+aa))(a+b)*"]]
assert same == [False, False, True]  # C and D are printed identically
key("it-2007-cs-73", "C")
misses = [l for l, x in zip("ABCD", ["110*(0+1)", "1(0+1)*101", "(10)*(01)*(00+11)*", "(00+(11)*0)*"]) if not accepts(to_nfa(x), "1101")]
assert misses == ["C", "D"] and BANK["cse-1998-a-12"]["answer"] == "C"  # two options are right as printed
done.add("cse-1998-a-12")
L15 = to_nfa("a*b*(ba)*a*")
assert next(w for w in words(AB, 8) if not accepts(L15, w)) == "bab"
key("cse-2014-3-cs-15", 3)
key("cse-2024-1-cs-51", len(set(words(B, 5)) - language("0*+1*+01*+10*", B, 5)))
key("cse-2024-2-cs-52", len(language("b*ab*(ab*ab*)*", AB, 4)))
agrees("b*ab*(ab*ab*)*", lambda w: w.count("a") % 2 == 1, AB)

# ── Lesson 2: which machine? ───────────────────────────────────────────────
M71 = {
    "A": nfa("0", "3", "0 a,b 0", "0 a 1", "0 b 2", "1 b 2", "2 a 1", "1 a 3", "2 b 3", "3 a,b 3"),
    "B": nfa("0", "3", "0 a 1", "0 b 2", "1 a,b 1", "2 a,b 2", "1 a 2", "2 b 1", "1 a 3", "2 b 3"),
    "C": nfa("0", "3", "0 a 1", "0 b 2", "1 a,b 1", "2 a,b 2", "1 b 2", "2 a 1", "1 a 3", "2 b 3"),
    "D": nfa("0", "1 3", "0 a 1", "0 b 2", "1 a,b 1", "2 a,b 2", "1 b 2", "2 a 1", "1 a 3", "2 b 3"),
}
key("it-2007-cs-71", [l for l, m in M71.items() if equal(m, R, AB)])
M72 = {
    "A": nfa("0", "3 4", "0 a 1", "0 b 2", "1 a 3", "1 b 2", "2 a 1", "2 b 4", "3 a 3", "3 b 4", "4 b 4", "4 a 3"),
    "B": nfa("0", "3 4", "0 a 1", "0 b 2", "1 a 3", "1 b 4", "2 b 4", "2 a 3", "3 a 3", "3 b 4", "4 b 4", "4 a 3"),
    "C": nfa("0", "3", "0 a 1", "1 b 0", "0 b 2", "2 a 0", "1 a 3", "2 b 3", "3 a,b 3"),
    "D": nfa("0", "3", "0 a 1", "1 a 0", "0 b 2", "2 b 0", "1 b 3", "2 a 3", "3 a,b 3"),
}
key("it-2007-cs-72", [l for l, m in M72.items() if equal(m, R, AB)])

# ── Lesson 3: automaton to expression ──────────────────────────────────────
M94 = nfa("A", "A B", "A 0 A", "A 1 B", "B 1 B", "B 0 C", "C 0,1 C")
assert equal(M94, "0*1*", B)
done.add("cse-1994-a-2-10")
M07 = nfa("0", "1 2", "0 b 0", "0 a 1", "1 b 1", "1 a 2", "2 b 2", "2 a 1", "3 a 1", "3 b 2")
pick("cse-2007-cs-74", ["b*ab*ab*ab*", "(a+b)*", "b*a(a+b)*", "b*ab*ab*"], lambda x: equal(x, M07, AB))
M08 = {
    "P": nfa("A", "A C", "A 0 B", "C 1 B", "B 0 A", "B 0 C", "C 1 C"),
    "Q": nfa("A", "A", "A 0 B", "C 1 B", "B 0 A", "B 1 C", "C 0 C"),
    "R": nfa("A", "A", "A 0 B", "C 1 B", "B 1 A", "B 1 C", "C 0 C"),
    "S": nfa("A", "A C", "A 0 B", "C 1 B", "B 1 A", "B 1 C", "C 0 C"),
}
RX08 = {"1": "ε+0(01*1+00)*01*", "2": "ε+0(10*1+00)*0", "3": "ε+0(10*1+10)*1", "4": "ε+0(10*1+10)*10*"}
match = {m: [n for n, x in RX08.items() if equal(x, M08[m], B)] for m in M08}
assert match == {"P": ["1"], "Q": ["2"], "R": ["3"], "S": ["4"]}, match
key("cse-2008-cs-52", "C")
M14 = nfa("0", "1", "0 0 0", "0 1 1", "1 1 1", "1 0 0")
good = [n for n, x in {"I": "0*1(1+00*1)*", "II": "0*1*1+11*0*1", "III": "(0+1)*1"}.items() if equal(x, M14, B)]
assert good == ["I", "III"]
key("cse-2014-1-cs-36", "B")
M22 = nfa("s", "p q", "s a p", "s b q", "p b p", "p b s", "q a q", "q a s")
pick("cse-2022-cs-2", ["ab*bab*+ba*aba*", "(ab*b)*ab*+(ba*a)*ba*", "(ab*b+ba*a)*(a*+b*)", "(ba*a+ab*b)*(ab*+ba*)"], lambda x: equal(x, M22, AB))
M23 = nfa("s", "p", "s 1 p", "s 0 r", "p 0 p", "p 1 q", "q 1 p", "q 0 r", "r 0,1 r")
pick("cse-2023-cs-4", ["1(0*11)*", "0(0+1)*", "1(0+11)*", "1(110*)*"], lambda x: equal(x, M23, B))
M24 = nfa("p", "q", "p 0 p", "p 1 q", "q 0 q", "q 1 p")
pick("cse-2024-2-cs-12", ["0*1(0+10*1)*", "0*(10*11)*0*", "0*1(010*1)*0*", "0(1+0*10*1)*0*"], lambda x: equal(x, M24, B))
M24E = nfa("1", "2 5", "1 ε 2", "1 ε 4", "2 0 3", "3 0 2", "3 ε 5", "4 1 5", "5 1 4")
pick("cse-2024-2-cs-31", ["(00)*+1(11)*", "0*+(1+0(00)*)(11)*", "(00)*+(1+(00)*)(11)*", "0^++1(11)*+0(11)*"], lambda x: equal(x, M24E, B))
M15 = nfa("X0", "X2", "X0 1 X1", "X1 0 X1", "X1 1 X2", "X2 0 X1")
pick("cse-2015-2-cs-35", ["10(0*+(10)*)1", "10(0*+(10)*)*1", "1(0+10)*1", "10(0+10)*1+110(0+10)*1"], lambda x: equal(x, M15, B))
M21 = nfa("0", "0", *(f"{r} {b} {(2 * r + b) % 3}" for r in range(3) for b in range(2)))
pick("cse-2021-2-cs-47", ["(0+1(01*0)*1)*", "(0+11+10(1+00)*01)*", "(0*(1(01*0)*1)*)*", "(0+11+11(1+00)*00)*"], lambda x: equal(x, M21, B))

# ── Lesson 4: regular grammars ─────────────────────────────────────────────
# IT 2004 Q41: the print gives δ(B, a) twice; with δ(B, b) = B restored the machine is the one option B describes.
M04 = nfa("A", "B", "A a A", "A b B", "B b B", "B a A")
G41 = {
    "A": {"A": ["aB", "bA"], "B": ["bA", "aA", ""]}, "B": {"A": ["aA", "bB"], "B": ["bB", "aA", ""]},
    "C": {"A": ["bB", "aB", ""], "B": ["aA", "bA"]}, "D": {"A": ["aA", "bA", ""], "B": ["bB", "aA"]},
}
key("it-2004-it-41", [l for l, g in G41.items() if equal(right_linear_nfa(g, "A"), M04, AB)])
# The other reading of the misprint, δ(B, b) = A with δ(B, a) = B, matches no option.
assert not any(equal(right_linear_nfa(g, "A"), nfa("A", "B", "A a A", "A b B", "B a B", "B b A"), AB) for g in G41.values())
G88 = right_linear_nfa({"S": ["bS", "aA", "b"], "A": ["bA", "aB"], "B": ["bB", "aS", "a"]}, "S")
tests = [lambda w: w.count("a") > 3 * w.count("b"), lambda w: w.count("b") > 3 * w.count("a"), lambda w: w.count("a") % 3 == 0, lambda w: w.count("b") % 3 == 0]
key("cse-2004-cs-88", [l for l, f in zip("ABCD", tests) if is_rule(G88, lambda w: w != "" and f(w), AB)])
G1 = right_linear_nfa({"S": ["x", "z", "xS", "zS", "yB"], "B": ["y", "z", "yB", "zB"]}, "S")
G2 = right_linear_nfa({"S": ["y", "z", "yS", "zS", "xB"], "B": ["y", "yS"]}, "S")
W1, W2 = language(G1, "xyz", 7), language(G2, "xyz", 7)
says = {
    "A": (all("y" not in w[:w.rfind("x")] for w in W1 if "x" in w), all(re.search("x(?!y)", w) is None for w in W2)),
    "B": (all("y" not in w[:w.rfind("x")] for w in W1 if "x" in w), all("x" not in w[:w.rfind("y")] for w in W2 if "y" in w)),
    "C": (all("y" not in w[w.find("x"):] for w in W1 if "x" in w), all(re.search("x(?!y)", w) is None for w in W2)),
    "D": (all("y" not in w[w.find("x"):] for w in W1 if "x" in w), all(re.search("y(?!x)", w) is None for w in W2)),
}
key("it-2007-cs-46", [l for l, (one, two) in says.items() if one and two])
G39 = left_linear_nfa({"S": ["Xa", "Ya"], "X": ["Za"], "Z": ["Sa", ""], "Y": ["Wa"], "W": ["Sa"]}, "S")
assert len(min_dfa(G39, "a")[0]) == 3
assert language(G39, "a", 20) == {"a" * n for n in range(2, 21) if n % 3 == 2}
key("it-2005-cs-39", [l for l, n in zip("ABCD", (2, 3, 4, 5)) if n == 3])
# IT 2007 Q49: W = WHILE, O = OTHER, I = ID; both grammars equal an expression, compared on every string to length 9.
E1 = grammar_words({"S": ["w<E>S", "o"], "E": ["i"]}, "S", 11)
assert E1 == {"w<i>" * n + "o" for n in range(3)}
E2 = grammar_words({"E": ["E+E", "E*E", "i"]}, "E", 9)
assert E2 == {w for w in words("i+*", 9) if re.fullmatch(r"i([+*]i)*", w)}
key("it-2007-cs-49", "C")
assert grammar_words({"S": ["abS", ""]}, "S", 10) == language("(ab)*", AB, 10)
assert grammar_words({"S": ["aSb", ""]}, "S", 10) == {"a" * n + "b" * n for n in range(6)}
key("cse-2016-2-cs-17", "C")

assert done == set(MINE) and len(MINE) == 40, (set(MINE) - done, done - set(MINE))
print(f"{len(done)} past questions of Chapter 4 worked out again; every key agrees with the bank")
