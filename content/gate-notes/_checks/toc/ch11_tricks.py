"""Chapter 11: every trick works and fails where it says, and every folded example has its answer worked out.

Classes come from the closure and decidability tables. Where a language is named, its members are
compared with a machine or a grammar on all short strings.
"""
import os
import random
import sys
from itertools import product

sys.path.insert(0, os.path.dirname(__file__))
from _closure import closed, smallest as class_of
from _decidability import decidable
from _lib06 import grammar, language
from _tricks import finish, proves
from toclib import smallest, words

N = 9
AB = list(words("ab", N))


def same(rules, rule, alphabet="ab", n=N):
    """The grammar generates exactly the strings of the rule, up to length n."""
    return set(language(grammar(rules), n)) == {w for w in words(alphabet, n) if rule(w)}


def classes(rule, alphabet, k, tails):
    """How many of a^0 … a^(k-1) are told apart by a tail: a lower limit for the states of any DFA."""
    return len({tuple(rule(alphabet[0] * i + t) for t in tails) for i in range(k)})


def blocks(w, letters):
    """The lengths of the blocks when w is letters[0]* letters[1]* …, else None."""
    out = []
    for c in letters:
        n = len(w) - len(w.lstrip(c))
        out.append(n)
        w = w[n:]
    return out if not w else None


def no_cut(rule, w, p):
    """No cut w = uvxyz with |vxy| ≤ p and vy ≠ ε survives pumping to 0 and 2 copies."""
    assert rule(w) and len(w) >= p
    for i in range(len(w)):
        for size in range(1, p + 1):
            part = w[i:i + size]
            for j in range(len(part) + 1):
                for k in range(j, len(part) + 1):
                    v, x, y = part[:j], part[j:k], part[k:]
                    if v + y and all(rule(w[:i] + v * t + x + y * t + w[i + size:]) for t in (0, 2)):
                        return False
    return True


equal = lambda w: blocks(w, "ab") is not None and w.count("a") == w.count("b")
repeats = lambda on, start, period, upto: all(on(n) == on(n + period) for n in range(start, upto))


@proves("keep-class", "ex-cl-meet")
def meet_regular():
    """Every class keeps ∩ and − with a regular language on the right; regular minus CFL is not a CFL."""
    for c in ("REG", "DCFL", "CFL", "CSL", "REC", "RE"):
        assert class_of("intersection", c, "REG") == c and class_of("difference", c, "REG") == c
    assert class_of("difference", "REG", "CFL") == "CSL" and not closed("CFL", "complement")
    assert not closed("CFL", "intersection")
    left = lambda w: (b := blocks(w, "abc")) and b[0] == b[1]
    right = lambda w: (b := blocks(w, "abc")) and b[1] == b[2]
    assert {w for w in words("abc", 8) if left(w) and right(w)} == {"a" * n + "b" * n + "c" * n for n in range(3)}


@proves("all-or-nothing", "ex-cl-back")
def swallow():
    """∅ hides aⁿbⁿ in an intersection. When union and intersection are both fixed, a language and its complement do it."""
    L = {w for w in AB if equal(w)}
    assert set() & L == set() and set(AB) | L == set(AB)
    assert classes(equal, "ab", 5, ["b" * j for j in range(5)]) == 5
    other = set(AB) - L
    assert L | other == set(AB) and L & other == set()


@proves("ex-cl-finite")
def finite_change():
    """L is the union, with or without ab: both are regular when the union is."""
    for rule in (lambda w: "ab" in w, lambda w: w.count("a") % 2 == 1, lambda w: w == "ab"):
        assert rule("ab")
        machine = smallest("ab", lambda w: rule(w) and w != "ab")
        assert all(machine.accepts(w) == (rule(w) and w != "ab") for w in AB)
    for c in ("DCFL", "CFL", "CSL", "REC", "RE"):
        assert class_of("difference", c, "REG") == c


@proves("ex-cl-join")
def union_with_regular():
    """DCFL ∪ regular stays DCFL through two complements, though DCFL ∪ DCFL does not."""
    assert not closed("DCFL", "union") and class_of("union", "DCFL", "REG") == "DCFL"
    assert class_of("complement", class_of("intersection", class_of("complement", "DCFL"), "REG")) == "DCFL"


@proves("ex-cl-differ")
def two_differences():
    """RE − recursive is RE; recursive − RE may not even be RE."""
    assert class_of("intersection", "RE", class_of("complement", "REC")) == "RE" == class_of("difference", "RE", "REC")
    assert class_of("difference", "REC", "RE") is None and not closed("RE", "complement")


