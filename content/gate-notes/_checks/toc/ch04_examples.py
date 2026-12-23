"""The further worked examples of Chapter 4: every answer, count and claim is worked out here again.

Run by ch04_tricks.py, whose finish() fails while an example in a lesson has no check. Languages are compared exactly (minimal DFAs)
where both sides are expressions or machines, and on every string up to a length where one side is a sentence.
"""
from _lib04 import accepts, equal, grammar_words, language, left_linear_nfa, min_dfa, parse, right_linear_nfa, separator, subset, thompson, to_nfa, words
from _tricks import proves

B, AB = "01", "ab"
ANY = "(a+b)*"


def has(x, w):
    return accepts(to_nfa(x), w)


def rule(x, says, alphabet=AB, upto=9):
    nfa = to_nfa(x)
    return all(accepts(nfa, w) == bool(says(w)) for w in words(alphabet, upto))


def states(x, alphabet=AB):
    return len(min_dfa(x, alphabet)[0])


def machine(start, accept, rows, alphabet=AB):
    """rows: {state: 'to to'}, one entry for each symbol; '-' for none, 'p,q' for several."""
    edges = [(p, c, q) for p, r in rows.items() for c, t in zip(alphabet, r.split()) for q in t.split(",") if q != "-"]
    return frozenset({start}), frozenset(accept.split()), edges


def up_to(x, n, alphabet=AB):
    return len(language(x, alphabet, n))


def exactly(x, n, alphabet=B):
    return sum(has(x, w) for w in words(alphabet, n, n))


def cost(t):
    """States of the lesson's construction: a joining shares one state."""
    if t[0] == "sym":
        return 2
    return cost(t[1]) + 2 if t[0] == "star" else cost(t[1]) + cost(t[2]) + (2 if t[0] == "alt" else -1)


def grammar(**rules):
    return right_linear_nfa({v: r.replace("ε", "").split("|") for v, r in rules.items()}, "S")


# ── Which language is this? ─────────────────────────────────────────────────
@proves("ex-read-order", "ex-read-pairs", "ex-read-length", "ex-read-follow", "ex-read-short")
def read():
    """Each sentence describes the expression, on every string up to length 9."""
    assert rule("a*b*", lambda w: "ba" not in w) and all(has("a*b*", w) for w in ("", "aa", "b"))
    assert rule("b*(ab*ab*)*", lambda w: w.count("a") % 2 == 0)
    assert rule("((a+b)(a+b))*a", lambda w: len(w) % 2 == 1 and w[-1] == "a")
    assert rule("(0+10)*", lambda w: "11" not in w and w[-1:] != "1", B)
    ends = lambda w: w[:1] == "a" and w[-1:] == "a"
    assert rule("a(a+b)*a+a", ends) and rule("a(a+b)*a", lambda w: ends(w) and len(w) >= 2)


# ── Write one for a condition ───────────────────────────────────────────────
@proves("ex-write-ends", "ex-write-second-last", "ex-write-at-most", "ex-write-one-ab", "ex-write-both")
def write():
    """Each expression is the condition, and the strings named as tests behave as said."""
    assert rule("a(a+b)*b", lambda w: w[:1] == "a" and w[-1:] == "b")
    for n in range(1, 5):
        assert rule("(0+1)*0" + "(0+1)" * (n - 1), lambda w: len(w) >= n and w[-n] == "0", B)
    assert rule("0*(ε+1)0*(ε+1)0*", lambda w: w.count("1") <= 2, B)
    x = "b*aa*bb*a*"
    assert rule(x, lambda w: w.count("ab") == 1, upto=11) and has(x, "bab") and has(x, "aba") and not has(x, "abab")
    assert rule("(a+b)*(ab+ba)(a+b)*", lambda w: "a" in w and "b" in w)


# ── Shorten it first ────────────────────────────────────────────────────────
@proves("ex-short-dead", "ex-short-eps", "ex-short-inner", "ex-short-extra", "ex-short-long")
def shorten():
    """Each short form is exactly equal, and so is each step."""
    assert equal("∅a+b∅*", "b", AB) and equal("∅a", "∅", AB) and equal("b∅*", "b", AB)
    assert equal("∅*+aa*", "a*", AB) and equal("∅*", "ε", AB)
    assert equal("((a*)*+b)*", ANY, AB) and equal("(a+ab+b+bba)*", ANY, AB)
    assert equal("(a*b*)*(ε+∅b)+aa", ANY, AB) and equal("(a*b*)*", ANY, AB)


