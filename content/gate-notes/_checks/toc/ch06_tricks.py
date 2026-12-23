"""Chapter 6: every trick works where it says, and fails where it says."""
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _lib06 import (Grammar, ambiguous_within, equivalent, grammar, height, is_cnf, is_infinite, language, leftmost, remove_epsilon, remove_unit, remove_useless,
                    same_as, steps_of, to_cnf, trees, value, words)
from _tricks import finish, proves
import ch06_examples  # noqa: F401  (proves the folded examples)
from toclib import ROOT, smallest

AB, ABC = "ab", "abc"
G = grammar
L = lambda text, n=8: language(G(text), n)
T = lambda text, w: len(trees(G(text), w))
runs = lambda w, letters: (m := re.fullmatch("".join(f"({c}*)" for c in letters), w)) and [len(x) for x in m.groups()]


def shape(letters, rule):
    return lambda w: (r := runs(w, letters)) is not None and bool(rule(*r))


def same(text, rule, letters=AB, n=8):
    return same_as(G(text), rule, letters, n) is None


def one_tree(text, n=8):
    g = G(text)
    return all(len(trees(g, w, 2)) == 1 for w in language(g, n))


def bank():
    return {q["id"]: q for q in json.load(open(os.path.join(ROOT, "src/gate/questions.json"), encoding="utf-8"))["questions"]}


Q = bank()
key = lambda i: Q[i]["answer"]
count = lambda w, *cs: [w.count(c) for c in cs]
diff = lambda w: w.count("a") - w.count("b")


# ── What a grammar generates ────────────────────────────────────────────────

@proves("trick-ends")
def end_first():
    """A → Aα | β is β α*, A → αA | β is α* β, and in the middle the two sides are tied."""
    for al in ("a", "ab", "ba"):
        for be in ("b", "a", "ba"):
            assert L(f"S → S{al} | {be}", 9) == {w for w in words(AB, 9) if re.fullmatch(f"{be}({al})*", w)}
            assert L(f"S → {al}S | {be}", 9) == {w for w in words(AB, 9) if re.fullmatch(f"({al})*{be}", w)}
    assert "acbb" not in L("S → aSb | c")


@proves("trick-edges")
def edges():
    """One rule alone gives an edge; the space between is filled only when the rules differ by one symbol."""
    assert same("S → aSb | aaSb | ε", shape(AB, lambda i, j: j <= i <= 2 * j), n=10)
    assert same("S → aSb | ε", shape(AB, lambda i, j: i == j)) and same("S → aaSb | ε", shape(AB, lambda i, j: i == 2 * j), n=9)
    gap = L("S → aSb | aSbbb | ε")
    assert {"ab", "abbb"} <= gap and "abb" not in gap


@proves("trick-lengths")
def lengths():
    """Over one letter a fixed step of the length is a regular language; two variables spoil the count."""
    three = lambda w: len(w) % 3 == 2
    assert same("S → aaaS | aa", three, "a", 14) and len(smallest("a", three).delta) == 3
    assert sorted(map(len, L("S → aSS | a", 9))) == [1, 3, 5, 7, 9]


@proves("trick-reject")
def reject_only():
    """A kept relation rejects, but a string that passes may still be missing."""
    assert all(diff(w) >= 0 for w in L("S → aSb | aS | ε", 9)) and "abb" not in L("S → aSb | aS | ε")
    M = L("S → aSb | SS | ε")
    assert all(diff(w) == 0 for w in M) and "ba" not in M


@proves("trick-value")
def value_of_s():
    """If every rule gives S the same value, every string has it; one other rule breaks it."""
    assert {diff(w) for w in L("S → SbS | a", 11)} == {1}
    assert min(diff(w) for w in L("S → SbS | a | aS", 8)) == 1 < max(diff(w) for w in L("S → SbS | a | aS", 8))


@proves("trick-far")
def far_pair_outside():
    """Nested pairs are written from outside to inside. S → aSc leaves no place for d's in aⁿbᵐcⁿdᵐ."""
    assert same("S → aSd | X; X → bXc | ε", shape("abcd", lambda i, j, k, l: i == l and j == k), "abcd", 6)
    # Once S → aSc is used first, every string starts with a and ends with c, so none with a d at the end is left.
    assert all(not w.endswith("d") for w in ("a" + x + "c" for x in words("abcd", 4)))


@proves("trick-surplus")
def surplus():
    """≥ stops at ε, > writes one more; a condition with two sides needs two core rules."""
    assert same("S → aSb | A; A → aA | ε", shape(AB, lambda i, j: i >= j))
    assert same("S → aSb | A; A → aA | a", shape(AB, lambda i, j: i > j))
    assert "abbb" in L("S → aSb | B; B → bB | ε")
    assert same("S → aSb | aSbb | ε", shape(AB, lambda i, j: i <= j <= 2 * i), n=10)


