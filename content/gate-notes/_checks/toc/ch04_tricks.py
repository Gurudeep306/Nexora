"""Every trick of Chapter 4, in the lessons and under the past questions: proved where it works, and where it fails.

Expressions and machines are compared exactly (minimal DFAs). A counterexample named in a trick is checked as named.
"""
import itertools
import re

import ch04_examples  # noqa: F401  the folded examples prove themselves on import
from _lib04 import accepts, equal, grammar_words, language, left_linear_nfa, min_dfa, right_linear_nfa, separator, subset, thompson, parse, to_nfa, words
from _tricks import finish, proves
from ch04_pyqs import AB, B, G1, G2, G39, G41, G88, M04, M07, M08, M14, M15, M21, M22, M23, M24, M24E, M71, M72, M94, R, RX08, nfa

ANY, ANYAB = "(0+1)*", "(a+b)*"


def has(x, w):
    return accepts(to_nfa(x), w)


def is_rule(x, rule, alphabet, upto=9):
    return all(has(x, w) == bool(rule(w)) for w in words(alphabet, upto))


def shortest(x, alphabet):
    n = next(len(w) for w in words(alphabet, 9) if has(x, w))
    return {w for w in words(alphabet, n) if has(x, w)}


def left(options, keep):
    """The letters that survive a test."""
    return [l for l, o in options.items() if keep(o)]


def opts(*xs):
    return dict(zip("ABCDE", xs))


def states(x, alphabet):
    return len(min_dfa(x, alphabet)[0])


def runs(tests):
    """Keep an option only if it gives the wanted answer on each test string."""
    return lambda o: all(has(o, w) == want for w, want in tests.items())


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves("trick-shortest")
def shortest_string_first():
    """The star-free rest drops a sentence; `00` fits two sentences and `000` decides."""
    assert shortest("(0+1)*1(0+1)*0", B) == {"10"} and "10".count("1") < 2
    r = "(0+1)*0(0+1)*0(0+1)*"
    assert shortest(r, B) == {"00"} and has(r, "000") and is_rule(r, lambda w: w.count("0") >= 2, B)


@proves("trick-glue")
def glue_the_demand():
    """Blocks work for a demand on one side; an excused last symbol is lost."""
    assert is_rule("(0+01)*", lambda w: all(i and w[i - 1] == "0" for i, c in enumerate(w) if c == "1"), B)
    assert is_rule("(b+abb)*", lambda w: all(w[i + 1:i + 3] == "bb" for i, c in enumerate(w) if c == "a"), AB)
    assert not has("(b+ab)*", "a") and is_rule("(b+ab)*(ε+a)", lambda w: "aa" not in w, AB)


@proves("trick-how-many")
def exactly_at_least_at_most():
    """The three forms for 1, 2 and 3 a's, and the remainder that needs a star over pairs."""
    for k in range(1, 4):
        assert is_rule("b*" + "ab*" * k, lambda w: w.count("a") == k, AB)
        assert is_rule(ANYAB + f"a{ANYAB}" * k, lambda w: w.count("a") >= k, AB)
        assert is_rule("b*" + "(ε+a)b*" * k, lambda w: w.count("a") <= k, AB)
    assert is_rule("(b+ab*a)*", lambda w: w.count("a") % 2 == 0, AB)


@proves("trick-swallow")
def drop_what_the_others_build():
    """A piece the others build adds nothing under the star; dropping the short piece loses a string."""
    assert equal("(0+1+01+110)*", ANY, B)
    pool = ["0", "1", "01", "10", "11", "010", "110"]
    for n in (1, 2, 3):
        for ps in itertools.combinations(pool, n):
            x = f"({'+'.join(ps)})*"
            for extra in pool:
                assert equal(f"({'+'.join((*ps, extra))})*", x, B) == has(x, extra)
    assert has("(a+ab)*", "a") and not has("(ab)*", "a")


@proves("trick-singles")
def one_big_star():
    """A star that makes both symbols makes everything; without the outer star it does not."""
    inner = ["a*+ba*", "a+ab", "ab+ba", "aa+b", "a*b*", "b+ab*", "(ab)*a", "ε+a+b"]
    for x in inner:
        assert equal(f"({x})*", ANYAB, AB) == (has(f"({x})*", "a") and has(f"({x})*", "b")), x
    assert has("a*b*", "a") and has("a*b*", "b") and not has("a*b*", "ba")


@proves("trick-backwards")
def order_backwards():
    """The reversed order is a witness; a middle star that makes it hides the gap, and `baa` is out."""
    assert has("(0+11)*", "110") and not has("0*(11)*", "110")
    assert has(ANYAB, "ba") and not has("a*b*", "ba")
    x = "a*(ba)*b*"
    assert has(x, "ba") and separator(x, ANYAB, AB)[0] == "baa"