# ── Equal, contained or different? ──────────────────────────────────────────
@proves("ex-same-union", "ex-same-shift", "ex-same-neither", "ex-same-first", "ex-same-ends")
def same():
    """Equal or not, contained or not, with the witnesses named."""
    assert subset("a*+b*", ANY, AB) and separator("a*+b*", ANY, AB) == ("ab", False)
    assert equal("(ab)*a", "a(ba)*", AB) and has("a(ba)*", "ababa")
    assert has("a*b*", "ab") and not has("b*a*", "ab") and has("b*a*", "ba") and not has("a*b*", "ba")
    assert language("a*b*", AB, 7) & language("b*a*", AB, 7) == {c * n for c in AB for n in range(8)}
    assert equal("(a+b)*a(a+b)*", "b*a(a+b)*", AB) and rule("b*a(a+b)*", lambda w: "a" in w)
    assert equal("(a*b)*", "ε+(a+b)*b", AB) and equal("(a*b)*a*", ANY, AB)


# ── What does it miss? ──────────────────────────────────────────────────────
@proves("ex-miss-one", "ex-miss-fits", "ex-miss-union", "ex-miss-word")
def miss():
    """The first gaps, and the two strings that are cut into blocks."""
    gaps = lambda x, n: [w for w in words(AB, n) if not has(x, w)]
    assert gaps("a*+b*", 2) == ["ab", "ba"]
    assert has("(10+11)*1", "10111") and not has("(10+11)*1", "101101")
    assert gaps("a*b*+b*a*", 3) == ["aba", "bab"]
    x = "(b+ab+aab)*(ε+a+aa)"
    assert gaps(x, 3) == ["aaa"] and rule(x, lambda w: "aaa" not in w)


# ── Count matching strings ──────────────────────────────────────────────────
@proves("ex-count-fixed-end", "ex-count-place", "ex-count-outside", "ex-count-overlap", "ex-count-neither")
def count():
    """Every count and every row."""
    assert [exactly("(a+b)*a", n, AB) for n in range(4)] == [0, 1, 2, 4] and up_to("(a+b)*a", 3) == 7
    assert [exactly("a*ba*", n, AB) for n in range(5)] == [0, 1, 2, 3, 4] and up_to("a*ba*", 4) == 10
    assert up_to("a*b*", 4) == 15 and up_to(ANY, 4) == 31 and 31 - 15 == 16
    p, q = language("a*b*", AB, 3), language("b*a*", AB, 3)
    assert (len(p), len(q), len(p & q), len(p | q)) == (10, 10, 7, 13)
    left = set(words(AB, 3)) - language("(a+b)*a", AB, 3) - language("a(a+b)*", AB, 3)
    assert left == {"", "b", "bb", "bab", "bbb"}


# ── Count strings of one length ─────────────────────────────────────────────
@proves("ex-blocks-equal", "ex-blocks-one-three", "ex-blocks-late", "ex-blocks-twice")
def blocks():
    """Every count by length, and the case where the sum is wrong."""
    assert [exactly("(ab+ba)*", n, AB) for n in (5, 6, 7)] == [0, 8, 0]
    assert [exactly("(0+100)*", n) for n in range(7)] == [1, 1, 1, 2, 3, 4, 6]
    assert [exactly("(1+0001)*", n) for n in range(8)] == [1, 1, 1, 1, 2, 3, 4, 5]
    assert equal("(0+00)*", "0*", B) and all(exactly("(0+00)*", n) == 1 for n in range(6))


# ── Thompson's construction ─────────────────────────────────────────────────
@proves("ex-thompson-union", "ex-thompson-star", "ex-thompson-join", "ex-thompson-nested")
def construction():
    """States and ε-arrows of the construction."""
    empty = lambda x: sum(c == "" for _, c, _ in thompson(parse(x))[3])
    assert cost(parse("a+b")) == 6 and empty("a+b") == 4 and cost(parse("a*")) == 4 and empty("a*") == 4
    assert cost(parse("a(b+a)")) == 7 and {len(w) for w in language("a(b+a)", AB, 5)} == {2}
    assert cost(parse("(a*+b)*")) == 10 and cost(parse("(a+b)*")) == 8 and equal("(a*+b)*", ANY, AB)