@proves("trick-one-each")
def one_symbol_a_step():
    """Steps = length + uses of ε-rules, unless a rule writes two terminals."""
    g = G("S → aS | bS | ε")
    assert all({steps_of(t) for t in trees(g, w)} == {len(w) + 1} for w in language(g, 6))
    assert steps_of(trees(G("S → aSb | ε"), "aabb")[0]) == 3


@proves("cse-2025-1-cs-9")
def q2025_9():
    """aab and abb leave A and B; aabb leaves A."""
    M = L("S → aaB | Abb; A → a | aA; B → b | bB", 9)
    o = {"A": lambda i, j: (i == 2 and j >= 1) or (j == 2 and i >= 1), "B": lambda i, j: i >= 1 and j >= 1 and (j == 2 * i or i == 2 * j),
         "C": lambda i, j: i == j >= 1, "D": lambda i, j: i == j >= 2 and i % 2 == 0}
    alive = lambda *ws: [l for l, r in o.items() if all(shape(AB, r)(w) for w in ws)]
    assert {"aab", "abb", "aabb"} <= M and alive("aab", "abb") == ["A", "B"] and alive("aab", "abb", "aabb") == ["A"] == [key("cse-2025-1-cs-9")]
    assert M == {w for w in words(AB, 9) if shape(AB, o["A"])(w)}


@proves("cse-2017-1-cs-10")
def q2017_10():
    """Every T has its own size; with T → b alone, option A is right."""
    B = lambda w: (m := re.fullmatch(r"((?:ab)+)((?:cb+)+)", w)) and len(m[1]) // 2 == m[2].count("c")
    assert same("S → abScT | abcT; T → bT | b", B, ABC, 9)
    assert L("S → abScT | abcT; T → b", 12) == {"ab" * n + "cb" * n for n in (1, 2, 3)}
    assert key("cse-2017-1-cs-10") == "B"


@proves("cse-2016-1-cs-16")
def q2016_16():
    """ba kills A and C, a kills B."""
    assert L("S → aS | bS | ε", 6) == set(words(AB, 6)) and key("cse-2016-1-cs-16") == "D"
    a = shape(AB, lambda i, j: True)
    c = lambda w: set(w) <= {"a"} or set(w) <= {"b"} or shape(AB, lambda i, j: i == j)(w)
    assert not a("ba") and not c("ba") and diff("a") != 0
    assert same("S → aS | B; B → bB | ε", a)


@proves("cse-2016-1-cs-42")
def q2016_42():
    """The first sets on a and b; n > m would need ab as well."""
    g1 = L("S → aS | B; B → b | bB")
    first = {"A": lambda i, j: i > 0 or j > 0, "B": lambda i, j: i > 0 and j > 0, "C": lambda i, j: i >= 0 or j > 0, "D": lambda i, j: j > 0}
    fits = [l for l, r in first.items() if all((w in g1) == shape(AB, r)(w) for w in ("a", "b"))]
    assert fits == ["D"] == [key("cse-2016-1-cs-42")]
    more = shape(AB, lambda i, j: j > i)
    assert more("b") and not more("a") and not more("ab") and "ab" in g1
    assert same("S → aA | bB; A → aA | B | ε; B → bB | ε", shape(AB, lambda i, j: i > 0 or j > 0))


@proves("cse-2009-cs-12")
def q2009_12():
    """Odd palindromes; with S → ε all of them."""
    pal = lambda w: w == w[::-1]
    assert same("S → aSa | bSb | a | b", lambda w: pal(w) and len(w) % 2) and key("cse-2009-cs-12") == "B"
    assert same("S → aSa | bSb | a | b | ε", pal)


@proves("it-2008-it-34")
def q2008_34():
    """11 is in option B only; 0100 is in all four."""
    A = lambda w: (m := re.fullmatch("(0*)1(0*)", w)) and len(m[2]) == 2 * len(m[1]) and len(m[1]) >= 1
    two = lambda w: w.count("1") == 2
    C = lambda w: ((m := re.fullmatch("(0*)1(0*)", w)) and len(m[1]) == len(m[2])) or A(w)
    o = {"A": A, "B": lambda w: two(w) or A(w), "C": C, "D": lambda w: w.count("0") >= 2}
    M = L("S → AA | B; A → 0A | A0 | 1; B → 0B00 | 1")
    assert "11" in M and [l for l, f in o.items() if f("11")] == ["B"] == [key("it-2008-it-34")]
    assert "0100" in M and all(f("0100") for f in o.values())


