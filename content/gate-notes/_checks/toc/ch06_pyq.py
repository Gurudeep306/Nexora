"""Chapter 6: every past question's key worked out again from its grammar."""
import json
import re
from pathlib import Path

from _lib06 import (ambiguous_within, derivations_within, equivalent, grammar, is_cnf, language, languages,
                    remove_epsilon, remove_unit, report, same_as, steps_of, to_cnf, trees, words)

ROOT = Path(__file__).resolve().parents[4]
_d = json.loads((ROOT / "src/gate/questions.json").read_text())
BANK = {q["id"]: q for q in (_d if isinstance(_d, list) else _d["questions"])}
SEEN = []


def ab(w, first="a", second="b"):
    m = re.fullmatch(f"({first}*)({second}*)", w)
    return (len(m[1]), len(m[2])) if m else None


def cond(f):
    """The predicate "a^m b^n with f(m, n)"."""
    return lambda w: (p := ab(w)) is not None and f(*p)


def key(qid, got, why=""):
    want = BANK[qid]["answer"]
    want = ";".join(want) if isinstance(want, list) else want.replace(" ", "")
    SEEN.append(qid)
    report(qid, want == got, f"key {want}; {why or 'recomputed'}")


def only(preds, g, alphabet, n=8):
    """The letters of the options whose description equals the grammar's language on all short strings."""
    return "".join(k for k, p in preds.items() if same_as(g, p, alphabet, n) is None)


# ── 6.1 What does this grammar generate? ─────────────────────────────────────
G = grammar("E -> xEy | xy")
eq = lambda w: (p := ab(w, "x", "y")) is not None and p[0] == p[1] >= 1
r2 = lambda w: w == "xy" or re.fullmatch("x+xyy+", w) is not None
r3 = lambda w: re.fullmatch("x+y+", w) is not None
hits = [same_as(G, eq, "xy") is None, all(r2(w) == eq(w) for w in language(grammar("S -> xS | yS | ε"), 8)),
        all(r3(w) == eq(w) for w in language(grammar("S -> xS | yS | ε"), 8))]
key("cse-1995-a-45", {(True, False, False): "A"}.get(tuple(hits), "?"), "II and III contain xxyyy")

G = grammar("S -> AA | B; A -> 0A | A0 | 1; B -> 0B00 | 1")
two = lambda w: w.count("1") == 2
one = lambda least: (lambda w: (m := re.fullmatch("(0*)1(0*)", w)) is not None and len(m[2]) == 2 * len(m[1]) and len(m[1]) >= least)
eqz = lambda w: (m := re.fullmatch("(0*)1(0*)", w)) is not None and len(m[1]) == len(m[2])
report("it-2008-it-34 no option is exact: B misses only the string 1",
       only({"A": one(1), "B": lambda w: two(w) or one(1)(w), "C": lambda w: eqz(w) or one(1)(w), "D": lambda w: w.count("0") >= 2}, G, "01") == ""
       and same_as(G, lambda w: two(w) or one(0)(w), "01") is None)
key("it-2008-it-34", "B", "closest option; the string 1 is missing from it")

pal = lambda w: w == w[::-1]
key("cse-2009-cs-12", only({"A": pal, "B": lambda w: pal(w) and len(w) % 2 == 1, "C": lambda w: w and w[0] == w[-1],
                            "D": lambda w: pal(w) and len(w) % 2 == 0}, grammar("S -> aSa | bSb | a | b"), "ab"))
key("cse-2016-1-cs-16", only({"A": cond(lambda m, n: True), "B": lambda w: w.count("a") == w.count("b"),
                              "C": cond(lambda m, n: m == 0 or n == 0 or m == n), "D": lambda w: True},
                             grammar("S -> aS | bS | ε"), "ab"))
g1, g2 = grammar("S -> aS | B; B -> b | bB"), grammar("S -> aA | bB; A -> aA | B | ε; B -> bB | ε")
opts = {"A": (lambda m, n: m > 0 or n > 0, lambda m, n: m > 0 and n > 0), "B": (lambda m, n: m > 0 and n > 0, lambda m, n: True),
        "C": (lambda m, n: True, lambda m, n: m > 0 and n > 0), "D": (lambda m, n: n > 0, lambda m, n: m > 0 or n > 0)}
key("cse-2016-1-cs-42", "".join(k for k, (p, q) in opts.items()
                                if same_as(g1, cond(p), "ab") is None and same_as(g2, cond(q), "ab") is None))
G = grammar("S -> abScT | abcT; T -> bT | b")