# ── Which machine fits? ─────────────────────────────────────────────────────
@proves("ex-which-pairs", "ex-which-runs", "ex-which-last")
def which():
    """The tests leave one machine, and that machine is exactly right."""
    pairs = {"P": machine("1", "2", {"1": "2 -", "2": "- 1"}), "Q": machine("1", "1", {"1": "2 -", "2": "- 1"}),
             "R": machine("1", "1 2", {"1": "2 -", "2": "- 1"}), "S": machine("1", "1", {"1": "1 2", "2": "- 1"})}
    runs = {"P": machine("1", "1 2", {"1": "1 2", "2": "- 2"}), "Q": machine("1", "2", {"1": "2 -", "2": "2 2"}),
            "R": machine("1", "2 3", {"1": "2 -", "2": "2 3", "3": "- 3"}), "S": machine("1", "3", {"1": "2 -", "2": "2 3", "3": "- 3"})}
    last = {"P": machine("1", "2", {"1": "2 1", "2": "2 2"}), "Q": machine("1", "2", {"1": "2 -", "2": "2 2"}),
            "R": machine("1", "1", {"1": "1 2", "2": "1 2"}), "S": machine("1", "2", {"1": "2 1", "2": "2 1"})}
    for x, options, tests, key in (("(ab)*", pairs, ("", "a", "ab"), "Q"), ("aa*b*", runs, ("", "a", "b", "ab", "aba"), "R"), ("(a+b)*a", last, ("", "ba", "ab"), "S")):
        assert [l for l, m in options.items() if all(accepts(m, w) == has(x, w) for w in tests)] == [key]
        assert [l for l, m in options.items() if equal(m, x, AB)] == [key]


# ── Straight to the smallest DFA ────────────────────────────────────────────
@proves("ex-direct-word", "ex-direct-ends", "ex-direct-pairs", "ex-direct-second", "ex-direct-both-ends")
def direct():
    """The sizes of the smallest DFAs, and the two general counts."""
    assert [states(w) for w in ("ab", "aab", "abab")] == [4, 5, 6]
    assert states("(a+b)*b") == 2 and states("(ab)*") == 3 and states("a+a(a+b)*a") == 4
    assert [states("(a+b)*a" + "(a+b)" * (n - 1)) for n in range(1, 6)] == [2, 4, 8, 16, 32]


# ── Remove the states ───────────────────────────────────────────────────────
@proves("ex-remove-once", "ex-remove-back", "ex-remove-even", "ex-remove-ring", "ex-remove-two-ways")
def remove():
    """The expression of each machine."""
    assert equal(machine("A", "B", {"A": "B A", "B": "B B"}), "b*a(a+b)*", AB)
    m = machine("A", "B", {"A": "B A", "B": "B A"})
    assert equal(m, "(b+aa*b)*aa*", AB) and equal(m, "(a+b)*a", AB)
    assert equal(machine("A", "A", {"A": "B B", "B": "A A"}), "((a+b)(a+b))*", AB)
    m = machine("A", "A", {"A": "B A", "B": "C B", "C": "A C"})
    assert equal(m, "(b+ab*ab*a)*", AB) and rule(m, lambda w: w.count("a") % 3 == 0)
    assert equal(machine("A", "C", {"A": "B C", "B": "C B"}), "b+ab*a", AB)


# ── Expressions for “does not contain” ──────────────────────────────────────
@proves("ex-avoid-double", "ex-avoid-start", "ex-avoid-end", "ex-avoid-aba")
def avoid():
    """Each expression avoids what it should and loses nothing else."""
    assert rule("(a+ba)*(ε+b)", lambda w: "bb" not in w)
    assert rule("ε+a+(b+aa)(a+b)*", lambda w: not w.startswith("ab"))
    assert rule("ε+b+(a+b)*(a+bb)", lambda w: not w.endswith("ab"))
    x = "(b+aa*bb)*(ε+aa*(ε+b))"
    assert rule(x, lambda w: "aba" not in w, upto=11) and has(x, "abba") and not has(x, "aba")


# ── Solve the equations ─────────────────────────────────────────────────────
@proves("ex-eq-one", "ex-eq-longer", "ex-eq-two-loops")
def equations():
    """Each solution put back into its lines."""
    assert equal("a(a*b)+b", "a*b", AB)
    x, y = "(ab)*b", "b(ab)*b"
    assert equal(f"a{y}+b", x, AB) and sorted(language(x, AB, 5), key=len) == ["b", "abb", "ababb"]
    x = "(a+bb*a)*bb*"
    y = f"b*(a{x}+ε)"
    assert equal(f"a{x}+b{y}", x, AB) and equal(f"a{x}+b{y}+ε", y, AB) and equal(x, "(a+b)*b", AB)


