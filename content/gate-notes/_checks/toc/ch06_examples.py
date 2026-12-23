"""Chapter 6: the examples that open on demand. Each answer is worked out again from the words of its question."""
import glob
import json
import os
import re
import sys
from math import comb

sys.path.insert(0, os.path.dirname(__file__))
from _lib06 import (Grammar, ambiguous_within, cyk, equivalent, grammar, height, is_infinite, keep, generating, language, leaves, leftmost, reachable, remove_epsilon,
                    remove_unit, remove_useless, same_as, shortest, steps_of, to_cnf, trees, value, words)
from _tricks import proves
from toclib import ROOT, smallest

G, AB, ABC = grammar, "ab", "abc"
FILES = {os.path.basename(f)[7:-5]: json.load(open(f, encoding="utf-8")) for f in glob.glob(os.path.join(ROOT, "content/gate-notes/toc/machines/toc-06-ex-*.json"))}
seen = set()


def example(name):
    """@proves for one example: runs the check at once on the grammar the figure draws (the first one, when it offers several)."""
    def run(check):
        spec = FILES[name]
        rules = spec.get("rules") or (spec.get("grammars") or [{}])[0].get("rules")
        g = G("; ".join(rules)) if rules else None
        seen.add(name)

        def now():
            check(g)
        now.__doc__ = f"The answer of {name} follows from its question."
        return proves(name)(now)
    return run


L = lambda g, n=8: language(g, n)
T = lambda g, w: len(trees(g, w))
diff = lambda w: w.count("a") - w.count("b")
same = lambda g, rule, letters=AB, n=8: same_as(g, rule, letters, n) is None
one_tree = lambda g, n=8: all(len(trees(g, w, 2)) == 1 for w in language(g, n))
expr = lambda text: eval(text, {"__builtins__": {}})  # digits and + - * only, written in this file


def shape(letters, rule):
    def test(w):
        m = re.fullmatch("".join(f"({c}*)" for c in letters), w)
        return m is not None and bool(rule(*map(len, m.groups())))
    return test


def forms(g, longest):
    """Every line of every derivation, up to a length."""
    todo, out = [(g.start,)], {g.start}
    while todo:
        f = todo.pop()
        for i, s in enumerate(f):
            for r in g.alts(s) if g.is_var(s) else ():
                new = f[:i] + tuple(r) + f[i + 1:]
                if len(new) <= longest and "".join(new) not in out:
                    out.add("".join(new))
                    todo.append(new)
    return out


def orders(g, w):
    """The number of derivations in any order (for grammars without ε-rules)."""
    def ways(f):
        if len(f) > len(w):
            return 0
        if not any(map(g.is_var, f)):
            return int("".join(f) == w)
        return sum(ways(f[:i] + tuple(r) + f[i + 1:]) for i, s in enumerate(f) if g.is_var(s) for r in g.alts(s))
    return ways((g.start,))


def rules(g):
    return {(l, "".join(r)) for l, r in g.rules}


# ── What a grammar generates ────────────────────────────────────────────────

@example("ex-forms")
def _(g):
    f = forms(g, 6)
    assert [x in f for x in ("aaSbb", "aacbb", "aSbb", "c")] == [True, True, False, True]
    assert [x in L(g) for x in ("aaSbb", "aacbb", "c")] == [False, True, True]


@example("ex-rightmost")
def _(g):
    t, = trees(g, "aabbaa")
    line = lambda right: ["".join(x) for x, _, _ in leftmost(g, t, right=right)]
    assert line(True) == ["S", "aAS", "aAa", "aSbAa", "aSbbaa", "aabbaa"] and len(line(False)) == 6


@example("ex-neither")
def _(g):
    t, = trees(g, "aabb")
    given = ["S", "AB", "AbB", "aAbB", "aabB", "aabb"]
    ways = [["".join(x) for x, _, _ in leftmost(g, t, right=r)] for r in (False, True)]
    assert given not in ways and ways[0][2] == "aAB" and ways[1][2] == "AbB" and ways[1][3] == "Abb"