@proves("cse-1995-a-45")
def q1995_45():
    """The two expressions contain strings with unequal counts; with a bound an expression is enough."""
    assert re.fullmatch("xy|x+xyy+", "xxxyy") and re.fullmatch("x+y+", "xxy") and key("cse-1995-a-45") == "A"
    assert same("E → xEy | xy", shape("xy", lambda i, j: i == j >= 1), "xy")
    assert {w for w in words("xy", 6) if re.fullmatch("xy|xxyy", w)} == {"x" * n + "y" * n for n in (1, 2)}


@proves("cse-2017-2-cs-16")
def q2017_16():
    """a kills A and D, ε kills B."""
    M = L("S → XY; X → aX | a; Y → aYb | ε")
    o = {"A": lambda m, n: m >= n > 0, "B": lambda m, n: m >= n, "C": lambda m, n: m > n, "D": lambda m, n: m > n > 0}
    fits = lambda *ws: [l for l, r in o.items() if all((w in M) == shape(AB, r)(w) for w in ws)]
    assert fits("a") == ["B", "C"] and fits("a", "") == ["C"] == [key("cse-2017-2-cs-16")]


@proves("it-2006-cs-34")
def q2006_34():
    """abb kills C, aab kills A and D; b would mislead."""
    M = L("S → aSAb | ε; A → bA | ε")
    o = {"A": lambda w: re.fullmatch("([ab]*b)*", w), "B": shape(AB, lambda m, n: m <= n), "C": shape(AB, lambda m, n: m == n), "D": shape(AB, lambda m, n: True)}
    assert "abb" in M and not o["C"]("abb") and "aab" not in M and o["A"]("aab") and o["D"]("aab") and not o["B"]("aab")
    assert "b" not in M and o["B"]("b") and key("it-2006-cs-34") == "B"


@proves("cse-2000-b-7-b")
def q2000_7():
    """Never more a's than b's; b alone is missing."""
    M = L("S → aSAb | ε; A → bA | ε")
    assert all(shape(AB, lambda i, j: j >= i)(w) for w in M) and "b" not in M


@proves("cse-1998-b-66-a")
def q1998_66a():
    """A surplus in every centre; an empty A lets ab in."""
    assert same("S → aSb | aBb | aAb; B → Bb | b; A → aA | a", shape(AB, lambda i, j: i != j and i and j), n=9)
    assert "ab" in L("S → aSb | aBb | aAb; B → Bb | b; A → aA | ε")


@proves("cse-1997-a-55-a")
def q1997_55a():
    """b and d against c and e; a rule b…d breaks it."""
    g = "S → bSe | PQR; P → bPc | ε; Q → cQd | ε; R → dRe | ε"
    ok = lambda i, j, k, m: i + k == j + m
    assert same(g, shape("bcde", ok), "bcde", 6)
    assert "bd" in L(g.replace("bSe", "bSe | bSd"), 4) and not shape("bcde", ok)("bd")


@proves("cse-2023-cs-29")
def q2023_29():
    """aSb adds nothing to X; with X → a | b the ends are tied."""
    assert equivalent(G("S → aSb | X; X → aX | Xb | a | b"), G("X → aX | Xb | a | b")) is None
    assert same("S → aSb | X; X → aX | Xb | a | b", lambda w: re.fullmatch("a*(a|b)b*", w)) and key("cse-2023-cs-29") == "B"
    assert re.fullmatch("[ab]*", "ba") and re.fullmatch("a*b*[ab]", "ba")
    assert same("S → aSb | X; X → a | b", shape(AB, lambda i, j: abs(i - j) == 1))


@proves("cse-2000-a-1-5")
def q2000_15():
    """Even lengths; with two letters the same lengths prove nothing."""
    assert same("S → 0S0 | 00", lambda w: w and len(w) % 2 == 0, "0", 12) and key("cse-2000-a-1-5") == "B"
    assert {len(w) for w in L("S → 0S1 | 01", 10)} == {len(w) for w in L("S → 0S0 | 00", 10)}
    assert same("S → 0S1 | 01", shape("01", lambda i, j: i == j >= 1), "01")


@proves("cse-2017-1-cs-34")
def q2017_34():
    """#a ≥ #b in every string; the count alone does not accept."""
    M = L("S → SaS | aSb | bSa | SS | ε", 6)
    assert all(diff(w) >= 0 for w in M) and diff("babba") < 0 and {"abab", "aaab", "abbaa"} <= M and key("cse-2017-1-cs-34") == "D"
    assert "ba" not in L("S → aSb | SS | ε")