@proves("trick-runs")
def count_the_runs():
    """k alternating single-symbol stars first miss the alternating string of length k; a block star breaks it."""
    for k in range(1, 7):
        x = "".join("ab"[i % 2] + "*" for i in range(k))
        gaps = [w for w in words(AB, k) if not has(x, w)]
        assert gaps[0] == "".join("ba"[i % 2] for i in range(k)) and len([g for g in gaps if len(g) < k]) == 0, k
    assert not has("a*b*a*", "bab")
    x = "a*(ba)*b*"
    for n in range(1, 12):
        for s in (0, 1):
            assert has(x, "".join(AB[(i + s) % 2] for i in range(n)))
    assert next(w for w in words(AB, 5) if not has(x, w)) == "baa"


@proves("trick-per-length")
def count_per_length():
    """1, n + 1 and 2^n strings of length n; two stars over the same symbol give 1."""
    def at(x, n):
        return sum(has(x, w) for w in words(AB, n, n))
    for n in range(1, 8):
        assert (at("a*b", n), at("a*b*", n), at(ANYAB, n), at("a*a*", n)) == (1, n + 1, 2 ** n, 1)
    assert len(language("a*b*", AB, 3)) == 10


@proves("trick-same-length")
def blocks_of_one_size():
    """m^(n/k) strings; blocks of length 1 and 2 need the sum instead."""
    def at(x, n):
        return sum(has(x, w) for w in words(AB, n, n))
    for blocks in (["aa", "ab", "ba"], ["ab", "ba"], ["aab", "bbb"], ["a", "b"]):
        k = len(blocks[0])
        for n in range(8):
            assert at(f"({'+'.join(blocks)})*", n) == (len(blocks) ** (n // k) if n % k == 0 else 0)
    assert at("(aa+ab+ba)*", 6) == 27 and at("(aa+ab+ba)*", 7) == 0 and at("(a+ab)*", 4) == 5


@proves("it-2005-cs-5")
def star_over_a_symbol():
    """01*0 has one string for each length from 2; ε*0 is a single string."""
    assert all(len([w for w in language("01*0", B, 8) if len(w) == n]) == 1 for n in range(2, 9))
    assert equal("ε*0", "0", B)


@proves("it-2008-it-5")
def no_free_part():
    """A and D make a third 1, B misses 101, C is exact; for “at least two” C loses 111."""
    o = opts("(0+1)*11(0+1)*", "0*110*", "0*10*10*", "(0+1)*1(0+1)01(0+1)*")
    assert left(o, lambda x: any(w.count("1") > 2 for w in language(x, B, 6))) == ["A", "D"]
    assert not has(o["B"], "101") and is_rule(o["C"], lambda w: w.count("1") == 2, B) and not has(o["C"], "111")


@proves("cse-2009-cs-15")
def free_parts_vanish():
    """`00` is the shortest string and `010` is made; 1*01*01* has the same shortest string and means exactly two."""
    r, s = "(0+1)*0(0+1)*0(0+1)*", "1*01*01*"
    assert shortest(r, B) == shortest(s, B) == {"00"} and has(r, "010")
    assert is_rule(r, lambda w: w.count("0") >= 2, B) and is_rule(s, lambda w: w.count("0") == 2, B)


@proves("cse-1995-a-9")
def required_first_symbol():
    """Only B and D force a letter first, D misses LL; with _ allowed the first place is a bracket."""
    o = opts("(L+D)(L+D)*", "L(L+D)*", "(LD)*", "L(LD)*")
    assert left(o, lambda x: not has(x, "") and all(w[0] == "L" for w in language(x, "LD", 5))) == ["B", "D"]
    assert not has(o["D"], "LL") and is_rule(o["B"], lambda w: w[:1] == "L", "LD")
    assert is_rule("(L+_)(L+D+_)*", lambda w: w[:1] in ("L", "_") and w != "", "LD_", 6)


@proves("cse-1997-a-44")
def three_strings():
    """100 out, ε and 1 in: only D is left. 0*1* passes too, and loses 101."""
    o = opts("0*(1*0)*", "0*1010*", "0*1*01*", "0*(10+1)*")
    t = {"100": False, "": True, "1": True}
    assert has(o["A"], "100") and not has(o["B"], "") and not has(o["C"], "1") and left(o, runs(t)) == ["D"]
    assert runs(t)("0*1*") and not has("0*1*", "101") and is_rule(o["D"], lambda w: "100" not in w, B)


@proves("cse-1998-a-56-b")
def one_block_per_zero():
    """The block 01^k with a loose front is exact for k = 1, 2, 3; for “at least” behind the 0 it loses 1011."""
    def ones(w, i, step):
        n = 0
        while 0 <= i + step * (n + 1) < len(w) and w[i + step * (n + 1)] == "1":
            n += 1
        return n
    for k in (1, 2, 3):
        e = "1" * k
        x = f"1*+1*{e}0{e}(0{e})*"
        assert is_rule(x, lambda w: all(ones(w, i, 1) == k and ones(w, i, -1) >= k for i, c in enumerate(w) if c == "0"), B, 11)
        # “At least k” behind the 0: the 1s between two 0s serve both sides, so the block is 01^k1*.
        assert is_rule(f"1*+1*{e}0{e}1*(0{e}1*)*", lambda w: all(ones(w, i, 1) >= k and ones(w, i, -1) >= k for i, c in enumerate(w) if c == "0"), B, 11)
    assert not has("1*+1*101(01)*", "1011")


@proves("cse-1998-b-74-a")
def optional_places():
    """L(L+D+ε)^5 is exact; when the last place depends on the one before, the short form makes LL."""
    assert is_rule("L" + "(L+D+ε)" * 5, lambda w: w[:1] == "L" and len(w) <= 6, "LD", 8)
    assert language("L(ε+D(L+ε))", "LD", 4) == {"L", "LD", "LDL"} and has("L(D+ε)(L+ε)", "LL")


@proves("cse-2010-cs-39")
def zeros_at_every_place():
    """0110110 and ε leave only B; with “and ending in 1” A is right and rejects 0110110."""
    o = opts("(0*10*1)*", "0*(10*10*)*", "0*(10*1)*0*", "0*1(10*1)*10*")
    assert left(o, lambda x: not has(x, "0110110")) == ["A", "C"] and not has(o["D"], "")
    assert left(o, runs({"0110110": True, "": True})) == ["B"]
    assert is_rule(o["A"], lambda w: w == "" or w.count("1") % 2 == 0 and w[-1] == "1", B)


@proves("cse-2016-1-cs-18")
def something_everywhere():
    """1001011 drops A and D, C makes 00; for the overlapping words 01 and 10 the pattern of B loses 010."""
    o = opts("(0+1)*0011(0+1)*+(0+1)*1100(0+1)*", "(0+1)*(00(0+1)*11+11(0+1)*00)(0+1)*", "(0+1)*00(0+1)*+(0+1)*11(0+1)*", "00(0+1)*11+11(0+1)*00")
    assert left(o, runs({"1001011": True})) == ["B", "C"] and left(o, runs({"1001011": True, "00": False})) == ["B"]
    assert not has("(0+1)*(01(0+1)*10+10(0+1)*01)(0+1)*", "010")


@proves("cse-2020-cs-7")
def look_at_the_end():
    """Only A and D end in 10*, A makes 1111; D itself misses 01, and the exact answer is as given."""
    o = opts("((0+1)*1(0+1)*1)*10*", "(0*10*10*)*0*1", "10*(0*10*10*)*", "(0*10*10*)*10*")
    assert left(o, lambda x: str(x).endswith("10*")) == ["A", "D"]
    assert has(o["A"], "1111") and not has(o["D"], "01") and all(w.count("1") % 2 for w in language(o["D"], B, 9))
    assert is_rule("0*1(0*10*1)*0*", lambda w: w.count("1") % 2 == 1, B)


@proves("cse-1991-a-3-xiii")
def one_string_each_way():
    """1 and 0 show what is not inside s; with 11*0* the string 1 proves nothing and 101 does."""
    r, s, t = "1(1+0)*", "11*0", "1*0"
    assert has(r, "1") and not has(s, "1") and has(t, "0") and not has(s, "0")
    assert subset(s, r, B) and subset(s, t, B)
    assert has("11*0*", "1") and has(r, "101") and not has("11*0*", "101")


@proves("cse-1992-a-2-xvii")
def two_different_symbols():
    """ab and ba drop C and D; with r = s = a the false identity D holds."""
    assert not has("a*+b*", "ab") and not has("a*+b*", "ba")
    assert has("(a+b)*", "ab") and has("a*b*", "ab") and has("(a*b*)*", "ab") and has("(a*b*)*", "ba")
    assert equal("(a*)*", "a*", AB) and equal("(a*b*)*", ANYAB, AB) and equal("a*a*", "a*+a*", AB)


@proves("cse-1996-a-8")
def only_lengths():
    """Even or odd, even, every, odd; with two symbols equal lengths are not enough."""
    x = ["(00)*(ε+0)", "(00)*", "0*", "0(00)*"]
    n = [{len(w) for w in language(e, "0", 9)} for e in x]
    assert n == [set(range(10)), {0, 2, 4, 6, 8}, set(range(10)), {1, 3, 5, 7, 9}]
    p, q = language("(ab)*", AB, 8), language("(ba)*", AB, 8)
    assert {len(w) for w in p} == {len(w) for w in q} and p != q


@proves("cse-1998-a-9")
def compare_the_blocks():
    """Each side makes the blocks of the other; without the outer star 101 is lost."""
    assert all(has("((01)*1*)*", w) for w in ("01", "1")) and subset("(01)*1*", "(01+1)*", B)
    assert equal("(01+1)*", "((01)*1*)*", B) and has("(01)*1*", "01") and has("(01)*1*", "1") and not has("(01)*1*", "101")


@proves("cse-2000-a-1-4")
def star_on_a_whole_side():
    """(x + y*)* = (x + y)* for many x and y; (ab*)* is not (ab)*."""
    for x, y in itertools.permutations(["a", "b", "ab", "ba", "aab", "a+bb"], 2):
        assert equal(f"({x}+({y})*)*", f"({x}+{y})*", AB)
    assert has("(ab*)*", "a") and not has("(ab)*", "a")


@proves("cse-2003-cs-14")
def the_known_pair():
    """r*(sr*)* = (r*s)*r* = (r+s)* for many r and s; 1*(10*)* misses 0; B misses 1 and C misses ε."""
    for r, s in itertools.permutations(["0", "1", "01", "10", "11"], 2):
        assert equal(f"({r})*(({s})({r})*)*", f"({r}+{s})*", B) and equal(f"(({r})*({s}))*({r})*", f"({r}+{s})*", B)
    assert equal("0*(10*)*", ANY, B) and equal("(1*0)*1*", ANY, B)
    assert not has("0+(0+10)*", "1") and not has("(0+1)*10(0+1)*", "") and not has("1*(10*)*", "0")


@proves("it-2004-it-7")
def only_single_symbols():
    """Only C misses a single symbol; a*b*c* makes all three and not ba."""
    o = opts("(a*+b*+c*)*", "(a*b*c*)*", "((ab)*+c*)*", "(a*b*+c*)*")
    whole = left(o, lambda x: all(has(x, c) for c in "abc"))
    assert whole == ["A", "B", "D"] and all(equal(o[l], "(a+b+c)*", "abc") for l in whole)
    assert all(has("a*b*c*", c) for c in "abc") and not has("a*b*c*", "ba")


@proves("it-2007-cs-73")
def let_stars_vanish():
    """A shrinks to a, B to ε, C to a double symbol; (aa+bb)(a+b)* has the same shortest strings and loses baa."""
    assert shortest(R, AB) == {"aa", "bb"} and has("(a(ba)*+b(ab)*)(a+b)*", "a") and has("(a(ba)*+b(ab)*)*(a+b)*", "")
    assert equal("(a(ba)*(a+bb)+b(ab)*(b+aa))(a+b)*", R, AB)
    x = "(aa+bb)(a+b)*"
    assert shortest(x, AB) == {"aa", "bb"} and has(R, "baa") and not has(x, "baa")


@proves("cse-1998-a-12")
def first_two_symbols():
    """After 11 only 00 and 11 may follow in C; an outer star makes 1101."""
    x = "(10)*(01)*(00+11)*"
    assert all(re.fullmatch("(00|11)*", w[2:]) for w in language(x, B, 8) if w[:2] == "11") and not has(x, "1101")
    assert has("((10)*(01)*(00+11)*)*", "1101")


@proves("cse-2014-3-cs-15")
def alternating_strings_first():
    """Length 2 is full, aba fits and bab does not; for a*(ba)*b* both fit and baa is the gap."""
    x, y = "a*b*(ba)*a*", "a*(ba)*b*"
    assert all(has(x, w) for w in words(AB, 2)) and has(x, "aba") and not has(x, "bab")
    assert all(has(y, w) for w in words(AB, 2)) and has(y, "aba") and has(y, "bab") and not has(y, "baa")


@proves("cse-2024-1-cs-51")
def count_by_shape():
    """11 and 8 new strings of 63; with s = 0*1* + 1*0* all of r is shared."""
    r, s = language("0*+1*", B, 5), language("01*+10*", B, 5)
    assert (len(r), len(s), r & s, len(s - r), 63 - len(r | s)) == (11, 10, {"0", "1"}, 8, 44)
    assert r <= language("0*1*+1*0*", B, 5)


@proves("cse-2024-2-cs-52")
def exactly_half():
    """Half of the strings of each length have an odd number of a's; over three symbols 1 of 3 has."""
    x = "b*ab*(ab*ab*)*"
    assert is_rule(x, lambda w: w.count("a") % 2 == 1, AB)
    assert [sum(has(x, w) for w in words(AB, n, n)) for n in range(5)] == [0, 1, 2, 4, 8]
    assert sum(w.count("a") % 2 for w in words("abc", 1, 1)) == 1


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves("trick-state-sum")
def count_without_drawing():
    """2(symbols + unions + stars) − joinings agrees with the construction; kept states give 8 for (ab)*b."""
    def shared(t):
        if t[0] == "sym":
            return 2
        return shared(t[1]) + 2 if t[0] == "star" else shared(t[1]) + shared(t[2]) + (2 if t[0] == "alt" else -1)

    def parts(t):
        if t[0] == "sym":
            return 1, 0
        below = [parts(x) for x in t[1:]]
        n, j = sum(x for x, _ in below), sum(y for _, y in below)
        return (n, j + 1) if t[0] == "cat" else (n + 1, j)
    for x in ("(ab)*b", "(a+b)*ab", "a(a+b)*b", "(a*b*)*", "((a+b)(a+b))*", "ab+ba"):
        n, j = parts(parse(x))
        assert shared(parse(x)) == 2 * n - j and thompson(parse(x))[0] == 2 * n, x
    assert parts(parse("(ab)*b")) == (4, 2) and shared(parse("(ab)*b")) == 6 and thompson(parse("(ab)*b"))[0] == 8


@proves("trick-start")
def the_start_state():
    """In a DFA the start accepts exactly when ε is made; with an ε-arrow it need not."""
    for x in ("(a+b)*b", "a*", "(ab)*", "b*ab*", "a*b*"):
        assert min_dfa(x, AB)[1][0] == has(x, "")
    assert not has("(a+b)*b", "")
    m = nfa("s", "f", "s ε f", "f b f")
    assert "s" not in m[1] and accepts(m, "")


@proves("trick-lower")
def lower_limit():
    """States ≥ shortest length + 1 on many expressions; ab(a+b)* needs 4, not 3."""
    for x in ("(a+b)*aba", "ab(a+b)*", "a*b*", "b*a(a+b)", "(ab)*", "aa+bb", "a(a+b)*b", R):
        assert states(x, AB) >= len(next(iter(shortest(x, AB)))) + 1
    assert states("(a+b)*aba", AB) == 4 and shortest("ab(a+b)*", AB) == {"ab"} and states("ab(a+b)*", AB) == 4


@proves("it-2007-cs-71")
def both_ends_loop():
    """Only A loops on a and b at the start and at the accepting state; the right DFA has no such start."""
    def free(m, qs):
        return all((q, c, q) in m[2] for q in qs for c in AB)
    assert left(M71, lambda m: free(m, m[0]) and free(m, m[1])) == ["A"] and equal(M71["A"], R, AB)
    assert not free(M72["A"], M72["A"][0]) and equal(M72["A"], R, AB)


@proves("it-2007-cs-72")
def two_near_strings():
    """ab drops B and D, abb drops C; C answers aa, bb and ab rightly."""
    assert left(M72, lambda m: accepts(m, "ab")) == ["B", "D"] and left(M72, runs({"ab": False, "abb": True})) == ["A"]
    assert runs({"aa": True, "bb": True, "ab": False})(M72["C"]) and not accepts(M72["C"], "abb") and equal(M72["A"], R, AB)


@proves("cse-2023-cs-9")
def probe_a_token():
    """Machines read from the four figures (l = letter, d = digit): the key, the two probes, and digits last."""
    m = {
        "A": nfa("s", "f", "s l f", "s ε f", "f l,d f"),
        "B": nfa("s", "1 2 3", "s l 1", "1 ε 2", "1 ε 3", "2 l 2", "3 d 3"),
        "C": nfa("s", "f", "s l f", "f ε a", "a l b", "b ε j", "f ε c", "c d e", "e ε j", "j ε f"),
        "D": nfa("s", "f", "s l f", "f l x", "x d y", "y ε f"),
    }
    name = "l(l+d)*"
    assert left(m, lambda x: equal(x, name, "ld")) == ["C"]
    assert left(m, lambda x: accepts(x, "d")) == ["A"] and left(m, lambda x: not accepts(x, "ldl")) == ["B", "D"]
    assert left(m, runs({"d": False, "ldl": True})) == ["C"] and not has("ll*d*", "ldl")


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves("trick-two-states")
def two_state_formula():
    """All two-state machines with one symbol or none on each arrow; both accepting; an odd number of 1s."""
    for r, s, t, u in itertools.product(["∅", "a", "b", "a+b"], repeat=4):
        edges = [(p, c, q) for p, x, q in (("A", r, "A"), ("A", s, "B"), ("B", t, "B"), ("B", u, "A")) for c in x if c in AB]
        back = f"({r}+({s})({t})*({u}))*"
        go = f"({s})({t})*"
        for accept, x in (("B", back + go), ("A", back), ("AB", f"{back}(ε+{go})")):
            assert equal((frozenset("A"), frozenset(accept), edges), x, AB), (r, s, t, u, accept)
    assert is_rule("(0+10*1)*10*", lambda w: w.count("1") % 2 == 1, B)


@proves("trick-short-runs")
def forbid_a_run():
    """No aa, aaa, aaaa; “no ab” is b*a* and allows aa."""
    for k in (2, 3, 4):
        x = f"({'+'.join('a' * i + 'b' for i in range(k))})*({'+'.join('a' * i or 'ε' for i in range(k))})"
        assert is_rule(x, lambda w: "a" * k not in w, AB)
    assert is_rule("(b+ab+aab)*(ε+a+aa)", lambda w: "aaa" not in w, AB)
    assert is_rule("b*a*", lambda w: "ab" not in w, AB) and has("b*a*", "aa")


@proves("trick-put-in")
def put_it_into_the_equation():
    """P*Q contains Q and P·X; (a+b)* passes both tests for X = aX + b and is not a*b."""
    for p, q in (("a", "b"), ("ab", "a"), ("a+bb", "b"), ("ba", "ε")):
        x = f"({p})*({q})"
        assert subset(q, x, AB) and subset(f"({p}){x}", x, AB) and equal(f"({p}){x}+{q}", x, AB)
    assert not has("0*1", "11") and has("0*11", "11")
    assert subset("b", ANYAB, AB) and subset("a" + ANYAB, ANYAB, AB) and not equal(ANYAB, "a*b", AB)


@proves("trick-last-bits")
def powers_of_two():
    """The last k bits decide for 2, 4, 8 and 16; 110 and 10 differ for 6."""
    for n in range(1, 5000):
        for k in range(1, 5):
            assert (n % 2 ** k == 0) == format(n, "b").endswith("0" * k)
    assert is_rule("(0+1)*000+00+0", lambda w: w != "" and int(w, 2) % 8 == 0, B)
    assert 0b110 % 6 == 0 and 0b10 % 6 != 0


@proves("trick-odd-even")
def odd_and_even_places():
    """The difference of the counts decides divisibility by 3; 101 is 5 and its difference is 2."""
    def d(n):
        b = format(n, "b")
        return b[::2].count("1") - b[1::2].count("1")
    assert all((n % 3 == 0) == (d(n) % 3 == 0) for n in range(1, 20000))
    assert abs(d(0b101)) == 2 and 0b101 % 5 == 0 and d(0b10101) == 3 and 0b10101 == 21


@proves("cse-1994-a-2-10")
def one_way_chain():
    """0*1* fits the figure; with loops on 0 and an arrow on 1 it is 0*(ε + 10*)."""
    assert equal(M94, "0*1*", B)
    m = nfa("A", "A B", "A 0 A", "A 1 B", "B 0 B")
    assert equal(m, "0*(ε+10*)", B) and not equal(m, "0*0*", B)


@proves("cse-2007-cs-74")
def accepting_states_act_as_one():
    """No arrow leaves the accepting states; if the second a goes back to the start, aa is rejected."""
    _, f, edges = M07
    assert all(q in f for p, _, q in edges if p in f) and equal(M07, "b*a(a+b)*", AB)
    m = nfa("0", "1", "0 b 0", "0 a 1", "1 b 1", "1 a 0")
    assert not accepts(m, "aa") and has("b*a(a+b)*", "aa")


@proves("cse-2008-cs-52")
def four_endings():
    """The last symbols of the four machines match one expression each; the made-up fifth ends like expression 3."""
    def loop(m):
        return {c for c in B if ("C", c, "C") in M08[m][2] and "C" in M08[m][1]}

    def home(m):
        return {c for p, c, q in M08[m][2] if q == "A"}
    assert (loop("P"), home("Q"), home("R"), loop("S")) == ({"1"}, {"0"}, {"1"}, {"0"})
    assert all(equal(M08[m], RX08[n], B) for m, n in zip("PQRS", "1234"))
    assert [n for n, x in RX08.items() if x.endswith("01*")] == ["1"]
    x = "ε+0(10*1+00)*1"
    assert all(w == "" or w[-1] == "1" for w in language(x, B, 8)) and not equal(x, RX08["3"], B)


@proves("cse-2014-1-cs-36")
def only_the_last_symbol():
    """Targets depend on the symbol only, II loses 0101; with one arrow changed 11 is rejected."""
    assert {(c, q) for _, c, q in M14[2]} == {("0", "0"), ("1", "1")} and is_rule(M14, lambda w: w[-1:] == "1", B)
    assert not has("0*1*1+11*0*1", "0101") and has("0*1(1+00*1)*", "0101") and has("(0+1)*1", "0101")
    assert not accepts(nfa("0", "1", "0 0 0", "0 1 1", "1 1 0", "1 0 0"), "11")


@proves("cse-2022-cs-2")
def three_strings_on_the_machine():
    """ε, a and abbaa leave only D; a fifth expression passes all three and loses ab."""
    o = opts("ab*bab*+ba*aba*", "(ab*b)*ab*+(ba*a)*ba*", "(ab*b+ba*a)*(a*+b*)", "(ba*a+ab*b)*(ab*+ba*)")
    t = {w: accepts(M22, w) for w in ("", "a", "abbaa")}
    assert t == {"": False, "a": True, "abbaa": True} and has(o["C"], "") and not has(o["A"], "a") and not has(o["B"], "abbaa")
    assert left(o, runs(t)) == ["D"] and equal(o["D"], M22, AB)
    x = "(ab*b+ba*a)*(a+b)"
    assert runs(t)(x) and accepts(M22, "ab") and not has(x, "ab")


@proves("cse-2023-cs-4")
def two_round_trips():
    """1(0+11)* is exact; if q accepts too, 11 is lost until (ε+1) is added."""
    assert equal(M23, "1(0+11)*", B)
    m = (M23[0], frozenset("pq"), M23[2])
    assert accepts(m, "11") and not has("1(0+11)*", "11") and equal(m, "1(0+11)*(ε+1)", B)


@proves("cse-2024-2-cs-12")
def three_runs_on_the_dfa():
    """ε, 1 and 111 leave only A; 0*1(0+11)* passes and loses 1101."""
    o = opts("0*1(0+10*1)*", "0*(10*11)*0*", "0*1(010*1)*0*", "0(1+0*10*1)*0*")
    t = {w: accepts(M24, w) for w in ("", "1", "111")}
    assert t == {"": False, "1": True, "111": True} and has(o["B"], "") and not has(o["D"], "1") and not has(o["C"], "111")
    assert left(o, runs(t)) == ["A"] and equal(o["A"], M24, B)
    assert runs(t)("0*1(0+11)*") and accepts(M24, "1101") and not has("0*1(0+11)*", "1101")


@proves("cse-2024-2-cs-31")
def three_runs_on_the_nfa():
    """ε, 0 and 11 leave only B; 0* + 1(11)* passes and loses 011."""
    o = opts("(00)*+1(11)*", "0*+(1+0(00)*)(11)*", "(00)*+(1+(00)*)(11)*", "0^++1(11)*+0(11)*")
    t = {w: accepts(M24E, w) for w in ("", "0", "11")}
    assert t == {"": True, "0": True, "11": False} and not has(o["D"], "") and not has(o["A"], "0") and has(o["C"], "11")
    assert left(o, runs(t)) == ["B"] and equal(o["B"], M24E, B)
    assert runs(t)("0*+1(11)*") and accepts(M24E, "011") and not has("0*+1(11)*", "011")


@proves("cse-2015-2-cs-35")
def shortest_way_to_lambda():
    """11 is the shortest string and only C makes it; 1(0+1)*1 makes it too, and 111, which is wrong."""
    o = opts("10(0*+(10)*)1", "10(0*+(10)*)*1", "1(0+10)*1", "10(0+10)*1+110(0+10)*1")
    assert shortest(M15, B) == {"11"} and left(o, lambda x: has(x, "11")) == ["C"]
    assert all(len(w) >= 3 for l in "ABD" for w in language(o[l], B, 5)) and equal(o["C"], M15, B)
    assert has("1(0+1)*1", "11") and has("1(0+1)*1", "111") and not accepts(M15, "111")


@proves("cse-2021-2-cs-47")
def one_block_alone():
    """11100 is 28 and comes from one block of D; the blocks of A, B, C are multiples of 3; (0+11)* misses 1001."""
    assert has("11(1+00)*00", "11100") and int("11100", 2) == 28 and 28 % 3
    for block in ("1(01*0)*1", "11", "10(1+00)*01", "0"):
        assert all(int(w, 2) % 3 == 0 for w in language(block, B, 10))
    for x in ("(0+1(01*0)*1)*", "(0+11+10(1+00)*01)*", "(0*(1(01*0)*1)*)*"):
        assert has(x, "11") and has(x, "1001") and equal(x, M21, B)
    assert subset("(0+11)*", M21, B) and int("1001", 2) == 9 and not has("(0+11)*", "1001")


# ── Lesson 4 ────────────────────────────────────────────────────────────────
@proves("trick-mirror")
def mirror_the_rules():
    """Mirrored rules make the mirrored strings; ab and ba differ."""
    g = {"S": ["Ab"], "A": ["Aa", "a"]}
    for rules in (g, {"S": ["S0", "1"]}, {"S": ["S0", "A1"], "A": ["A1", ""]}):
        turned = {v: [r[::-1] for r in rs] for v, rs in rules.items()}
        assert grammar_words(turned, "S", 7) == {w[::-1] for w in grammar_words(rules, "S", 7)}
    assert "ab" in grammar_words(g, "S", 3) and "ba" in grammar_words({"S": ["bA"], "A": ["aA", "a"]}, "S", 3)
    assert grammar_words({"S": ["S0", "1"]}, "S", 7) == language("10*", B, 7) and grammar_words({"S": ["0S", "1"]}, "S", 7) == language("0*1", B, 7)


@proves("trick-loop-exit")
def loop_then_exit():
    """A → rA | s is r*s and A → Ar | s is sr*; two loops share one star; the example."""
    for r, s in (("a", "b"), ("ab", "b"), ("ba", "")):
        assert grammar_words({"A": [r + "A", s]}, "A", 8) == language(f"({r})*{s or 'ε'}", AB, 8)
        assert grammar_words({"A": ["A" + r, s]}, "A", 8) == language(f"{s or 'ε'}({r})*", AB, 8)
    two = right_linear_nfa({"A": ["aA", "bA", "c"]}, "A")
    assert equal(two, "(a+b)*c", "abc") and not equal(two, "a*b*c", "abc")
    assert equal(right_linear_nfa({"S": ["abS", "bA"], "A": ["aA", ""]}, "S"), "(ab)*ba*", AB)


@proves("trick-drop-loop")
def drop_the_longer_trip():
    """A multiple of the shorter trip changes nothing; trips of 2 and 3 miss only length 1 and need 3 states."""
    def ring(*trips, stop=""):
        return right_linear_nfa({"S": ["a" * t + "S" for t in trips] + [stop]}, "S")
    for t in (1, 2, 3):
        for m in (2, 3, 4):
            for stop in ("", "a", "aaa"):
                assert equal(ring(t, stop=stop), ring(t, t * m, stop=stop), "a")
    assert states(ring(2, 4), "a") == 2
    assert {len(w) for w in language(ring(2, 3), "a", 15)} == set(range(16)) - {1} and states(ring(2, 3), "a") == 3


@proves("trick-one-terminal")
def one_terminal():
    """Parikh's theorem, seen on grammars that are not linear; one b makes the number of different futures grow."""
    # Over one symbol the lengths of a context-free language end in a repeating pattern (Parikh 1966).
    for rules, x in (({"S": ["aSa", "aa"]}, "aa(aa)*"), ({"S": ["SS", "aa", "aaa"]}, "aaa*"), ({"S": ["aSaSa", "a"]}, "a(aaaa)*")):
        assert grammar_words(rules, "S", 9 if rules["S"][0] != "SS" else 6) == language(x, "a", 9 if rules["S"][0] != "SS" else 6), x
    n = 6
    made = grammar_words({"S": ["aSa", "b"]}, "S", 2 * n + 1)
    assert made == {"a" * i + "b" + "a" * i for i in range(n + 1)}
    futures = {tuple("a" * i + "b" + "a" * j in made for j in range(n + 1)) for i in range(n + 1)}
    assert len(futures) == n + 1  # every number of leading a's needs its own state


@proves("it-2004-it-41")
def where_the_rule_stops():
    """ε at B drops C and D, A → aA leaves B; a grammar without any ε-rule fits the machine as well."""
    assert left(G41, lambda g: "" in g["B"] and "" not in g["A"]) == ["A", "B"]
    assert left(G41, lambda g: "" in g["B"] and "aA" in g["A"]) == ["B"] and equal(right_linear_nfa(G41["B"], "A"), M04, AB)
    assert equal(right_linear_nfa({"A": ["aA", "bB", "b"], "B": ["bB", "aA", "b"]}, "A"), M04, AB)


@proves("cse-2004-cs-88")
def ring_of_three():
    """The number of a's is a multiple of 3; with A → ε as the only stop the remainder is 1."""
    assert is_rule(G88, lambda w: w != "" and w.count("a") % 3 == 0, AB)
    ring = right_linear_nfa({"S": ["bS", "aA"], "A": ["bA", "aB", ""], "B": ["bB", "aS"]}, "S")
    assert is_rule(ring, lambda w: w.count("a") % 3 == 1, AB)


@proves("it-2007-cs-46")
def who_can_write_x():
    """In G1 no y stands before an x, in G2 a y follows every x at once; B → xS lets G1 make yxx."""
    assert not any(re.search("y.*x", w) for w in language(G1, "xyz", 6))
    assert not any(re.search("x(?!y)", w) for w in language(G2, "xyz", 6))
    more = right_linear_nfa({"S": ["x", "z", "xS", "zS", "yB"], "B": ["y", "z", "yB", "zB", "xS"]}, "S")
    assert accepts(more, "yxx")


@proves("it-2005-cs-39")
def round_trips_of_three():
    """Lengths 2, 5, 8 and 3 states; with Y → Sa the DFA needs 5."""
    assert sorted(len(w) for w in language(G39, "a", 12)) == [2, 5, 8, 11] and states(G39, "a") == 3 == max(3, 2 + 1)
    short = left_linear_nfa({"S": ["Xa", "Ya"], "X": ["Za"], "Z": ["Sa", ""], "Y": ["Sa"]}, "S")
    assert states(short, "a") == 5


@proves("it-2007-cs-49")
def write_the_languages():
    """i([+*]i)* and w* o are plain stars; expr → (expr) makes brackets that must match."""
    assert grammar_words({"E": ["E+E", "E*E", "i"]}, "E", 7) == {w for w in words("i+*", 7) if re.fullmatch(r"i([+*]i)*", w)}
    assert grammar_words({"S": ["w<i>S", "o"]}, "S", 9) == {"w<i>" * n + "o" for n in range(3)}
    n = 5
    made = grammar_words({"E": ["<E>", "i"]}, "E", 2 * n + 1)
    assert all(("<" * i + "i" + ">" * j in made) == (i == j) for i in range(n + 1) for j in range(n + 1))


@proves("cse-2016-2-cs-17")
def behind_the_variable():
    """aSb must match, abS is (ab)*; aSa piles up symbols and still makes (aa)*."""
    made = grammar_words({"S": ["aSb", ""]}, "S", 12)
    assert all(("a" * i + "b" * j in made) == (i == j) for i in range(7) for j in range(7))
    assert grammar_words({"S": ["abS", ""]}, "S", 10) == language("(ab)*", AB, 10)
    assert grammar_words({"S": ["aSa", ""]}, "S", 10) == language("(aa)*", AB, 10)


finish("04-regular-expressions")