@example("ex-step-two")
def _(g):
    assert same(g, lambda w: len(w) % 2 == 1, "a", 13)


@example("ex-two-centres")
def _(g):
    assert same(g, shape(AB, lambda i, j: abs(i - j) == 2))


@example("ex-mirror-swap")
def _(g):
    swap = str.maketrans("01", "10")
    assert same(g, lambda w: len(w) % 2 == 0 and w[len(w) // 2:] == w[:len(w) // 2][::-1].translate(swap), "01")
    assert "0110" not in L(g, 4) and "0110".count("0") == 2


@example("ex-states")
def _(g):
    assert same(g, lambda w: "a" in w)


@example("ex-double")
def _(g):
    assert same(g, shape(AB, lambda i, j: j == 2 * i), n=10)


@example("ex-at-least")
def _(g):
    assert same(g, shape(AB, lambda i, j: i >= 2 * j), n=10)


@example("ex-half")
def _(g):
    assert same(g, shape(ABC, lambda i, j, k: 2 * k == 2 * i + j), ABC, 8)
    assert all(w.count("b") % 2 == 0 for w in L(g))


@example("ex-start-value")
def _(g):
    assert same(g, shape(AB, lambda i, j: j == i + 1 and i >= 1), n=9) and "b" not in L(g)


@example("ex-same-letter")
def _(g):
    assert same(g, lambda w: len(w) % 2 == 0, "a", 12) and equivalent(g, G("S → aaS | ε"), 12) is None


@example("ex-loose-ends")
def _(g):
    assert same(g, shape(AB, lambda i, j: True)) and same(G("S → aS | Sb | ε"), shape(AB, lambda i, j: True))


@example("ex-all-pairs")
def _(g):
    assert same(g, lambda w: len(w) % 2 == 0, "01") and len(smallest("01", lambda w: len(w) % 2 == 0).delta) == 2
    assert same(G("S → 0S0 | 1S1 | ε"), lambda w: len(w) % 2 == 0 and w == w[::-1], "01")


@example("ex-marked-middle")
def _(g):
    test = lambda w: w.count("c") == 1 and w.index("c") == len(w) // 2 and len(w) % 2 == 1
    assert same(g, test, "01c", 7)
    # 0ⁿc needs exactly n more symbols, so the prefixes 0ⁿc are all told apart: no finite machine.
    for n in range(6):
        for m_ in range(6):
            assert test("0" * n + "c" + "0" * m_) == (n == m_)


@example("ex-prefix")
def _(g):
    assert same(g, lambda w: diff(w) == 0 and all(diff(w[:k]) >= 0 for k in range(len(w))))
    assert "aababb" in L(g) and "abba" not in L(g) and diff("abba") == 0 and diff("abb") < 0


@example("ex-track")
def _(g):
    assert "babab" in L(g) and "abab" not in L(g) and same(g, lambda w: w.count("b") % 2 == 1)


@example("ex-pieces")
def _(g):
    assert same(g, lambda w: re.fullmatch("(ab)*c(ba)*", w) is not None, ABC, 7)
    assert "abcbaba" in L(g, 8) and "ababcab" not in L(g, 8)


@example("ex-strict")
def _(g):
    assert all(diff(w) > 0 for w in L(g, 9)) and min(map(diff, L(g, 9))) == 1


@example("ex-between")
def _(g):
    M = L(g, 12)
    assert all(w.count("a") <= w.count("b") <= 2 * w.count("a") for w in M) and {"ab", "abb"} <= M


@example("ex-parity")
def _(g):
    assert same(g, lambda w: w.count("a") % 2 == 0)


@example("ex-weights")
def _(g):
    for v, d in (("S", 0), ("A", 1), ("B", -1)):
        assert {diff(w) for w in L(Grammar(v, g.rules))} == {d}
    assert "aabb" not in L(g) and {"abba", "baab"} <= L(g)


@example("ex-free-third")
def _(g):
    assert same(g, shape(ABC, lambda i, j, k: i == j), ABC, 7)


@example("ex-double-pay")
def _(g):
    assert same(g, shape(ABC, lambda i, j, k: k == 2 * i + j), ABC, 8) and "abccc" in L(g)


@example("ex-jump-over")
def _(g):
    assert same(g, shape(ABC, lambda i, j, k: k >= i), ABC, 7)


@example("ex-four")
def _(g):
    assert same(g, shape("abcd", lambda i, j, k, l: i + j == k + l), "abcd", 6)


@example("ex-same-ends")
def _(g):
    test = lambda w: w != "" and w[0] == w[-1]
    assert same(g, test) and len(smallest(AB, test).delta) == 5


@example("ex-middle-a")
def _(g):
    assert same(g, lambda w: len(w) % 2 == 1 and w[len(w) // 2] == "a")


@example("ex-equal")
def _(g):
    assert same(g, lambda w: diff(w) == 0) and "abba" not in L(G("S → aSb | bSa | ε"))


@example("ex-not-palindrome")
def _(g):
    assert same(g, lambda w: w != w[::-1])


# ── Counting steps ──────────────────────────────────────────────────────────

def all_steps(g, n, formula):
    assert all({steps_of(t) for t in trees(g, w)} == {formula(w)} for w in L(g, n))


@example("ex-linear")
def _(g):
    all_steps(g, 6, lambda w: len(w) + 1)


@example("ex-joins")
def _(g):
    def joins(w):
        """Parts side by side, at every depth, less one for each place."""
        depth, parts, inner, start = 0, 0, 0, 0
        for k, c in enumerate(w):
            depth += 1 if c == "a" else -1
            if depth == 0:
                parts += 1
                inner += joins(w[start + 1:k]) if k > start + 1 else 0
                start = k + 1
        return parts - 1 + inner
    all_steps(g, 8, lambda w: w.count("a") + joins(w))
    assert joins("abaabb") == 1 and {steps_of(t) for t in trees(g, "abaabb")} == {4}


@example("ex-two-s")
def _(g):
    all_steps(g, 8, lambda w: 2 * w.count("a") + 1)


@example("ex-expression")
def _(g):
    assert [steps_of(t) for t in trees(g, "i+i*i")] == [8]


# ── Parse trees ─────────────────────────────────────────────────────────────

@example("ex-two-ways")
def _(g):
    assert (orders(g, "ab"), T(g, "ab")) == (2, 1)


@example("ex-interleave")
def _(g):
    assert orders(g, "aabb") == comb(4, 2) == 6 and T(g, "aabb") == 1


@example("ex-definition")
def _(g):
    ts = trees(g, "aaa")
    assert len({str(leftmost(g, t)) for t in ts}) == len(ts) == 2
    h = G("S → AB; A → a; B → b")
    t, = trees(h, "ab")
    assert leftmost(h, t) != leftmost(h, t, right=True)


@example("ex-left-right")
def _(g):
    assert all(T(g, "a" * n) == 2 ** (n - 1) for n in range(1, 8))


@example("ex-two-rules")
def _(g):
    assert T(g, "aab") == 2 and ambiguous_within(g, 6) == "aab"


@example("ex-one-loose")
def _(g):
    assert T(g, "i+i*i+i+i") == 5 and T(g, "i*i") == 1


@example("ex-nested-choice")
def _(g):
    assert T(g, "(()()())()()") == 4


@example("ex-empty-meets")
def _(g):
    assert T(g, "") == 2 and all(T(g, w) == 1 for w in L(g, 6) if w)


@example("ex-one-or-two")
def _(g):
    assert ambiguous_within(g, 6) == "aab" and [T(g, "a" * n + "b") for n in range(1, 6)] == [1, 2, 3, 5, 8]


@example("ex-pair-meets")
def _(g):
    assert ambiguous_within(g, 8) == "aabb" and T(g, "ab") == T(g, "abb") == 1


@example("ex-forced")
def _(g):
    assert one_tree(g, 12)


@example("ex-repair-order")
def _(g):
    fixed = G("S → aS | T; T → aTb | ε")
    assert T(g, "aab") == 2 and one_tree(fixed) and equivalent(g, fixed) is None and same(g, shape(AB, lambda i, j: i >= j))


@example("ex-nfa")
def _(g):
    assert T(g, "aa") == 2 and same(g, lambda w: "a" in w)
    dfa = G("S → aA | bS; A → aA | bA | ε")
    assert one_tree(dfa) and equivalent(g, dfa) is None


# ── Operators ───────────────────────────────────────────────────────────────

second = lambda name: G("; ".join(FILES[name]["grammars"][1]["rules"]))


@example("ex-right")
def _(g):
    assert value(g, "9-5-2") == expr("9-(5-2)") == 6 and value(second("ex-right"), "9-5-2") == expr("9-5-2") == 2


@example("ex-swapped")
def _(g):
    assert value(g, "2*3+4*2") == expr("2*(3+4)*2") == 28 and value(second("ex-swapped"), "2*3+4*2") == expr("2*3+4*2") == 14


@example("ex-same-level")
def _(g):
    assert value(g, "9-4+2*3") == expr("9-4+2*3") == 11 and value(second("ex-same-level"), "9-4+2*3") == expr("9-(4+2*3)") == -1


@example("ex-mixed-sides")
def _(g):
    assert value(g, "9-2*1+2-1") == expr("9-((2*(1+2))-1)") == 4


@example("ex-not-inherent")
def _(g):
    fixed = G("S → aSb | ε")
    assert T(g, "ab") == 2 and one_tree(fixed) and equivalent(g, fixed) is None


@example("ex-same-pair")
def _(g):
    assert same(g, shape(ABC, lambda i, j, k: i == j or i == 2 * j), ABC, 8) and one_tree(g, 9)


@example("ex-three-cases")
def _(_g):
    # (1) and (3) have a grammar with one tree a string; in the usual grammar of (2) every aⁿbⁿcⁿ has two.
    assert one_tree(G("S → XC; X → aXb | ε; C → cC | ε"), 7)
    three = G("S → aBS | bAS | ε; B → b | aBB; A → a | bAA")
    assert same(three, lambda w: diff(w) == 0) and one_tree(three)
    two = G("S → XC | AY; X → aXb | ε; C → cC | ε; A → aA | ε; Y → bYc | ε")
    assert all(T(two, "a" * n + "b" * n + "c" * n) == 2 for n in range(4))


# ── Clean-up and normal forms ───────────────────────────────────────────────

@example("ex-dead-end")
def _(g):
    assert rules(remove_useless(g)) == {("S", "b")}


@example("ex-order")
def _(g):
    assert rules(remove_useless(g)) == {("S", "a")}
    first = keep(g, reachable(g))
    assert ("A", "b") in rules(keep(first, generating(first)[-1]))


@example("ex-count-useful")
def _(g):
    assert {l for l, _ in remove_useless(g).rules} == set("SAC") and "B" not in generating(g)[-1] and "D" in generating(g)[-1]


@example("ex-start-empty")
def _(g):
    h = remove_epsilon(g)
    assert rules(h) == {("S", "aSb"), ("S", "ab")} and L(g) - L(h) == {""}


@example("ex-all-vanish")
def _(g):
    assert {r for l, r in rules(remove_epsilon(g)) if l == "S"} == {"ABC", "AB", "AC", "BC", "A", "B", "C"}


@example("ex-unit-chain")
def _(g):
    h = remove_unit(g)
    assert {r for l, r in rules(h) if l == "S"} == {"ab", "a", "bb"} and all({r for l, r in rules(h) if l == v} == {"a", "bb"} for v in AB.upper())
    assert reachable(h) == ["S"]


@example("ex-new-units")
def _(g):
    h = remove_epsilon(g)
    assert ("S", "B") in rules(h) and rules(remove_unit(h)) == {("S", "AB"), ("S", "bB"), ("S", "b"), ("A", "aA"), ("A", "a"), ("B", "bB"), ("B", "b")}


CNF = G("S → SS | a")


@example("ex-five")
def _(_g):
    assert all(steps_of(t) == 9 == 5 + 4 for t in trees(CNF, "aaaaa"))


@example("ex-nodes")
def _(_g):
    assert all(steps_of(t) + len(leaves(t)) == 3 * n - 1 for n in range(1, 7) for t in trees(CNF, "a" * n)) and 3 * 4 - 1 == 11


@example("ex-three-at-once")
def _(g):
    assert {steps_of(t) for t in trees(g, "a" * 9, 50)} == {13} and all(len(w) % 2 for w in L(g, 9))


@example("ex-longest")
def _(_g):
    fits = lambda h: [n for n in range(1, 2 ** h) if any(height(t) == h for t in trees(CNF, "a" * n, 10 ** 6))]
    assert all((min(fits(h)), max(fits(h))) == (h, 2 ** (h - 1)) for h in (1, 2, 3)) and 2 ** 3 == 8


@example("ex-nine")
def _(_g):
    assert min(height(t) for t in trees(CNF, "a" * 9, 10 ** 6)) == 5 and min(height(t) for t in trees(CNF, "a" * 8, 10 ** 6)) == 4


@example("ex-repeat")
def _(_g):
    # Three variables with a string of length 4 and no repeat on a path; at length 5 the height is at least 4.
    g = G("S → AA; A → BB; B → b")
    assert L(g) == {"bbbb"} and height(trees(g, "bbbb")[0]) == 3
    assert min(height(t) for t in trees(CNF, "aaaaa")) == 4 and 2 ** (3 - 1) + 1 == 5


@example("ex-ab")
def _(g):
    h = to_cnf(g)
    assert len(h.rules) == 5 and equivalent(g, h) is None


@example("ex-full")
def _(g):
    h = to_cnf(remove_unit(remove_epsilon(g)))
    mine = G("S → XY | XZ; Y → AZ; A → CA | c; X → a; Z → b; C → c")
    assert len(h.rules) == len(mine.rules) == 8 and equivalent(g, mine, 8) is None


@example("ex-gnf")
def _(g):
    assert equivalent(g, G("S → Sa | b")) is None and all(not g.is_var(r[0]) and all(map(g.is_var, r[1:])) for _, r in g.rules)
    all_steps(g, 7, len)


@example("ex-self")
def _(g):
    assert not is_infinite(g) and L(g) == {"aa", "ab"} and is_infinite(second("ex-self"))


@example("ex-count-finite")
def _(g):
    assert not is_infinite(g) and L(g) == {"b", "ab", "abb", "abbb"}


@example("ex-hidden-dead")
def _(g):
    assert not is_infinite(g) and L(g) == {"c"} and is_infinite(second("ex-hidden-dead"))


# ── CYK ─────────────────────────────────────────────────────────────────────

def makes(g, piece):
    return {v for v in {l for l, _ in g.rules} if piece in language(Grammar(v, g.rules), len(piece))}


@example("ex-count-cells")
def _(_g):
    pieces = [(i, j) for i in range(5) for j in range(i + 1, 6)]
    assert len(pieces) == 15 == 5 * 6 // 2 and len(range(1, 5)) == 4


@example("ex-other-pieces")
def _(g):
    w = "aabb"
    pieces = [w[i:j] for i in range(4) for j in range(i + 1, 5)]
    assert len(pieces) == 10 and [p for p in pieces if "S" in makes(g, p)] == ["aabb", "ab"]


@example("ex-not-start")
def _(g):
    assert makes(g, "bba") == {"A"} and makes(g, "ba") == {"A"} and makes(g, "bb") == set() and "bba" not in L(g)


@example("ex-two-in-one")
def _(g):
    assert makes(g, "a") == {"S", "A"} and makes(g, "aa") == {"B"}


@example("ex-try")
def _(g):
    assert [makes(g, p) for p in ("aa", "ab", "bb", "aab", "abb", "aabb")] == [set(), {"S"}, set(), set(), {"B"}, {"S"}]


@example("ex-two-cuts")
def _(g):
    assert makes(g, "aa") == {"S"} and T(g, "aaa") == 2


assert seen == set(FILES), f"no check for {sorted(set(FILES) - seen)}"
print(f"{len(seen)} examples agree")