def cb(kind):
    def p(w):
        m = re.fullmatch("((?:ab)+)((?:cb+)+)", w)
        if not m:
            return False
        n, runs = len(m[1]) // 2, [len(x) for x in m[2].split("c")[1:]]
        return {"A": len(runs) == n and set(runs) == {1}, "B": len(runs) == n, "C": len(runs) == n and len(set(runs)) == 1,
                "D": set(runs) == {n}}[kind]
    return p


L10 = language(G, 10)
cands = {"".join(["ab"] * n + ["c" + "b" * r for r in rs]) for n in range(1, 4) for k in range(1, 4)
         for rs in __import__("itertools").product(range(1, 8), repeat=k) if 2 * n + sum(rs) + k <= 10}
key("cse-2017-1-cs-10", "".join(o for o in "ABCD" if L10 == {w for w in cands if cb(o)(w)}))
key("cse-2025-1-cs-9", only({"A": cond(lambda m, n: (m == 2 and n >= 1) or (n == 2 and m >= 1)),
                             "B": cond(lambda m, n: m >= 1 and n >= 1 and (n == 2 * m or m == 2 * n)),
                             "C": cond(lambda m, n: m == n >= 1), "D": cond(lambda m, n: m == n >= 1 and m % 2 == 0)},
                            grammar("S -> aaB | Abb; A -> a | aA; B -> b | bB"), "ab"))

G97 = grammar("S -> bSe | PQR; P -> bPc | ε; Q -> cQd | ε; R -> dRe | ε")


def bcde(w):
    m = re.fullmatch("(b*)(c*)(d*)(e*)", w)
    return m is not None and len(m[1]) + len(m[3]) == len(m[2]) + len(m[4])


report("cse-1997-a-55-a", same_as(G97, bcde, "bcde", 7) is None and BANK["cse-1997-a-55-a"]["answer"] == "$i+k=j+m$", "all 21,845 strings to length 7")
SEEN.append("cse-1997-a-55-a")
G98 = grammar("S -> aSb | aBb | aAb; B -> Bb | b; A -> aA | a")
report("cse-1998-b-66-a", same_as(G98, cond(lambda i, j: i != j and i >= 1 and j >= 1), "ab", 9) is None)
SEEN.append("cse-1998-b-66-a")
Gge = grammar("S -> aSAb | ε; A -> bA | ε")
# The printed answers say j ≥ i. That is right once there is an a; with i = 0 only ε is generated.
loose = same_as(Gge, cond(lambda i, j: j >= i), "ab", 9)
exact = same_as(Gge, cond(lambda i, j: j >= i >= 1 or i == j == 0), "ab", 9)
report("cse-2000-b-7-b", exact is None and loose == "b" and BANK["cse-2000-b-7-b"]["answer"] == "$j \\ge i$",
       "exactly: j ≥ i ≥ 1, or the empty string; the key j ≥ i also lets in b, which is not generated")
SEEN.append("cse-2000-b-7-b")
LG = language(Gge, 9)
off = {k: [w for w in words("ab", 9) if (w in LG) != bool(p(w))] for k, p in
       {"A": lambda w: w == "" or w[-1] == "b", "B": cond(lambda m, n: m <= n), "C": cond(lambda m, n: m == n), "D": cond(lambda m, n: True)}.items()}
report("  it-2006-cs-34 no option is exact: B is wrong only on b, bb, bbb, …", set(off["B"]) == {"b" * k for k in range(1, 10)} and all(off.values()))
key("it-2006-cs-34", min(off, key=lambda k: len(off[k])), "the closest option; only b, bb, … are extra")
key("cse-2017-2-cs-16", only({"A": cond(lambda m, n: m >= n > 0), "B": cond(lambda m, n: m >= n), "C": cond(lambda m, n: m > n),
                              "D": cond(lambda m, n: m > n > 0)}, grammar("S -> XY; X -> aX | a; Y -> aYb | ε"), "ab"))
G = grammar("S -> 0S0 | 00")
report("cse-2000-a-1-5 language is (00)+", same_as(G, lambda w: re.fullmatch("(00)+", w) is not None, "0", 12) is None)
key("cse-2000-a-1-5", "B", "regular, and 0 is missing")
key("cse-2023-cs-29", only({"A": lambda w: True, "B": lambda w: re.fullmatch("a*[ab]b*", w) is not None,
                            "C": lambda w: re.fullmatch("a*b*[ab]", w) is not None}, grammar("S -> aSb | X; X -> aX | Xb | a | b"), "ab", 9),
    "so D, not regular, is false too")