@proves("it-2008-it-78")
def q2008_78():
    """Strip the surplus from the front, then peel unequal ends. A surplus on both sides breaks it."""
    def trick(w):
        d = diff(w)
        if d < 0 or w[:d] != "a" * d:
            return False
        w = w[d:]
        while w and w[0] != w[-1]:
            w = w[1:-1]
        return not w
    M = L("S → aS | A; A → aAb | bAa | ε", 9)
    assert all(trick(w) == (w in M) for w in words(AB, 9))
    assert [o["l"] for o in Q["it-2008-it-78"]["options"] if trick(o["t"])] == ["D"] == [key("it-2008-it-78")]
    assert "aabba" in L("S → aS | Sa | A; A → aAb | bAa | ε") and not trick("aabba")


SIX = "xxyyx xxyyxy xyxy yxxy yxx xyx".split()
XY = "S → xB | yA; A → x | xS | yAA; B → y | yS | {}"


@proves("it-2007-cs-48")
def q2007_48():
    """Equal counts for the usual rule; as printed xxyyxy is missing."""
    even = lambda w: w and w.count("x") == w.count("y")
    assert same(XY.format("xBB"), even, "xy") and [bool(even(w)) for w in SIX] == [False, True, True, True, False, False] and key("it-2007-cs-48") == "C"
    assert even("xxyyxy") and "xxyyxy" not in L(XY.format("yBB"), 6)


BAL = "S → aB | bA; A → a | aS | bAA; B → b | bS | aBB"


@proves("cse-2007-cs-78")
def q2007_78():
    """S equal, A one a more, B one b more; without S → bA, ba is missing."""
    g = G(BAL)
    for v, d in (("S", 0), ("A", 1), ("B", -1)):
        assert {diff(w) for w in language(Grammar(v, g.rules), 7)} == {d}
    assert [o["l"] for o in Q["cse-2007-cs-78"]["options"] if diff(o["t"]) == 0] == ["C"] == [key("cse-2007-cs-78")] and "aabbab" in language(g, 6)
    assert "ba" not in L(BAL.replace("S → aB | bA", "S → aB"))


@proves("it-2006-cs-4")
def q2006_4():
    """All palindromes; without S → ε the even ones are lost."""
    assert same("S → aSa | bSb | a | b | ε", lambda w: w == w[::-1])
    assert [o["l"] for o in Q["it-2006-cs-4"]["options"] if o["t"] != o["t"][::-1]] == ["B"] == [key("it-2006-cs-4")]
    assert "abba" not in L("S → aSa | bSb | a | b")


@proves("cse-2026-1-cs-42")
def q2026_42():
    """The weights of the rules, and the rule B → b that pulls the other way."""
    rules = ["abaABAbba", "aaBBAb", "bBabaa", "aBb", "ab"]
    assert [diff(r) for r in rules] == [0, 1, 1, 0, 0]
    assert [2 * r.count("b") - r.count("a") for r in rules] == [3, 0, 1, 1, 1]
    g = "S → abaABAbba; A → aaBBAb | bBabaa; B → aBb | ab"
    M = L(g, 24)
    assert M and all(0 < diff(w) and w.count("a") <= 2 * w.count("b") for w in M) and "".join(key("cse-2026-1-cs-42")).replace("; ", "") == "BD"
    assert min(diff(w) for w in L(g + " | b", 20)) < 0


@proves("cse-2024-2-cs-42")
def q2024_42():
    """#c − #b is 1 for every rule; #a − #b is not fixed."""
    M = L("S → aS | aSbS | c", 10)
    assert all(w.count("c") - w.count("b") == 1 and w.count("a") >= w.count("b") and w.count("a") > w.count("c") - 2 for w in M)
    assert not diff("c") > 0 and "c".count("c") != 2 * "c".count("b")
    assert [diff(w) for w in ("ac", "acbc")] == [1, 0] and {"ac", "acbc"} <= M


@proves("cse-2006-cs-84")
def q2006_84():
    """An equal string in A, B and C, none in D; too few strings go unseen."""
    o = {x["l"]: G(x["t"].replace("```", "").strip().replace("->", "→").replace("epsilon", "ε")) for x in Q["cse-2006-cs-84"]["options"]}
    assert "ab" in language(o["A"], 2) and "ab" in language(o["B"], 2) and "" in language(o["C"], 2)
    assert same_as(o["D"], shape(AB, lambda i, j: i != j), AB, 8) is None and key("cse-2006-cs-84") == "D"
    assert all(diff(w) for w in L("S → aS | a")) and "b" not in L("S → aS | a")


NE = "N → aNb | aBb | aAb; B → Bb | b; A → aA | a; E → aEb | ab"