@proves("count-comparisons", "ex-pa-arcs")
def comparisons():
    """aᵐbⁿcⁿdᵐ has a grammar with one stack; the crossing and the shared pairs do not pump."""
    nested = lambda w: (b := blocks(w, "abcd")) is not None and b[0] == b[3] and b[1] == b[2]
    assert same("S → aSd | T\nT → bTc | ε", nested, "abcd", 6)
    crossing = lambda w: (b := blocks(w, "abcd")) is not None and b[0] == b[2] and b[1] == b[3]
    three = lambda w: (b := blocks(w, "abc")) is not None and b[0] == b[1] == b[2]
    assert no_cut(crossing, "a" * 3 + "b" * 3 + "c" * 3 + "d" * 3, 3)
    assert no_cut(three, "a" * 3 + "b" * 3 + "c" * 3, 3)


@proves("one-letter", "ex-pa-prime")
def lengths_repeat():
    """Odd lengths repeat with period 2. Squares and primes have gaps that grow, so no period fits."""
    assert repeats(lambda n: n % 2 == 1, 0, 2, 500)
    square = lambda n: round(n ** 0.5) ** 2 == n
    prime = lambda n: n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))
    for on in (square, prime):
        assert not any(repeats(on, s, d, 4000) for s in range(0, 100, 10) for d in range(1, 60))
    assert classes(equal, "ab", 5, ["b" * j for j in range(5)]) == 5
    assert same("S → aSb | ε", equal)


@proves("ex-pa-mod")
def remainders():
    """i ≡ j (mod 3) has a finite machine; i = j needs a new state for every i."""
    rule = lambda w: (b := blocks(w, "ab")) is not None and (b[0] - b[1]) % 3 == 0
    machine = smallest("ab", rule)
    assert all(machine.accepts(w) == rule(w) for w in AB)
    assert all(classes(equal, "ab", k, ["b" * j for j in range(k)]) == k for k in range(1, 9))