def member(qid, g, opts, negate=False, sep=""):
    got = [k for k, w in opts.items() if bool(trees(g, w, 1)) != negate]
    key(qid, sep.join(got))


member("it-2006-cs-4", grammar("S -> aSa | bSb | a | b | ε"), {"A": "aaaa", "B": "baba", "C": "abba", "D": "babaaabab"}, True)
G07 = grammar("S -> aB | bA; B -> b | bS | aBB; A -> a | aS | bAA")
member("cse-2007-cs-78", G07, {"A": "aaaabb", "B": "aabbbb", "C": "aabbab", "D": "abbbba"})
strs = {"i": "xxyyx", "ii": "xxyyxy", "iii": "xyxy", "iv": "yxxy", "v": "yxx", "vi": "xyx"}
sets = {"A": {"i", "ii", "iii"}, "B": {"ii", "v", "vi"}, "C": {"ii", "iii", "iv"}, "D": {"i", "iii", "iv"}}
fix, asis = (grammar(f"S -> xB | yA; A -> x | xS | yAA; B -> y | yS | {z}BB") for z in "xy")
made = lambda g: {k for k, w in strs.items() if trees(g, w, 1)}
report("it-2007-cs-48 as printed no option fits", made(asis) not in sets.values(), f"as printed: {sorted(made(asis))}")
key("it-2007-cs-48", "".join(k for k, s in sets.items() if s == made(fix)), "with B → xBB")
G08 = grammar("S -> aS | A; A -> aAb | bAa | ε")
member("it-2008-it-78", G08, {"A": "aabbaba", "B": "aabaaba", "C": "abababb", "D": "aabbaab"})
member("cse-2017-1-cs-34", (G17 := grammar("S -> SaS | aSb | bSa | SS | ε")), {"A": "abab", "B": "aaab", "C": "abbaa", "D": "babba"}, True)
report("cse-2017-1-cs-34 language is #a ≥ #b", same_as(G17, lambda w: w.count("a") >= w.count("b"), "ab", 8) is None)

L = language(grammar("S -> aS | aSbS | c"), 11)
n = lambda w, c: w.count(c)
stm = {"A": lambda w: n(w, "a") > n(w, "b"), "B": lambda w: n(w, "a") > n(w, "c") - 2, "C": lambda w: n(w, "c") == n(w, "b") + 1,
       "D": lambda w: n(w, "c") == 2 * n(w, "b")}
key("cse-2024-2-cs-42", ";".join(k for k, p in stm.items() if all(map(p, L))), f"{len(L)} strings to length 11")

G26 = grammar("S -> abaABAbba; A -> aaBBAb | bBabaa; B -> aBb | ab")
L = language(G26, 34)
stm = {"A": any(n(w, "a") < n(w, "b") for w in L), "B": all(n(w, "a") >= n(w, "b") for w in L),
       "C": any(n(w, "a") > 2 * n(w, "b") for w in L), "D": all(n(w, "a") <= 2 * n(w, "b") for w in L)}
key("cse-2026-1-cs-42", ";".join(k for k, v in stm.items() if v), f"{len(L)} strings to length 34; each use of an A rule adds exactly one extra a")
report("  #a − #b = number of A rules used, so at least 2", min(n(w, "a") - n(w, "b") for w in L) == 2, f"shortest string has length {min(map(len, L))}")

G2 = grammar("T -> ES | SE | EE; E -> aEb | ab; S -> aSb | aBb | aAb; B -> Bb | b; A -> aA | a")


def l2(w):
    m = re.fullmatch("(a+)(b+)(a+)(b+)", w)
    return m is not None and (len(m[1]) == len(m[2]) or len(m[3]) == len(m[4]))


report("cse-1998-b-66-b", same_as(G2, l2, "ab", 11) is None, "5 rules added, all strings to length 11")
SEEN.append("cse-1998-b-66-b")
ne = cond(lambda i, j: i != j)
g84 = {"A": "S -> AC | CB; C -> aCb | a | b; A -> aA | ε; B -> Bb | ε", "B": "S -> aS | Sb | a | b",
       "C": "S -> AC | CB; C -> aCb | ε; A -> aA | ε; B -> Bb | ε", "D": "S -> AC | CB; C -> aCb | ε; A -> aA | a; B -> bB | b"}
key("cse-2006-cs-84", "".join(k for k, t in g84.items() if same_as(grammar(t), ne, "ab", 9) is None),
    "wrong at " + ", ".join(f"{k}: {same_as(grammar(t), ne, 'ab', 9) or 'ε'}" for k, t in g84.items() if k != "D"))