@proves("cse-1998-b-66-b", "cse-1998-b-66-c")
def q1998_66():
    """Three separate cases give one tree each; “any” gives two; a shared block keeps two trees."""
    four = lambda w: (m := re.fullmatch("(a+)(b+)(a+)(b+)", w)) and (len(m[1]) == len(m[2]) or len(m[3]) == len(m[4]))
    cut = "S → EN | NE | EE; " + NE
    assert same(cut, four, AB, 9) and one_tree(cut, 9)
    loose = "S → ET | TE; T → XY; X → aX | a; Y → bY | b; E → aEb | ab"
    assert same(loose, four, AB, 9) and T(loose, "abab") == 2
    shared = "S → XC | AY; X → aXb | ab; C → cC | c; A → aA | a; Y → bYc | bc"
    assert all(T(shared, "a" * n + "b" * n + "c" * n) == 2 for n in (1, 2, 3))


@proves("cse-2006-cs-85")
def q2006_85():
    """a and abb leave one formula; a alone leaves two."""
    g = G("S → AC | CB; C → aCb | ε; A → aA | a; B → bB | b")
    o = {"A": lambda l, m: max(l, m) + 2, "B": lambda l, m: l + m + 2, "C": lambda l, m: l + m + 3, "D": lambda l, m: max(l, m) + 3}
    st = lambda l, m: steps_of(trees(g, "a" * l + "b" * m)[0])
    fits = lambda *ps: [k for k, f in o.items() if all(f(*p) == st(*p) for p in ps)]
    assert (st(1, 0), st(1, 2)) == (3, 4) and fits((1, 0)) == ["A", "B"] and fits((1, 0), (1, 2)) == ["A"] == [key("cse-2006-cs-85")]


@proves("it-2008-it-79")
def q2008_79():
    """Six steps, one tree; A → aA gives a second tree."""
    g = "S → aS | A; A → aAb | bAa | ε"
    ts = trees(G(g), "aabbaab")
    assert len(ts) == 1 and steps_of(ts[0]) == 1 + 1 + 3 + 1 and T(g + " | aA", "a") == 2 and key("it-2008-it-79") == "A"


# ── Parse trees ─────────────────────────────────────────────────────────────

@proves("cse-2007-cs-79")
def q2007_79():
    """Two cuts of bbab; a longer string has more trees than cuts."""
    g = G(BAL)
    B = Grammar("B", g.rules)
    M = language(B, 8)
    cuts = lambda w: [(w[:k], w[k:]) for k in range(1, len(w)) if w[:k] in M and w[k:] in M]
    assert cuts("bbab") == [("b", "bab"), ("bba", "b")] and len(trees(g, "aabbab")) == 2 and key("cse-2007-cs-79") == "B"
    long = "aaabbabb"
    assert (len(cuts(long[2:])), len(trees(g, long))) == (2, 3)


CHAIN = "E → E+E | (E*E) | i"


@proves("brackets", "it-2005-cs-83-1", "it-2005-cs-83-2")
def chains():
    """Operators in one chain: 1, 2, 5; brackets with a choice inside multiply; other levels do not add."""
    assert T(CHAIN, "i+(i*i)+i") == 2 and T(CHAIN, "(i+i+i*i)+i+i") == 4 and T(CHAIN, "i+(i+i*i)") == 1
    assert T(CHAIN, "i+i+i+i") == 5 and key("it-2005-cs-83-2") == "A" == key("it-2005-cs-83-1")
    many = [o["l"] for o in Q["it-2005-cs-83-1"]["options"] if T(CHAIN, o["t"].replace("id", "i").replace(" ", "")) > 1]
    assert many == ["A"]
    assert T("E → E+E | i", "i+i+i+i+i") == 14


TWO = "E → E+E | E*E | i"


@proves("cse-2002-b-70-a", "cse-2002-b-70-b", "cse-2002-b-70-c")
def q2002_70():
    """Two tops, two trees; three operators have five; one level for both; levels alone do not repair it."""
    assert T(TWO, "i+i*i") == 2 and T(TWO, "i+i*i+i") == 5
    assert {len(trees(G(x), "i+i*i")) for x in (TWO, "E → E*E | E+E | i")} == {2}
    good = "E → E+T | T; T → T*F | F; F → i"
    assert one_tree(good, 7) and equivalent(G(good), G(TWO), 7) is None
    assert T("E → E+E | T; T → T*F | F; F → i", "i+i+i") == 2


PAIR = "S → aSbS | bSaS | ε"