@proves("ex-pa-marker")
def middle():
    """With a marker one run with one stack decides; without it, a string is a member for one middle and a prefix of another member."""
    def one_run(w):
        stack, popping = [], False
        for c in w:
            if c == "c":
                if popping:
                    return False
                popping = True
            elif not popping:
                stack.append(c)
            elif not stack or stack.pop() != c:
                return False
        return popping and not stack
    assert all(one_run(w) == (w.count("c") == 1 and w == w[::-1] and len(w) % 2 == 1 and w[len(w) // 2] == "c") for w in words("abc", 7))
    even = lambda w: len(w) % 2 == 0 and w == w[::-1]
    assert same("S → aSa | bSb | ε", even)
    assert even("abba") and even("abbaabba")   # after abba the machine must both stop and go on


@proves("ex-pa-copy")
def complement_of_copy():
    """ww does not pump; its complement has a grammar: odd lengths, or two odd parts with different middles."""
    copy = lambda w: len(w) % 2 == 0 and w[:len(w) // 2] == w[len(w) // 2:]
    text = "S → A | B | AB | BA\nA → a | aAa | aAb | bAa | bAb\nB → b | aBa | aBb | bBa | bBb"
    assert same(text, lambda w: not copy(w), "ab", 8)
    assert no_cut(copy, "aaabbbaaabbb", 3)
    assert closed("DCFL", "complement")


@proves("ex-pa-empty")
def some_word():
    """Emptiness is undecidable for Turing machines, and a set and its complement are both RE only when recursive."""
    assert not decidable("emptiness", "RE") and not closed("RE", "complement")


@proves("run-on-one", "ex-de-lba")
def given_word():
    """Membership is decidable up to machines that halt; for an LBA emptiness is not."""
    assert [decidable("membership", c) for c in ("REG", "DCFL", "CFL", "CSL", "REC", "RE")] == [True] * 5 + [False]
    assert not decidable("emptiness", "CSL")


@proves("flip-to-empty")
def flip():
    """Where complement and emptiness both hold, the question about every string is decidable, and only there."""
    for c in ("REG", "DCFL", "CFL", "CSL"):
        assert (closed(c, "complement") and decidable("emptiness", c)) == decidable("universality", c)
    assert not closed("CFL", "complement") and not decidable("emptiness", "CSL")


@proves("ex-de-equal", "ex-de-loops")
def questions():
    """The cells named in the two examples."""
    assert decidable("equality", "REG")
    assert [decidable(q, "CFL") for q in ("emptiness", "finiteness", "universality")] == [True, True, False]


@proves("ex-de-subset")
def subset_sides():
    """L(G) ⊆ R is emptiness of a CFL; R ⊆ L(G) with R = Σ* is the question about every string."""
    assert class_of("intersection", "CFL", class_of("complement", "REG")) == "CFL" and decidable("emptiness", "CFL")
    assert not decidable("universality", "CFL")


@proves("ex-de-left")
def never_left():
    """Random machines: no left move in |w| + q + 1 steps means none in a much longer run."""
    pick = random.Random(7)
    seen = set()
    for _ in range(4000):
        q = pick.randint(1, 4)
        table = {(s, c): (pick.randrange(q), pick.choice("ab_"), pick.choice("RRRRL")) for s in range(q) for c in "ab_" if pick.random() < 0.95}
        w = "".join(pick.choice("ab") for _ in range(pick.randint(0, 4)))

        def left(limit):
            s, at, tape = 0, 0, dict(enumerate(w))
            for _ in range(limit):
                if (s, tape.get(at, "_")) not in table:
                    return False
                s, tape[at], move = table[s, tape.get(at, "_")]
                if move == "L":
                    return True
                at += 1
            return False
        assert left(len(w) + q + 1) == left(200)
        seen.add(left(200))
    assert seen == {True, False}


@proves("short-first")
def short_strings():
    """ε parts a*b and a*b*; the limit 100 shows only beyond length 200."""
    assert not "".endswith("b")
    capped = lambda w: equal(w) and len(w) <= 200
    assert all(capped("a" * n + "b" * n) == equal("a" * n + "b" * n) for n in range(101))
    assert equal("a" * 101 + "b" * 101) and not capped("a" * 101 + "b" * 101)


@proves("ex-mx-four")
def by_four():
    """The smallest DFA for multiples of 4 has 3 states."""
    assert len(smallest("01", lambda w: int(w or "0", 2) % 4 == 0).states()) == 3


@proves("ex-mx-between")
def range_of_counts():
    """aⁿbᵐ with n ≤ m ≤ 2n."""
    rule = lambda w: (b := blocks(w, "ab")) is not None and b[0] <= b[1] <= 2 * b[0]
    assert same("S → aSb | aSbb | ε", rule) and rule("aabbb")


@proves("ex-mx-complement")
def swap_fails():
    """An NFA whose swapped version accepts the same string, and the limit 2⁵."""
    moves = {("p", "a"): {"p", "q"}}
    def run(w, accept):
        live = {"p"}
        for c in w:
            live = set().union(*(moves.get((s, c), set()) for s in live))
        return bool(live & accept)
    assert run("a", {"q"}) and run("a", {"p"})
    assert 2 ** 5 == 32


@proves("ex-mx-forms")
def cnf_steps():
    """In Chomsky normal form a string of length n takes n − 1 splits and n letters."""
    def trees(n):
        return {(0, 1)} if n == 1 else {(a + c + 1, b + d) for k in range(1, n) for a, b in trees(k) for c, d in trees(n - k)}
    assert trees(8) == {(7, 8)} and 7 + 8 == 15


def third_from_the_end():
    """8 states over two letters, 4 over one."""
    rule = lambda w: len(w) >= 3 and w[-3] == "a"
    assert len(smallest("ab", rule).states()) == 8 and len(smallest("a", rule).states()) == 4


@proves("smallest-case")
def small_cases():
    """Divisible by n takes n states for 1, 2 and 3, and 3 states for 4. The open example is checked here too."""
    third_from_the_end()
    sizes = [len(smallest("01", lambda w: int(w or "0", 2) % n == 0).states()) for n in range(1, 5)]
    assert sizes == [1, 2, 3, 3]


@proves("ex-not-double")
def ends_with_ab():
    """The smallest DFA for strings that end with ab has 3 states."""
    assert len(smallest("ab", lambda w: w.endswith("ab")).states()) == 3


@proves("ex-one-inside")
def four_and_two():
    """Divisible by 4 and by 2 is divisible by 4."""
    assert len(smallest("ab", lambda w: w.count("a") % 4 == 0 == w.count("a") % 2).states()) == 4


@proves("ex-short-arc")
def short_arc():
    """A deterministic machine with n in its states and the b's on a stack accepts exactly L."""
    def accepts(w):
        phase, n, stack = "a", 0, 0
        for c in w:
            if c == "a" and phase == "a" and n < 2:
                n += 1
            elif c == "b" and phase in "ab":
                phase, stack = "b", stack + 1
            elif c == "c" and phase in "abc" and n:
                phase, n = "c", n - 1
            elif c == "d" and not n and stack:
                phase, stack = "d", stack - 1
            else:
                return False
        return not n and not stack
    L = {"a" * n + "b" * m + "c" * n + "d" * m for n in range(3) for m in range(6)}
    assert {w for w in words("abcd", 8) if accepts(w)} == {w for w in L if len(w) <= 8}


finish("11-revision")