# ── Divisible by a number ───────────────────────────────────────────────────
@proves("ex-div-even", "ex-div-length", "ex-div-remainder-two", "ex-div-ternary")
def divisible():
    """Remainders, on every number up to a length."""
    value = lambda w, base=2: int(w or "0", base)
    assert rule("ε+(0+1)*0", lambda w: value(w) % 2 == 0, B) and equal("ε+(0+1)*0", "(0+11*0)*", B)
    assert rule("((a+b)(a+b)(a+b))*", lambda w: len(w) % 3 == 0)
    x = "(0+1(01*0)*1)*1(01*0)*01*"
    assert rule(x, lambda w: value(w) % 3 == 2, B, 11) and all(has(x, w) for w in ("10", "101", "1000"))
    assert rule("(0+2+1(0+2)*1)*", lambda w: value(w, 3) % 2 == 0, "012", 7) and value("11", 3) == 4 and value("12", 3) == 5


# ── Grammar to machine, and back ────────────────────────────────────────────
@proves("ex-convert-expression", "ex-convert-chain", "ex-convert-left", "ex-convert-unit")
def convert():
    """Each grammar, its machine and its expression."""
    assert equal(grammar(S="aA", A="aA|bA|ε"), "a(a+b)*", AB)
    m = grammar(S="abS|b")
    assert equal(m, "(ab)*b", AB) and len({q for p, _, r in m[2] for q in (p, r)}) == 3 and states("(ab)*b") == 4
    assert equal(left_linear_nfa({"S": ["Sa", "b"]}, "S"), "ba*", AB) and equal(grammar(S="aS|b"), "a*b", AB)
    assert equal(grammar(S="bA", A="aA|ε"), "ba*", AB)
    assert equal(grammar(S="aS|A", A="bA|ε"), "a*b*", AB) and equal(grammar(S="aS|bA|ε", A="bA|ε"), "a*b*", AB)


# ── Which language does it make? ────────────────────────────────────────────
@proves("ex-lang-last", "ex-lang-even", "ex-lang-first-last", "ex-lang-remember")
def makes():
    """What each grammar makes."""
    assert rule(grammar(S="aS|bS|a"), lambda w: w[-1:] == "a")
    assert rule(grammar(S="aA|bS|ε", A="aS|bA"), lambda w: w.count("a") % 2 == 0)
    assert equal(grammar(S="aA", A="aA|bA|b"), "a(a+b)*b", AB)
    assert rule(grammar(S="aA|bS", A="aA|bB", B="aA|bS|ε"), lambda w: w.endswith("ab"))


# ── How many states does its DFA need? ──────────────────────────────────────
@proves("ex-ring-odd", "ex-ring-no-chain", "ex-ring-chain", "ex-ring-zero")
def ring():
    """Lengths, r and k, and the number of states."""
    for rules, k, r in (({"S": "aaS|a"}, 2, 1), ({"S": "aaaS|aa"}, 3, 2), ({"S": "aaS|aaaa"}, 2, 4), ({"S": "aP|ε", "P": "aQ", "Q": "aaS"}, 4, 0)):
        m = grammar(**rules)
        assert rule(m, lambda w: len(w) >= r and (len(w) - r) % k == 0, "a", 25) and states(m, "a") == max(k, r + 1)
    assert [max(2, 2), max(3, 3), max(2, 5), max(4, 1)] == [2, 3, 5, 4]


# ── Is the language regular at all? ─────────────────────────────────────────
@proves("ex-owed-one-side", "ex-owed-double", "ex-owed-middle")
def owed():
    """The languages, on every string up to length 12."""
    made = lambda *rules: grammar_words({"S": [r.replace("ε", "") for r in rules]}, "S", 12)
    assert made("abS", "ε") == language("(ab)*", AB, 12) and made("abbS", "ε") == language("(abb)*", AB, 12)
    assert made("aSb", "ε") == {"a" * n + "b" * n for n in range(7)}
    assert made("aSbb", "ε") == {"a" * n + "b" * 2 * n for n in range(5)}
    assert made("aSa", "aa") == made("aaS", "aa") == language("aa(aa)*", "a", 12)
    assert made("aSa", "b") == {"a" * n + "b" + "a" * n for n in range(6)}