@proves("cse-2001-b-66-b")
def q2001_66():
    """The partner of the first a: 2 for abab; ababab has 3 partners and 5 trees."""
    even = lambda w: diff(w) == 0
    partners = lambda w: [k for k in range(1, len(w)) if w[k] == "b" and even(w[1:k]) and even(w[k + 1:])]
    assert len(partners("abab")) == T(PAIR, "abab") == 2
    assert (len(partners("ababab")), T(PAIR, "ababab")) == (3, 5)


@proves("trick-meet")
def where_choices_meet():
    """acba is the shortest string with two trees; S → SS never meets S → a."""
    assert ambiguous_within(G("S → aS | Sba | c"), 7) == "acba"
    assert T("S → SS | a", "aaa") == 2 and T("S → SS | a", "a") == 1


@proves("cse-1997-a-55-b")
def q1997_55b():
    """bcde, and bbce with one pairing."""
    g = "S → bSe | PQR; P → bPc | ε; Q → cQd | ε; R → dRe | ε"
    assert ambiguous_within(G(g), 6) == "bcde" and T(g, "bbce") == 1


IF = "S → tS | tSeS | x"  # t: "if … then", e: "else", x: a statement


@proves("cse-1996-a-35")
def q1996_35():
    """Two ifs: one else gives two trees, no else or two elses one."""
    assert (T(IF, "ttxex"), T(IF, "ttx"), T(IF, "ttxexex")) == (2, 1, 1) and key("cse-1996-a-35") == "D"


@proves("trick-first", "cse-2026-1-cs-15")
def first_symbols():
    """Own first terminals give one tree; an ε-rule spoils it. Orders of steps are more than trees."""
    assert one_tree("S → aSS | b", 11)
    g = "S → aSbS | bS | ε"
    assert T(g, "abb") == 2 and T(g, "abab") == 1

    def orders(g, w):
        def ways(form):
            if sum(not g.is_var(s) for s in form) > len(w) or len(form) > 2 * len(w) + 2:
                return 0
            if not any(g.is_var(s) for s in form):
                return int("".join(form) == w)
            return sum(ways(form[:i] + r + form[i + 1:]) for i, s in enumerate(form) if g.is_var(s) for r in g.alts(s))
        return ways((g.start,))
    assert orders(G(g), "abab") > 1
    t, = trees(G(g), "abab")
    assert len(leftmost(G(g), t, right=True)) > 1 and "".join(key("cse-2026-1-cs-15")).replace("; ", "") == "ABC"


@proves("trick-both-ends", "cse-2026-2-cs-19", "cse-1999-a-40")
def both_ends():
    """A useful variable at both ends gives two trees; a useless one does not."""
    assert T("S → SbS | a", "ababa") == 2
    dead = "S → a | A; A → AA"
    assert T(dead, "a") == 1 and L(dead) == {"a"}
    for text, two in (("S → aSb | ε", False), (TWO, True), ("S → aS | Sa | ε", True), ("S → aS | ε", False)):
        assert (ambiguous_within(G(text), 7) is not None) == two
    assert T("S → aS | Sa | ε", "a") == 2 and "".join(key("cse-2026-2-cs-19")).replace("; ", "") == "BC" and key("cse-1999-a-40") == ["C"]


@proves("cse-2006-cs-32")
def q2006_32():
    """Blocks ab and ba; with S → aSb aabb appears."""
    g = "S → SS | ab | ba | ε"
    assert T(g, "ababab") > 1 and "aabb" not in L(g) and same(g, lambda w: re.fullmatch("(ab|ba)*", w)) and key("cse-2006-cs-32") == "B"
    assert "aabb" in L(g + " | aSb")


@proves("cse-2003-cs-51")
def q2003_51():
    """SS: ambiguous and closed under joining; without it abab is lost."""
    M = L("S → aSb | SS | ε")
    assert T("S → aSb | SS | ε", "ababab") > 1 and all(x + y in M for x in M for y in M if len(x + y) <= 8) and key("cse-2003-cs-51") == "C"
    assert "ab" in L("S → aSb | ε") and "abab" not in L("S → aSb | ε")


@proves("trick-overlap")
def overlap():
    """Parts that do not meet: one tree. Parts that meet may still be cured (see q1998_66)."""
    assert one_tree("S → X | Y; X → aXb | ab; Y → aYbb | abb", 9)
    assert not {(n, n) for n in range(1, 30)} & {(n, 2 * n) for n in range(1, 30)}


# ── Operators ───────────────────────────────────────────────────────────────

@proves("trick-brackets-in")
def bracket_levels():
    """Level by level; operators that share a level group together."""
    assert value(G("E → T-E | T; T → T*F | F; F → d"), "9-4-2*1") == 9 - (4 - (2 * 1)) == 7
    assert value(G("E → E-T | E+T | T; T → d"), "8-3+2") == 7 != 8 - (3 + 2) == 3