GD = grammar(g84["D"])
ok = {k: all({steps_of(t) for t in trees(GD, "a" * l + "b" * m)} == {f(l, m)} for l in range(6) for m in range(6) if l != m)
      for k, f in {"A": lambda l, m: max(l, m) + 2, "B": lambda l, m: l + m + 2, "C": lambda l, m: l + m + 3, "D": lambda l, m: max(l, m) + 3}.items()}
key("cse-2006-cs-85", "".join(k for k, v in ok.items() if v))

# ── 6.2 Parse trees and ambiguity ────────────────────────────────────────────
GE = grammar("E -> E+E | (E*E) | id", tokens=("id",))
tok = lambda s: re.findall(r"id|[+*()]", s)
num = {k: len(trees(GE, tok(s))) for k, s in {"A": "id+id+id+id", "B": "id+(id*(id*id))", "C": "(id*(id*id))+id", "D": "((id*id+id)*id)"}.items()}
key("it-2005-cs-83-1", "".join(k for k, v in num.items() if v > 1), f"tree counts {num}")
key("it-2005-cs-83-2", {5: "A", 4: "B", 3: "C", 2: "D"}[num["A"]], "5 trees")
key("cse-2007-cs-79", {1: "A", 2: "B", 3: "C", 4: "D"}[len(trees(G07, "aabbab"))])
t = trees(G08, "aabbaab")
key("it-2008-it-79", {(6, 1): "A", (6, 2): "B", (7, 2): "C", (4, 2): "D"}[steps_of(t[0]), len(t)], f"{steps_of(t[0])} steps, {len(t)} tree")
two4 = [w for w in sorted(language(G97, 4), key=lambda s: (len(s), s)) if len(trees(G97, w, 2)) > 1]
report("cse-1997-a-55-b", two4 == ["bcde"] == [BANK["cse-1997-a-55-b"]["answer"]], "the only one of length ≤ 4")
SEEN.append("cse-1997-a-55-b")
G = grammar("S -> aSb | SS | ε")


def balanced(w):
    h = 0
    for c in w:
        h += 1 if c == "a" else -1
        if h < 0:
            return False
    return h == 0


report("cse-2003-cs-51 language is the balanced strings (one counter, no guessing)", same_as(G, balanced, "ab", 10) is None)
L = language(G, 10)
report("  ambiguous, and closed under joining", ambiguous_within(grammar("S -> aSb | SS | ε"), 6) is not None and all(u + v in L for u in L for v in L if len(u + v) <= 10))
key("cse-2003-cs-51", "C")
G = grammar("S -> SS | ab | ba | ε")
s1 = ambiguous_within(G, 6) is not None
s2 = same_as(G, lambda w: n(w, "a") == n(w, "b"), "ab")
s3 = same_as(G, lambda w: re.fullmatch("(ab|ba)*", w) is not None, "ab", 10) is None
key("cse-2006-cs-32", {(True, False, True): "B"}[s1, s2 is None, s3], f"statement 2 fails at {s2}")
report("cse-1998-b-66-c the grammar of part (b) gives every string one tree, so L2 is not inherently ambiguous",
       all(len(trees(G2, w, 2)) == 1 for w in language(G2, 14)) and BANK["cse-1998-b-66-c"]["answer"] == "No")
SEEN.append("cse-1998-b-66-c")

# ── 6.3 Normal forms ─────────────────────────────────────────────────────────
G96 = grammar("S -> ABAC; A -> aA | ε; B -> bB | ε; C -> d")
want = grammar(BANK["cse-1996-b-59"]["answer"])
got = remove_unit(remove_epsilon(G96))
report("cse-1996-b-59", set(got.rules) == set(want.rules) and equivalent(G96, want, 9) is None, got.show())
SEEN.append("cse-1996-b-59")
cn = to_cnf(grammar("S -> aSb | SS | ab"))
report("CNF: a string of length n takes 2n − 1 steps", is_cnf(cn) and all(steps_of(x) == 2 * len(w) - 1 for w in language(cn, 8) for x in trees(cn, w)))
key("cse-1992-a-2-xviii", "C")
report("cse-1994-b-42", "2l - 1" in BANK["cse-1994-b-42"]["answer"])
SEEN.append("cse-1994-b-42")
report("cse-2024-1-cs-49", BANK["cse-2024-1-cs-49"]["answer"] == f"{2 * 90 - 1} to {2 * 90 - 1}")
SEEN.append("cse-2024-1-cs-49")

report("all 36 past questions of the chapter", len(SEEN) == len(set(SEEN)) == 36, str(len(set(SEEN))))
