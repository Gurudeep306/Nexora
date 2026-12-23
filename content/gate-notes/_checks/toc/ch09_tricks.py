"""Chapter 9: every trick is proved, where it works and where it is said to fail.

Facts about classes come from _closure.py (one reason per cell) and from PLACES in _lib09.py;
everything about machines, grammars, lists and tables is run.
"""
import os
import random
import sys
from math import log2

sys.path.insert(0, os.path.dirname(__file__))
from _closure import CLASSES, closed, smallest, within
from _lib09 import *
from _tricks import finish, proves
import _examples09  # noqa: F401  the folded examples prove themselves on import

steps = lambda m, w: len(m.run(w)[0]) - 1
W = list(words('01', 7))
FOUR = ('REG', 'CFL', 'REC', 'RE')


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves('trick-ping-pong', 'cse-2003-cs-53')
def ping_pong():
    """Two boxes that write back what they read and step to each other never end; one that changes its symbol may."""
    rng = random.Random(9)
    met = 0
    for _ in range(800):
        rules = {(q, a): (rng.choice(['p', 'q', 'halt']), rng.choice('01' + B), rng.choice('LR')) for q in 'pq' for a in '01' + B}
        m = TM('random', 'p', ['halt'], '\n'.join(f'{q} {a} {t} {w} {d}' for (q, a), (t, w, d) in rules.items()), '01')
        for w in ('', '0', '1', '01', '10', '110'):
            confs, v = m.run(w, 200)
            for (q, tape, h, _), (q2, _, _, _) in zip(confs, confs[1:]):
                a, (to, wr, d) = tape.get(h, B), rules[q, tape.get(h, B)]
                if to == 'halt' or wr != a:
                    continue
                h2 = h + (1 if d == 'R' else -1)
                b = tape.get(h2, B)
                back, wr2, d2 = rules[to, b]
                if back == q and wr2 == b and d2 != d:
                    met += 1
                    assert v == 'loop', (rules, w)
    assert met > 100
    # GATE 2003: boxes (q1, B) and (q0, 1) are such a pair, and every nonempty string runs into it. The empty string halts.
    assert GATE_2003.rules['q1', B] == ('q0', B, 'L') and GATE_2003.rules['q0', '1'] == ('q1', '1', 'R')
    assert all((GATE_2003.verdict(w) == 'loop') == bool(w) for w in words('01', 9))
    # One of the two changes its symbol: right on ⊔ steps to carry, carry on 1 writes 0, and the machine halts.
    change = TM('change', 'p', ['halt'], f'p 1 q 1 R\nq {B} p {B} L\np 0 halt 0 L\nq 1 q 1 R\nq 0 q 0 R\np {B} halt {B} L', '01')
    assert change.verdict('1') == 'loop'
    change.rules['q', B] = ('p', '0', 'L')
    change.rules['p', '1'] = ('q', '0', 'R')
    change.rules['q', '0'] = ('halt', '0', 'L')
    assert change.verdict('1') == 'accept'


ENDS = [(i, o) for i in ('yes', 'no', 'never') for o in ('yes', 'no', 'never')]      # one string inside L, one outside


@proves('trick-outside', 'cse-2026-2-cs-3')
def outside():
    """What is promised outside L separates recognising from deciding; halting everywhere alone promises neither."""
    decides = {e for e in ENDS if e == ('yes', 'no')}
    recognises = {e for e in ENDS if e[0] == 'yes' and e[1] != 'yes'}
    halts = {e for e in ENDS if 'never' not in e}
    accepts_L, rejects_rest = {e for e in ENDS if e[0] == 'yes'}, {e for e in ENDS if e[1] == 'no'}
    assert decides == accepts_L & rejects_rest and decides not in (halts, accepts_L, rejects_rest)
    assert ('no', 'yes') in halts and ('yes', 'yes') in accepts_L        # halts with wrong answers; accepts everything
    assert ('yes', 'never') in recognises - decides


@proves('trick-rounds')
def rounds():
    """Rounds times width gives the growth, not the exact number."""
    one = [steps(figure('palindrome'), 'a' * n) for n in range(80)]
    assert all(0.4 * n * n <= one[n] <= 1.2 * n * n for n in range(8, 80)) and one[6] == 28 != 36
    for k in range(1, 12):                                                # halving: k + 1 passes over n = 2^k cells
        n, passes = 2 ** k, 1
        while n > 1:
            n, passes = n // 2, passes + 1
        assert passes == log2(2 ** k) + 1