@proves("cse-2024-1-cs-23")
def q2024_23():
    """The table as a grammar: / weakest, then *, −, + ; from the right except +."""
    g = G("E → M/E | M; M → D*M | D; D → P-D | P; P → P+F | F; F → d")
    assert value(g, "3+1+5*2/7+2-4-7-6/2") == 6 and 9 - (4 - (7 - 6)) == 6 and 18 / 6 / 2 == 1.5


@proves("cse-2016-1-cs-45")
def q2016_45():
    """+ strongest, − from the right, * weakest; school order gives −23."""
    g = G("E → E*M | M; M → P-M | P; P → P+F | F; F → d")
    assert value(g, "2-5+1-7*3") == 9 and 2 - 5 + 1 - 7 * 3 == -23


group = {o: (lambda a, b, o=o: (o, a, b)) for o in "+-*/$#"}


@proves("cse-2018-cs-38")
def q2018_38():
    """$ deeper and from the left, # from the right; one operator alone tells no side."""
    g = G("E → T#E | T; T → T$F | F; F → d")
    assert value(g, "1#2$3$4#5#6", group) == ("#", 1, ("#", ("$", ("$", 2, 3), 4), ("#", 5, 6))) and key("cse-2018-cs-38") == "A"
    assert value(g, "1#2", group) == value(G("E → E#T | T; T → d"), "1#2", group)


@proves("cse-2011-cs-27")
def q2011_27():
    """↓ (here −) weakest from the left: the last one is the root; from the right the first one is."""
    left = value(G("E → E-T | T; T → F*T | F; F → d"), "7-3*4*3-2", group)
    assert left == ("-", ("-", 7, ("*", 3, ("*", 4, 3))), 2) and key("cse-2011-cs-27") == "B"
    assert value(G("E → T-E | T; T → F*T | F; F → d"), "7-3*4*3-2", group)[1] == 7


@proves("cse-2014-2-cs-17", "cse-1997-a-6")
def sides():
    """Back on the left groups left, back on the right groups right, on both sides nothing is fixed."""
    assert value(G("E → E+T | T; T → d"), "1+2+3", group) == ("+", ("+", 1, 2), 3)
    assert value(G("E → T+E | T; T → d"), "1+2+3", group) == ("+", 1, ("+", 2, 3))
    assert T("X → X+X | d", "d+d+d") == 2
    # GATE 2014: only one * comes from S itself, and S never comes back.
    assert all("S" not in r for _, r in G("S → T*P; T → U | T*U; P → Q+P | Q; Q → i; U → i").rules)
    assert key("cse-2014-2-cs-17") == "B" and key("cse-1997-a-6") == "A"


@proves("cse-2000-a-2-21")
def q2000_21():
    """The postfix − of F binds tighter than *; if F leads back to E, id*id- has two trees."""
    g = "E → E*F | F+E | F; F → F- | i"
    t, = trees(G(g), "i*i-")
    assert [x if isinstance(x, str) else x[0] for x in t[1]] == ["E", "*", "F"] and key("cse-2000-a-2-21") == "B"
    assert T(g + " | E", "i*i-") >= 2


@proves("cse-1991-b-10-a")
def q1991_10():
    """One tree, / inside −; E → E-E has two."""
    g = "E → E-T | T; T → T/F | F; F → (E) | i"
    assert one_tree(g, 7)
    t, = trees(G(g), "i-i/i")
    assert t[1][1] == "-" and T("E → E-E | T; T → T/F | F; F → i", "i-i-i") == 2


@proves("it-2007-cs-9")
def q2007_9():
    """The repaired grammar keeps the language; a grammar with a rule deleted does not."""
    assert equivalent(G(TWO), G("E → E+T | T; T → T*F | F; F → i"), 7) is None and key("it-2007-cs-9") == "C"
    lost = "E → E+T | T; T → i"
    assert one_tree(lost, 7) and equivalent(G(TWO), G(lost), 7) == "i*i"


@proves("cse-2016-2-cs-46")
def q2016_46():
    """n for num, w for id: both grammars give one or more [n]; E → ε lets none through."""
    dims = lambda w: re.fullmatch(r"w(\[n\])+", w) is not None
    g1, g2 = "L → w[E; E → n] | n][E", "L → wE; E → E[n] | [n]"
    for g in (g1, g2):
        assert language(G(g), 13) == {"w" + "[n]" * k for k in range(1, 5)} and all(map(dims, language(G(g), 13)))
    assert key("cse-2016-2-cs-46") == "A" and "w" in L(g2 + " | ε")


# ── Clean-up and normal forms ───────────────────────────────────────────────

@proves("trick-versions")
def versions():
    """m equal neighbours: m + 1 versions; with something between them all 2^m."""
    for m in range(1, 5):
        assert sum(l == "S" for l, _ in remove_epsilon(G(f"S → {'A' * m}b; A → aA | ε")).rules) == m + 1
    assert sum(l == "S" for l, _ in remove_epsilon(G("S → XbX; X → aX | ε")).rules) == 4


@proves("cse-1996-b-59")
def q1996_59():
    """Seven right sides after both removals; eight when all variables differ."""
    g = remove_unit(remove_epsilon(G("S → ABAC; A → aA | ε; B → bB | ε; C → d")))
    assert {"".join(r) for l, r in g.rules if l == "S"} == {"ABAC", "ABC", "BAC", "AAC", "AC", "BC", "d"}
    h = remove_epsilon(G("S → ABEC; A → aA | ε; B → bB | ε; E → eE | ε; C → d"))
    assert sum(l == "S" for l, _ in h.rules) == 8


@proves("cse-2008-cs-50")
def q2008_50():
    """A grammar without ε-rules never makes ε; apart from ε nothing is lost."""
    g = G("S → aSb | ε")
    assert "" in language(g, 6) and language(remove_epsilon(g), 6) == language(g, 6) - {""}
    assert [o["l"] for o in Q["cse-2008-cs-50"]["options"] if "II" not in re.split(r"[ ,]+", o["t"])] == ["C"] == [key("cse-2008-cs-50")]


CNF = "S → SS | a"


@proves("trick-odd", "cse-1994-b-42", "cse-1992-a-2-xviii", "cse-2024-1-cs-49")
def cnf_steps():
    """2n − 1 steps in CNF; one a symbol in Greibach form; a unit rule adds a step."""
    st = lambda text, w: {steps_of(t) for t in trees(G(text), w)}
    assert all(st(CNF, "a" * n) == {2 * n - 1} for n in range(1, 8))
    assert st("S → aB; B → b", "ab") == {2} and st("S → A; A → a", "a") == {2}
    assert [x for x in (38, 39, 40, 42) if x % 2] == [39] == [2 * 20 - 1]
    assert 2 * 90 - 1 == 179 and key("cse-2024-1-cs-49") in ("179 to 179", 179, "179") and key("cse-1992-a-2-xviii") == ["C"]
    f = {"A": lambda l: 2 * l, "B": lambda l: 2 * l + 1, "C": lambda l: 2 * l - 1, "D": lambda l: l}
    assert [k for k in f if f[k](2) == 3] == ["C"] and [k for k in f if f[k](1) == 1] == ["C", "D"]


@proves("trick-powers")
def powers():
    """Smallest height = exponent of the next power of 2, plus 1."""
    low = lambda n: min(height(t) for t in trees(G(CNF), "a" * n, 5000))
    up = lambda n: next(k for k in range(9) if 2 ** k >= n)
    assert all(low(n) == up(n) + 1 for n in range(1, 10))
    assert (up(20) + 1, up(16) + 1) == (6, 5) and low(1) == 1


@proves("trick-count-rules")
def count_rules():
    """The count of rules, and a grammar where an old variable does better."""
    def quick(g):
        inside = {s for _, r in g.rules if len(r) > 1 for s in r if not g.is_var(s)}
        return sum(max(1, len(r) - 1) for _, r in g.rules) + len(inside)
    for text in ("S → aSa | b", "S → aSbS | c", "S → aSBB | b; B → bB | c"):
        assert quick(G(text)) == len(to_cnf(G(text)).rules)
    old, two = G("S → aA; A → a"), G("S → AA; A → a")
    assert quick(old) == 3 and is_cnf(two) and equivalent(old, two) is None and len(two.rules) == 2


@proves("trick-loop")
def loop():
    """A useful loop with a symbol beside it is infinite; a dead one is not."""
    assert is_infinite(G("S → AB; A → aS | a; B → b"))
    dead = G("S → a | A; A → bA")
    assert not is_infinite(dead) and language(dead, 9) == {"a"} and ("A", ("b", "A")) not in remove_useless(dead).rules


@proves("trick-empty")
def empty_cell():
    """bc is empty, so a·bc gives nothing, and abc is still made."""
    g = G("S → AB | SC; A → a; B → b; C → AB | c")
    makes = lambda w: {v for v in g.variables if w in language(Grammar(v, g.rules), len(w))}
    assert makes("bc") == set() and makes("abc") == {"S"} and makes("ab") == {"S", "C"}


finish("06-context-free-grammars")