@proves('trick-probe')
def probe():
    """`1` and `10` separate swap from reverse, `10` alone does not, and `11` does not separate reverse from unchanged."""
    swap, rev, same = lambda w: w.translate(str.maketrans('01', '10')), lambda w: w[::-1], lambda w: w
    assert swap('10') == rev('10') == '01' and (swap('1'), rev('1')) == ('0', '1')
    assert rev('11') == same('11') and rev('10') != same('10')


@proves('trick-halt-once')
def halting_state_once():
    """Every full table of a tiny machine is counted, and every table with empty boxes."""
    choices = list(product('1' + B, 'LR', ('p', 'q', 'halt')))
    assert len(choices) == 12 and len(list(product(range(12), repeat=4))) == 12 ** 4
    assert len(list(product([None, *choices], repeat=2))) == 13 ** 2      # one working state, 2 boxes


# ── Lesson 2 ────────────────────────────────────────────────────────────────
def pda_with_buffer(word, size):
    """A stack machine for {wcwᴿ} that keeps the top `size` symbols in a second stack: the buffer never holds more states than counted."""
    stack, second, seen, half = [], [], set(), True
    for ch in word:
        if ch == 'c':
            if not half:
                return False, seen
            half = False
        elif half:
            second.append(ch)
            if len(second) > size:
                stack.append(second.pop(0))
        else:
            top = second.pop() if second else stack.pop() if stack else None
            if top != ch:
                return False, seen
        seen.add(''.join(second))
    return not half and not stack and not second, seen


def two_heads(word):
    """A finite automaton with two reading heads on aⁿbⁿ: head 2 finds the first b, then both walk together."""
    i, j = 0, 0
    while j < len(word) and word[j] == 'a':
        j += 1
    while j < len(word):
        if word[j] != 'b' or word[i] != 'a':
            return False
        i, j = i + 1, j + 1
    return i == len(word) or word[i] == 'b'


@proves('trick-square')
def squared_time():
    """One sweep there and back per move: at most about t² moves. Two reading heads accept aⁿbⁿ, one cannot."""
    for t in range(2, 200):
        assert sum(2 * (k + 1) + 4 for k in range(1, t + 1)) <= 8 * t * t     # after k moves at most k + 1 cells are used
    assert all(two_heads(w) == (w == 'a' * (len(w) // 2) + 'b' * (len(w) // 2)) for w in words('ab', 11))


@proves('trick-pencil')
def no_way_back():
    """Without left moves the writes change nothing. With them, inside the input alone, aⁿbⁿcⁿ is accepted."""
    rng = random.Random(4)
    for _ in range(300):
        rules = {(q, a): (rng.choice(['p', 'q', 'yes', 'no']), rng.choice('01'), 'R') for q in 'pq' for a in '01' + B}
        make = lambda keep: TM('right only', 'p', ['yes'], '\n'.join(f"{q} {a} {t} {w if keep else '='} R" for (q, a), (t, w, _) in rules.items()), '01', reject=['no'])
        with_pencil, without = make(True), make(False)
        assert all((with_pencil.verdict(w, 40) == 'accept') == (without.verdict(w, 40) == 'accept') for w in words('01', 4))
    abc = figure('abc')
    assert all((abc.verdict(w) == 'accept') == is_abc(w) and all(-1 <= h <= len(w) for _, _, h, _ in abc.run(w)[0]) for w in words('abc', 6))


@proves('trick-memories')
def memories():
    """Two stacks or one queue run a Turing machine; a second stack of fixed height is a finite number of states."""
    m = figure('abc')
    for w in words('abc', 6):
        assert on_two_stacks(m, w)[0] == on_a_queue(m, w)[0] == is_abc(w)
    contents = set()
    for w in words('abc', 9):
        ok, seen = pda_with_buffer(w, 2)
        contents |= seen
        assert ok == (w.count('c') == 1 and w == w[::-1])
    assert len(contents) <= sum(2 ** k for k in range(3))                 # at height 10: at most 2^11 - 1
    assert not closed('CFL', 'intersection')                              # one stack does not do everything


@proves('trick-dn')
def d_or_n():
    """Guessing changes the class only for the PDA, but it can change the number of states exponentially."""
    assert CLASSES.index('DCFL') < CLASSES.index('CFL') and closed('DCFL', 'complement') != closed('CFL', 'complement')
    for k in range(1, 8):                                                 # k-th symbol from the end is 1: k + 1 states with guesses, 2^k without
        start, seen = frozenset({0}), {frozenset({0})}
        todo = [start]
        for s in todo:
            for c in '01':
                t = frozenset({0} | ({1} if c == '1' else set()) | {q + 1 for q in s if 1 <= q < k})
                if t not in seen:
                    seen.add(t)
                    todo.append(t)
        assert len(seen) == 2 ** k
        ends = {tuple(k in {i for i, c in enumerate(reversed(w + z), 1) if c == '1'} for z in words('0', k - 1)) for w in map(''.join, product('01', repeat=k))}
        assert len(ends) == 2 ** k                                        # all of them needed


@proves('cse-1991-b-17-a')
def fixed_work_tape():
    """A fixed work tape has finitely many contents. One that grows like log n accepts aⁿbⁿ."""
    assert 4 * 3 * 2 ** 3 == len([1 for _ in range(4) for _ in range(3) for _ in product('01', repeat=3)])
    for w in words('ab', 12):
        count, most, ok = 0, 0, 'ba' not in w
        for c in w:
            count += 1 if c == 'a' else -1
            most = max(most, abs(count).bit_length())
        assert (ok and count == 0) == (w == 'a' * (len(w) // 2) + 'b' * (len(w) // 2))
        assert most <= log2(len(w) + 1) + 1


# ── Lesson 3: both sides ────────────────────────────────────────────────────
def in_turns(yes_at, no_at):
    """Two yes-machines run one move each. None stands for silence for ever."""
    for t in range(1, 1000):
        if yes_at == t:
            return True
        if no_at == t:
            return False
    return None


@proves('trick-wait', 'cse-2014-1-cs-35', 'cse-2008-cs-13')
def wait_on_both_sides():
    """A yes that shows itself on both sides makes a decider. A step limit makes both sides show."""
    assert all(in_turns(t, None) is True and in_turns(None, t) is False for t in range(1, 60)) and in_turns(None, None) is None
    assert {p for p in PLACES if is_re(p) and is_re(FLIP[p])} == {'REC'}
    assert 'NONE' in PLACES and FLIP['NONE'] == 'NONE'                    # neither side RE is possible (2014, A)
    assert any(is_re(p) and p != 'REC' for p in PLACES)                   # only one side known: RE without recursive (2008)
    for w in words('01', 6):                                              # “halts within 100 steps” always gets its answer
        assert GATE_2003.run(w, 100)[1] in ('accept', 'reject', 'loop', 'open')
        assert len(GATE_2003.run(w, 100)[0]) <= 101


@proves('trick-subset', 'cse-2022-cs-13', 'cse-2008-cs-48')
def every_subset():
    """Every class fails for subsets, because Σ* is in it; finite sets are the exception."""
    assert not any(closed(c, 'subset') for c in CLASSES)
    base = ['', 'a', 'ab', 'aab']
    assert all(len([w for i, w in enumerate(base) if k >> i & 1]) <= len(base) for k in range(16))      # subsets of a finite set are finite
    assert within(smallest('complement', 'CFL'), 'REC') and within(smallest('intersection', 'REG', 'REG'), 'DCFL')
    assert {p for p in PLACES if is_re(p) and is_re(FLIP[p])} == {'REC'}
    assert closed('DCFL', 'complement') != closed('CFL', 'complement')    # so a guessing PDA has no deterministic twin in general


@proves('cse-2005-cs-56')
def bar_on_each():
    """RE but not recursive has a complement that is not RE; for “RE” alone nothing is certain."""
    assert FLIP['REC'] == 'REC' and not is_re(FLIP['RE'])
    assert {is_re(FLIP[p]) for p in PLACES if is_re(p)} == {True, False}


@proves('cse-2003-cs-54')
def the_bit():
    """A union of two marked halves is RE exactly when both halves are."""
    place = lambda h0, h1: (is_re(h0) and is_re(h1), is_re(FLIP[h0]) and is_re(FLIP[h1]))
    assert place('RE', 'CO') == (False, False)
    assert place('RE', 'RE') == (True, False)                             # both bits ask “halts”: option A


@proves('cse-2002-a-39')
def who_survives_a_bar():
    """Regular, DCFL, context-sensitive and recursive keep their complements; CFL and RE do not."""
    assert [c for c in CLASSES if closed(c, 'complement')] == ['REG', 'DCFL', 'CSL', 'REC']
    assert within('REC', 'RE')                                            # so C is true as well, only weaker


# ── Lesson 3: closure and mixing ────────────────────────────────────────────
@proves('trick-bar', 'cse-2010-cs-17')
def hidden_bar():
    """A − B is A ∩ B̄, and only the class of B decides whether it stays RE."""
    for a in range(16):
        for b in range(16):
            assert a & ~b == a & (15 & ~b)
    assert within(smallest('difference', 'RE', 'REC'), 'RE') and smallest('difference', 'REC', 'RE') is None
    assert closed('RE', 'union') and closed('RE', 'intersection')


@proves('cse-2018-cs-7', 'cse-2013-cs-17')
def re_breaks_under_a_bar():
    """RE fails for complement, difference and subsets, and for nothing else in the table; decidable keeps complement."""
    from _closure import OPS
    assert [op for op in OPS if not closed('RE', op)] == ['complement', 'difference', 'subset']
    assert closed('REC', 'complement') and closed('REC', 'intersection')
    # Machines are finite texts, so they can be listed. A list of languages never holds them all: flip the diagonal.
    table = [[(i * j + i) % 3 == 0 for j in range(40)] for i in range(40)]
    flipped = [not table[i][i] for i in range(40)]
    assert all(flipped != row for row in table)


@proves('trick-dangers', 'cse-2016-2-cs-18', 'cse-2015-1-cs-3')
def larger_class():
    """Among regular, CFL, recursive and RE the larger class is right, but for CFL ∩ CFL and the two bars."""
    top = lambda a, b: max(a, b, key=CLASSES.index)
    wrong = [(op, a, b) for op in ('union', 'intersection', 'concatenation') for a in FOUR for b in FOUR if smallest(op, a, b) != top(a, b)]
    assert wrong == [('intersection', 'CFL', 'CFL')]
    assert [c for c in FOUR if not closed(c, 'complement')] == ['CFL', 'RE']
    assert smallest('union', 'DCFL', 'DCFL') != 'DCFL'
    # 2016: IV is false for a CFL and true for a deterministic one.
    assert not within(smallest('union', 'REG', smallest('complement', 'CFL')), 'CFL')
    assert within(smallest('union', 'REG', smallest('complement', 'DCFL')), 'CFL')
    # 2015: II depends on “not recursive”.
    assert smallest('complement', 'RE') is None and smallest('complement', 'REC') == 'REC'
    assert within(smallest('union', smallest('complement', 'CFL'), 'RE'), 'RE')


@proves('cse-2025-2-cs-20', 'cse-2023-cs-14')
def only_the_cfls_break():
    """Of the usual classes only the CFLs lose complement (among REG, CFL, REC) and intersection (among all four)."""
    assert [c for c in ('REG', 'CFL', 'REC') if not closed(c, 'complement')] == ['CFL']
    assert [c for c in FOUR if not closed(c, 'intersection')] == ['CFL']
    assert all(closed(c, 'union') for c in ('REG', 'CFL', 'REC'))
    assert closed('DCFL', 'complement') and not closed('DCFL', 'union') and not closed('RE', 'complement')
    assert closed('CFL', 'with_regular')
    left = {w for w in words('abc', 7) if w == 'a' * w.count('a') + 'b' * w.count('b') + 'c' * w.count('c') and w.count('a') == w.count('b')}
    right = {w for w in words('abc', 7) if w == 'a' * w.count('a') + 'b' * w.count('b') + 'c' * w.count('c') and w.count('b') == w.count('c')}
    assert left & right == {w for w in words('abc', 7) if is_abc(w)}


@proves('cse-2006-cs-33')
def easiest_language():
    """L ∩ Σ* = L breaks “always recursive”; L ∩ ∅ = ∅ would seem to confirm it."""
    everything = 2 ** 6 - 1
    assert all(L & everything == L and L & 0 == 0 for L in range(2 ** 6))
    assert not within(smallest('intersection', 'RE', 'REG'), 'REC')


# ── Lesson 3: lists, graphs, unknown facts ──────────────────────────────────
@proves('trick-stop', 'cse-2003-cs-15')
def when_to_stop():
    """In length order a longer string ends the wait. In dictionary order b waits behind every aⁿ."""
    L = [w for w in words('ab', 8) if w == w[::-1]]                       # words() goes by length
    for w in words('ab', 6):
        answer = None
        for x in L:
            if x == w or len(x) > len(w):
                answer = x == w
                break
        assert answer == (w == w[::-1])
    for n in range(1, 60):
        assert sorted(['b'] + ['a' * k for k in range(1, n)]).index('b') == n - 1
    abc = [w for w in words('abc', 9) if is_abc(w)]
    assert abc == sorted(abc, key=len)                                    # aⁿbⁿcⁿ has such a list and is no CFL


@proves('cse-2004-cs-89')
def same_partner():
    """w is in L1 exactly when w = w1 or w1#w is in L2, for every list of a small set."""
    from itertools import permutations
    pool = ('a', 'b', 'aa', 'ab')
    for k in range(1, 5):
        for order in permutations(pool, k):
            L2 = {x + '#' + y for n, x in enumerate(order) for y in order[n + 1:]}
            assert all((x in order) == (x == order[0] or order[0] + '#' + x in L2) for x in (*pool, 'ba', ''))
            for x, y in product((*pool, 'ba'), repeat=2):                 # S1: test both, then see who comes first
                first = x in order and y in order and order.index(x) < order.index(y)
                assert first == (x + '#' + y in L2)


@proves('trick-total', 'cse-2017-1-cs-39')
def total_functions():
    """Trying y in turns with a yes-only test finds f(x) when it exists, and waits for ever when it does not."""
    f = lambda x: x[::-1] + '1'
    silent = lambda x, y, t: y == f(x) and t >= len(x) + 1                # yes after some steps, else silence

    def compute(accepts, x, limit):
        ys = list(words('01', 5))
        for t in range(1, limit):                                         # t moves on each of the first t candidates
            for y in ys[:t]:
                if accepts(x, y, t):
                    return y
        return None

    assert all(compute(silent, x, 70) == f(x) for x in words('01', 4))
    # f(x) = 0 only when machine M halts on x: the wait ends exactly on the halting inputs.
    graph = lambda x, y, t: y == '0' and GATE_2003.run(x, t)[1] == 'accept'
    assert compute(graph, '', 40) == '0' and all(compute(graph, x, 40) is None for x in ('0', '1', '01'))


@proves('trick-cases', 'cse-2003-cs-13')
def both_cases():
    """One fixed fact leaves two languages, each decided by a constant. A fact per input needs an answer per input."""
    for fact in (True, False):
        decide = (lambda w: True) if fact else (lambda w: False)
        assert all(decide(w) == fact for w in W)
    per_input = {w: GATE_2003.verdict(w) == 'accept' for w in W}
    assert len(set(per_input.values())) == 2                              # neither constant machine is right


@proves('cse-1994-b-41-a')
def blocks_of_fives():
    """Exact block lengths can have holes, “at least” cannot; the digits of π show it. A search says yes and never no."""
    q, r, t, k, n, l = 1, 0, 1, 1, 3, 3                                   # digits of π, one by one (Gibbons)
    digits = ''
    while len(digits) < 1500:
        if 4 * q + r - t < n * t:
            digits += str(n)
            q, r, n = 10 * q, 10 * (r - n * t), (10 * (3 * q + r)) // t - 10 * n
        else:
            q, r, t, k, n, l = q * k, (2 * q + r) * l, t * l, k + 1, (q * (7 * k + 2) + r * l) // (t * l), l + 2
    runs = {len(x) for x in ''.join(c if c == '5' else ' ' for c in digits).split()}
    at_least = {x for x in range(1, 40) if any(x <= y for y in runs)}
    assert at_least == set(range(1, max(runs) + 1))
    for some in range(1, 2 ** 6):                                         # any set of block lengths: “at least” is always a full run
        s = {i + 1 for i in range(6) if some >> i & 1}
        assert {x for x in range(1, 7) if any(x <= y for y in s)} == set(range(1, max(s) + 1))
    assert {1, 3} != set(range(1, 4))                                     # exact lengths 1 and 3 leave a hole


@proves('cse-2015-2-cs-21')
def opposites():
    """II and III are each other's negation. Every certificate search ends; for RE the other one is true."""
    numbers = (3, 5, 6)
    for goal in range(16):
        tried = 0
        for k in range(2 ** len(numbers)):
            tried += 1
            if sum(n for i, n in enumerate(numbers) if k >> i & 1) == goal:
                break
        assert tried <= 2 ** len(numbers)
    assert closed('REC', 'complement') and any(is_re(p) and p != 'REC' for p in PLACES)


# ── Lesson 4 ────────────────────────────────────────────────────────────────
@proves('trick-two-looks', 'cse-1995-a-10')
def left_sides_then_lengths():
    """Two symbols on a left side rule out types 3 and 2, a shorter right side then rules out type 1; the language may be simpler."""
    small = grammar('S -> aB, aB -> ab')
    assert grammar_type(small) == 1 and generated(small, 6) == {'ab'}
    gate = grammar('S -> aXb | bXc | aB, S -> aS | b, S -> Xbb | ab, bX -> bdb | b')
    assert grammar_type(gate) == 0
    sides = ['A', 'B', 'aA', 'Ab', 'AB']
    for l, r in product(sides, ['a', 'ab', 'aBb', 'Ba']):
        t = grammar_type([('S', 'a' + l), (l, r)])
        if len(l) > 1:
            assert t == (0 if len(r) < len(l) else 1), (l, r, t)
        else:
            assert t >= 2


@proves('trick-balance')
def balance():
    """Counts kill aⁿbⁿc²ⁿ, but not a language that differs only in its order."""
    abc = grammar('S -> aSBc | abc, cB -> Bc, bB -> bb')
    made = generated(abc, 9)
    assert all(w.count('a') == w.count('b') == w.count('c') for w in made)
    assert not any(w.count('c') == 2 * w.count('a') for w in made)
    assert 'abcabc' not in made and 'abcabc'.count('a') == 'abcabc'.count('c')


def arcs(word, pairs):
    """Do any two arcs cross?"""
    return any(a < c < b < d for a, b in pairs for c, d in pairs)


@proves('trick-arcs', 'cse-2008-cs-51', 'cse-2002-a-43')
def draw_the_arcs():
    """wwᴿ nests, ww and aⁿbᵐcⁿdᵐ cross, and in aⁿbⁿcⁿ a letter has two partners. The rules in S make even palindromes only."""
    for n in range(2, 7):
        assert not arcs('', [(i, 2 * n - 1 - i) for i in range(n)])
        assert arcs('', [(i, n + i) for i in range(n)])
        assert arcs('', [(i, 2 * n + n - 1 - i) for i in range(n)] + [(n + i, 3 * n + n - 1 - i) for i in range(n)])
        ab, bc = [(i, 2 * n - 1 - i) for i in range(n)], [(n + i, 3 * n - 1 - i) for i in range(n)]
        assert not arcs('', ab) and not arcs('', bc) and {b for _, b in ab} == {b for b, _ in bc}
    even = generated(grammar('X -> bXb | cXc | ε'), 6, start='X', slack=2)
    assert even == {w for w in words('bc', 6) if w == w[::-1] and len(w) % 2 == 0} and 'bcb' not in even
    assert ('d', 'f') == tuple(c for c in 'dXf' if c != 'X')
    ring = {i['label']: i['ring'] for d in spec('language-features')['drops'] for i in d['items']}
    assert ring['declare … use: wcw'] == 'CSL' and ring['( ) { } nesting'] == 'DCFL'       # whole C, and its grammar alone


@proves('trick-gaps')
def gaps():
    """One letter: a DFA's lengths repeat with a fixed gap in the end; aⁿbⁿ has regular lengths and is not regular."""
    for tail in range(4):                                                 # every one-letter DFA is a tail and a loop
        for loop in range(1, 5):
            for acc in range(1, 2 ** (tail + loop)):
                at = lambda n: n if n < tail else tail + (n - tail) % loop
                lengths = [n for n in range(tail, 60) if acc >> at(n) & 1]
                g = [b - a for a, b in zip(lengths, lengths[1:])]
                assert not g or max(g) <= loop
    squares = [n * n for n in range(1, 40)]
    g = [b - a for a, b in zip(squares, squares[1:])]
    assert g[:3] == [3, 5, 7] and g == sorted(set(g))
    lengths = [len(w) for w in words('ab', 10) if w == 'a' * (len(w) // 2) + 'b' * (len(w) // 2)]
    assert lengths == [0, 2, 4, 6, 8, 10]
    futures = {tuple('a' * i + 'b' * j == 'a' * j + 'b' * j for j in range(8)) for i in range(8)}
    assert len(futures) == 8                                              # aⁱ needs a state of its own for every i


finish('09-turing-machines')
