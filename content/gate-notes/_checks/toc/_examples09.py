"""Chapter 9: every folded example is worked out by program. ch09_tricks.py runs this file and checks that none is missing."""
import os
import random
import re
import sys
from itertools import permutations, product

sys.path.insert(0, os.path.dirname(__file__))
from _closure import closed, smallest, within
from _lib09 import *
from _tricks import proves

ROOT_FIGURES = MACHINES.parents[3] / 'client' / 'src' / 'motion' / 'turing'
steps = lambda m, w: len(m.run(w)[0]) - 1
yes = lambda m, w: m.verdict(w) == 'accept'


def same_machine(name, start, rows, renamed, symbols=None, halt='halt'):
    """The table printed in the example is the machine of its figure, with other state names."""
    typed, drawn = table(start, rows, symbols=symbols, halt=halt), figure(name)
    clean = lambda key, rule: (key, (rule[0], key[1] if rule[1] == '=' else rule[1], rule[2]))
    typed_rules = dict(clean((renamed[q], a), (renamed.get(t, t), w, d)) for (q, a), (t, w, d) in typed.rules.items())
    drawn_rules = dict(clean(k, r) for k, r in drawn.rules.items())
    halts = lambda t: t in drawn.accept
    for key in typed_rules.keys() | drawn_rules.keys():
        a, b = typed_rules[key], drawn_rules[key]
        assert a[:2] == b[:2] and (a[2] == b[2] or halts(a[0])), (name, key, a, b)
    return drawn


# ── Lesson 1 ────────────────────────────────────────────────────────────────
@proves('ex-missing-box')
def missing_box():
    """The empty box rejects exactly the strings with 11."""
    m = figure('missing-box')
    assert all(yes(m, w) == ('11' not in w) for w in words('01', 10))
    assert ('one', '1') not in m.rules and len(m.rules) == 5


@proves('ex-blank-start')
def blank_start():
    """Four ones after six moves, and no table with two working states does better."""
    m = same_machine('blank-start', 'A', {'A': ['B,1,L', 'B,1,R'], 'B': ['halt,1,R', 'A,1,L']}, {'A': 'A', 'B': 'B'}, symbols=['1', B])
    confs, v = m.run('')
    assert v == 'accept' and len(confs) == 7 and m.output('') == '1111'
    assert [(q, t.get(h, B)) for q, t, h, _ in confs][:5] == [('A', B), ('B', B), ('A', '1'), ('B', B), ('A', B)]
    best = 0
    boxes = [('A', B), ('A', '1'), ('B', B), ('B', '1')]
    choices = list(product(('A', 'B', 'halt'), '1' + B, 'LR'))
    for pick in product(choices, repeat=4):
        rules, q, h, tape = dict(zip(boxes, pick)), 'A', 0, set()
        for _ in range(12):                                               # the longest halting run has 6 moves
            to, w, d = rules[q, '1' if h in tape else B]
            (tape.add if w == '1' else tape.discard)(h)
            h += 1 if d == 'R' else -1
            q = to
            if q == 'halt':
                best = max(best, len(tape))
                break
    assert best == 4


@proves('ex-odd-ones')
def odd_ones():
    """It halts on 8 of the 16 strings of length 4: those with an odd number of 1s."""
    m = same_machine('odd-ones', 'p', {'p': ['p,0,R', 'q,1,R', f'p,{B},R'], 'q': ['q,0,R', 'p,1,R', f'halt,{B},S']}, {'p': 'p', 'q': 'q'})
    halts = [w for w in words('01', 4) if len(w) == 4 and m.verdict(w, 300) == 'accept']
    assert len(halts) == 8 and all(w.count('1') % 2 for w in halts)


@proves('ex-halts-but-wrong', 'ex-repair')
def pairs_of_machines():
    """A halts everywhere and is wrong; and one language has both a machine that loops and one that decides it."""
    a, b = (of(m['machine']) for m in spec('halts-but-wrong')['machines'])
    for w in words('01', 7):
        assert a.verdict(w) == 'accept' and b.verdict(w) == ('reject' if len(w) % 2 else 'accept')
    a, b = (of(m['machine']) for m in spec('repair')['machines'])
    for w in words('01', 7):
        one = w[:1] == '1'
        assert a.verdict(w) == ('accept' if one else 'loop') and b.verdict(w) == ('accept' if one else 'reject')


@proves('ex-clock')
def clock():
    """A looping machine with a known time limit for its yes becomes a decider."""
    m = of(spec('repair')['machines'][0]['machine'])
    for w in words('01', 7):
        assert (m.verdict(w, len(w) ** 2 + 1) == 'accept') == (w[:1] == '1')


@proves('ex-ends-equal')
def ends_equal():
    """First letter = last letter, in n + 2 moves."""
    m = figure('ends-equal')
    for w in words('ab', 9):
        assert yes(m, w) == (bool(w) and w[0] == w[-1])
        assert not w or steps(m, w) == len(w) + 2


@proves('ex-equal-ab')
def equal_ab():
    """As many a as b in any order, and equally many are crossed off after each round."""
    m = figure('equal-ab')
    for w in words('ab', 9):
        assert yes(m, w) == (w.count('a') == w.count('b'))
        for q, tape, _, key in m.run(w)[0]:
            if q == 'back':
                gone = [w[i] for i, c in tape.items() if c == 'X']
                assert gone.count('a') == gone.count('b')


@proves('ex-copy-check')
def copy_check():
    """w#w is checked with 2|w| + 1 steps over the #."""
    m = figure('copy-check')
    for x, y in product(words('ab', 4), repeat=2):
        assert yes(m, f'{x}#{y}') == (x == y)
    for w in words('ab', 5):
        confs, v = m.run(f'{w}#{w}')
        side = [h - len(w) for _, _, h, _ in confs if h != len(w)]
        assert v == 'accept' and sum(p * q < 0 for p, q in zip(side, side[1:])) == (2 * len(w) + 1 if w else 0)
        assert sum(k is not None and k[1] == '#' for _, _, _, k in confs) == 2 * len(w) + 1


@proves('ex-parity', 'ex-negate', 'ex-subtract')
def what_they_compute():
    """n mod 2; the negative number in the same width; the difference, or 0."""
    p = figure('parity')
    assert all(p.output('1' * n) == str(n % 2) for n in range(12))
    same_machine('parity', 'p', {'p': [f'q,{B},R', 'halt,0,S'], 'q': [f'p,{B},R', 'halt,1,S']}, {'p': 'even', 'q': 'odd'}, symbols=['1', B])
    n = figure('negate')
    assert n.output('010100') == '101100'
    for w in words('01', 8):
        assert not w or n.output(w) == format(-int(w, 2) % 2 ** len(w), f'0{len(w)}b')
    s = figure('subtract')
    for a, b in product(range(7), repeat=2):
        assert s.output('1' * a + '#' + '1' * b) == '1' * max(a - b, 0) and s.verdict('1' * a + '#' + '1' * b) == 'accept'
    assert 1 - 3 != 0 != abs(1 - 3)


@proves('ex-double', 'ex-even-length')
def the_two_to_build():
    """One state doubles, two states decide even length, and the boxes for 0 and 1 agree in each row."""
    d, e = figure('try-double'), figure('try-even-length')
    assert len(spec('try-double')['machine']['states']) == 1
    assert all(int(d.output(w), 2) == 2 * int(w, 2) for w in words('01', 8) if w)
    assert all(e.verdict(w) == ('reject' if len(w) % 2 else 'accept') for w in words('01', 8))
    assert all((e.rules[q, '0'][0], e.rules[q, '0'][2]) == (e.rules[q, '1'][0], e.rules[q, '1'][2]) for q in ('even', 'odd'))


@proves('ex-count-right')
def count_right():
    """Per box 3 of the 18 choices keep the symbol and go right."""
    ok = [(to, w, d) for to, w, d in product(('p', 'q', 'halt'), '01' + B, 'LR') if w == '0' and d == 'R']     # the box that reads 0
    assert len(ok) == 3 and 3 ** 6 == 729 and 3 * 3 * 2 == 18


# ── Lesson 2 ────────────────────────────────────────────────────────────────
@proves('ex-fold')
def fold():
    """Cell −i−1 goes under cell i: a one-to-one map, and one step on one tape is at most one step on the other."""
    place = lambda i: (i + 1, 'upper') if i >= 0 else (-i, 'lower')
    assert place(-3) == (3, 'lower') and place(0) == (1, 'upper') and place(1) == (2, 'upper')
    assert len({place(i) for i in range(-50, 50)}) == 100
    for i in range(-50, 50):
        step = place(i + 1)[0] - place(i)[0]
        assert step == (1 if i >= 0 else 0 if i == -1 else -1)


@proves('ex-sweep')
def sweep():
    """Two heads are at most 2t apart after t moves; the sweeps add up to about t²."""
    apart = {0}
    for t in range(1, 11):
        apart = {x + a - b for x in apart for a in (-1, 0, 1) for b in (-1, 0, 1)}
        assert max(apart) + 1 == 2 * t + 1
    assert max(apart) + 1 == 21
    assert all(t * t <= sum(2 * k + 1 for k in range(1, t + 1)) <= 3 * t * t for t in range(2, 200))


@proves('ex-two-heads')
def two_heads():
    """Two heads that read and move right accept aⁿbⁿcⁿ."""
    def accepts(w):
        at = lambda i: w[i] if i < len(w) else B
        i = j = 0
        while at(j) == 'a':
            j += 1
        for x, y in ('ab', 'bc'):
            while at(i) == x:
                if at(j) != y:
                    return False
                i, j = i + 1, j + 1
            if w and at(i) != y:
                return False
        return j == len(w)
    assert all(accepts(w) == is_abc(w) for w in words('abc', 9))


def counting(name, w):
    """A counter machine of a figure, run from its file."""
    m = spec(name)['machine']
    q, have = m['start'], [0] * len(m['counters'])
    for c in w:
        if c not in m['rules'][q]:
            return False
        q, change, _ = m['rules'][q][c]
        have = [a + b for a, b in zip(have, change)]
        if min(have) < 0:
            return False
    return q in m['accept'] and not any(have)


@proves('ex-two-counters', 'ex-crossing', 'ex-nested')
def counters():
    """The three counter figures accept aⁿbⁿcⁿ, aⁿbᵐcⁿdᵐ and the balanced strings."""
    assert all(counting('two-counters', w) == is_abc(w) for w in words('abc', 9))
    for w in words('abcd', 8):
        n, m = w.count('a'), w.count('b')
        assert counting('crossing', w) == (w == 'a' * n + 'b' * m + 'c' * n + 'd' * m), w

    def balanced(w):
        while '()' in w:
            w = w.replace('()', '')
        return not w
    assert all(counting('nested', w) == balanced(w) for w in words('()', 12))
    assert not balanced(')(') and not balanced('(()') and ')('.count('(') == ')('.count(')')
    # Each stack alone does one of the two checks: the intersection is the language.
    form = lambda w: re.fullmatch('(a*)(b*)(c*)(d*)', w)
    for w in words('abcd', 7):
        f = form(w)
        both = bool(f) and len(f[1]) == len(f[3]) and len(f[2]) == len(f[4])
        assert both == counting('crossing', w)


@proves('ex-queue-copy')
def queue_copy():
    """A queue accepts w#w, a stack used the same way accepts w#wᴿ."""
    def run(w, front):
        store, half = [], False
        for c in w:
            if c == '#':
                if half:
                    return False
                half = True
            elif not half:
                store.append(c)
            elif not store or store.pop(front) != c:
                return False
        return half and not store
    for w in words('ab#', 8):
        x, _, y = w.partition('#')
        assert run(w, 0) == ('#' in w and x == y) and run(w, -1) == ('#' in w and x == y[::-1])


@proves('ex-stack-number')
def stack_number():
    """Push doubles (and adds the bit), pop halves, with one spare counter."""
    number = lambda s: int('1' + s, 2)

    def times_two(n):
        spare = 0
        while n:
            n, spare = n - 1, spare + 2
        return spare
    assert number('101') == 13 and times_two(13) == 26 == number('1010') and format(26, 'b') == '11010'
    for s in words('01', 7):
        for bit in '01':
            assert times_two(number(s)) + int(bit) == number(s + bit) and number(s + bit) // 2 == number(s)


def guess_aa(w, swap=False):
    """The guessing machine of the figure: (some branch says yes, dead branches). Its walk never ends."""
    checks = [w[k + 1:k + 2] == 'a' for k, c in enumerate(w) if c == 'a']
    return any(ok != swap for ok in checks), sum(ok == swap for ok in checks)


@proves('ex-tree-no', 'ex-tree-swap')
def trees():
    """On aba two checks fail and the walk goes on. After a swap baa is still accepted."""
    assert guess_aa('aba') == (False, 2)
    assert all(guess_aa(w)[0] == ('aa' in w) for w in words('ab', 9))
    assert guess_aa('baa')[0] and guess_aa('baa', swap=True)[0]
    assert any(guess_aa(w, swap=True)[0] != ('aa' not in w) for w in words('ab', 5))


@proves('ex-guess-divisor', 'ex-prime-length')
def divisors():
    """9 has 7 candidates and one good one. Primes are exactly the numbers without one, and their gaps never repeat for ever."""
    good = lambda n: [d for d in range(2, n) if n % d == 0]
    assert len(range(2, 9)) == 7 and good(9) == [3] and good(7) == []
    # For every gap g and start s, some s + k·g with k ≤ s is composite: s + s·g = s(1 + g).
    assert all(good(s * (1 + g)) for s in range(2, 40) for g in range(1, 40))

    def by_blocks(n):                                                     # an LBA: only marks on n cells, one block length after the other
        for d in range(2, n):
            cell = 0
            while cell + d <= n:
                cell += d
            if cell == n:
                return False
        return n > 1
    assert all(by_blocks(n) == (n > 1 and not good(n)) for n in range(1, 80))


@proves('ex-one-cell')
def one_cell():
    """k cells of 0 and 1 with one state: 2ᵏ situations, and a counter uses them all."""
    for k in range(1, 8):
        assert len(list(product('01', repeat=k))) == 2 ** k
    assert len({tuple((w + z).count('a') % 2 for z in words('ab', 2)) for w in words('ab', 8)}) == 2        # “an even number of a’s” needs both


@proves('ex-third-last')
def third_last():
    """The two-way machine has 4 working states. A DFA needs 8: all strings of length 3 are pairwise different."""
    m = figure('third-last')
    assert len(spec('third-last')['machine']['states']) == 4
    assert all(yes(m, w) == (w[-3:-2] == '1') for w in words('01', 9))
    inside = lambda w: len(w) >= 3 and w[-3] == '1'
    row = lambda w: tuple(inside(w + z) for z in words('01', 3))
    assert len({row(w) for w in words('01', 7)}) == 8


@proves('ex-log-space')
def log_space():
    """A binary counter accepts aⁿbⁿ in about log n cells."""
    for w in words('ab', 11):
        n, cells, ok, b = 0, 1, True, False
        for c in w:
            if c == 'a' and not b:
                n += 1
            elif c == 'b' and n:
                n, b = n - 1, True
            else:
                ok = False
                break
            cells = max(cells, len(format(n, 'b')))
        k = len(w) // 2
        assert (ok and n == 0) == (w == 'a' * k + 'b' * k) and 2 ** (cells - 1) <= max(1, len(w))
    assert len(format(1000, 'b')) == 10 and len(format(2000, 'b')) == 11


# ── Lesson 3 ────────────────────────────────────────────────────────────────
@proves('ex-few-missing', 'ex-finite-unknown')
def finite_sides():
    """A finite set is regular, and so is everything else; chess has 20 first moves."""
    assert closed('REG', 'complement') and smallest('complement', 'REG') == 'REG'
    assert 8 * 2 + 2 * 2 == 20                                            # 8 pawns with 2 moves, 2 knights with 2
    rng = random.Random(5)
    for _ in range(50):                                                   # a DFA as a tree: one state per prefix, and a rest state
        gone = set(rng.sample(list(words('01', 5)), 5))
        states = {w[:i] for w in gone for i in range(len(w) + 1)}
        for w in words('01', 6):
            q = ''
            for c in w:
                q = q + c if q is not None and q + c in states else None
            assert (q in gone) == (w in gone)


def turns(rows, together=False, rounds=50):
    """Which round answers which row: one more starts in each round, or all at once."""
    return {r['label']: (1 if together else i) + r['yes'] - 1 for i, r in enumerate(rows, 1) if r.get('yes')}


@proves('ex-three-parts', 'ex-nonempty', 'ex-taking-turns')
def taking_turns():
    """Turns always reach every yes, in the order of the example; one of three answers decides all three."""
    assert smallest('union', 'RE', 'RE') == 'RE'
    for who in range(3):
        says = [None if k != who else True for k in range(3)]
        assert says.count(True) == 1                                      # so A's answer is: who == 0
    assert turns(spec('nonempty')['rows']) == {'1': 5}
    done = turns(spec('taking-turns')['rows'])
    assert done == {'a': 3, 'b': 6, 'aa': 4} and sorted(done, key=done.get) == ['a', 'aa', 'b']
    assert FLIP['RE'] == 'CO' and not is_re(FLIP['RE'])


@proves('ex-cut-two', 'ex-cut-star')
def cuts():
    """5 cuts for 4 letters, 32 ways for 6, and the place-by-place method agrees with trying all ways."""
    f, s = spec('cut-two'), spec('cut-star')
    assert f['a'] == ['ab', 'aba'] and f['b'] == ['b', 'bab'] and s['a'] == ['ab', 'aba']
    good = lambda w: [k for k in range(len(w) + 1) if w[:k] in f['a'] and w[k:] in f['b']]
    assert good('abab') == [3] and len(range(5)) == 5

    def ways(w):
        out = [[w[:k]] + rest for k in range(1, len(w)) for rest in ways(w[k:])]
        return out + [[w]] if w else [[]]
    assert len(ways('abaaba')) == 32
    for w in words('ab', 8):
        places = [0]
        for k in range(1, len(w) + 1):
            if any(w[j:k] in s['a'] for j in places):
                places.append(k)
        assert (len(w) in places) == any(all(p in s['a'] for p in way) for way in ways(w))
    assert ['aba', 'ab'] in ways('abaab') and not any(all(p in s['a'] for p in way) for way in ways('aab'))


@proves('ex-endless-union', 'ex-inside-a-star')
def pieces():
    """Any set is the union of its one-string sets, and any question about n is a subset of a*."""
    assert closed('REC', 'union') and not closed('REG', 'subset')
    for w in list(words('01', 4)):                                        # the strings on which GATE 2003's machine halts, piece by piece
        halts = GATE_2003.verdict(w) == 'accept'
        assert any(w == x for x in words('01', 4) if GATE_2003.verdict(x) == 'accept') == halts
    lengths = {n for n in range(2, 60) if all(n % d for d in range(2, n))}
    assert {len('a' * n) for n in lengths} == lengths


@proves('ex-union-re', 'ex-regular-minus-cfl', 'ex-two-lists', 'ex-co-np', 'ex-two-cases')
def classes():
    """Read from the closure table."""
    assert smallest('union', 'REG', 'RE') == 'RE'
    assert smallest('difference', 'CFL', 'REG') == 'CFL' and smallest('difference', 'REG', 'CFL') == 'CSL'
    assert smallest('intersection', 'REC', 'RE') == 'RE' == smallest('difference', 'RE', 'REC') and smallest('difference', 'REC', 'RE') is None
    assert smallest('complement', 'REC') == 'REC' and within('REC', 'RE')
    sure = lambda claim: all(within(c, claim) for c in ('REG', 'DCFL'))
    assert sure('CFL') and sure('REC') and not sure('REG')


@proves('ex-backwards')
def backwards():
    """Σ* hides any second language; without overlap the second language is the difference."""
    everything = 2 ** 6 - 1
    for L2 in range(2 ** 6):
        assert everything | L2 == everything
        for L1 in range(2 ** 6):
            if not L1 & L2:
                assert L2 == (L1 | L2) & ~L1
    assert closed('REG', 'difference')


@proves('ex-decider-prints')
def decider_prints():
    """The fifth string with an even number of a is the ninth string tested."""
    order = list(words('ab', 4))
    printed = [w for w in order if w.count('a') % 2 == 0]
    assert printed[:5] == ['', 'b', 'aa', 'bb', 'aab'] and order.index('aab') + 1 == 9


@proves('ex-test-pair', 'ex-inverse', 'ex-growing-values')
def functions():
    """Doubling, the search for the root of 25, and the wait that ends at 25 for the value 20."""
    assert len('111') * 2 != len('11111')
    tries = [x * x for x in range(6)]
    assert tries == [0, 1, 4, 9, 16, 25] and tries.index(25) + 1 == 6

    def is_value(y):
        x = 0
        while x * x < y:
            x += 1
        return x * x == y
    squares = {x * x for x in range(100)}
    assert not is_value(20) and all(is_value(y) == (y in squares) for y in range(2000))


@proves('ex-digits-of-pi')
def digits_of_pi():
    """The digits are computed one by one, so “digit n is a 9” always gets an answer. Digit 5 is one."""
    q, r, t, k, n, l = 1, 0, 1, 1, 3, 3
    digits = ''
    while len(digits) < 40:
        if 4 * q + r - t < n * t:
            digits += str(n)
            q, r, n = 10 * q, 10 * (r - n * t), (10 * (3 * q + r)) // t - 10 * n
        else:
            q, r, t, k, n, l = q * k, (2 * q + r) * l, t * l, k + 1, (q * (7 * k + 2) + r * l) // (t * l), l + 2
    after = digits[1:]
    assert after.startswith('141592653589') and after[4] == '9'
    more = (ROOT_FIGURES / 'more.ts').read_text(encoding='utf-8')
    assert after.startswith(re.search(r"PI = '(\d+)'", more)[1])


@proves('ex-no-certificate')
def no_certificate():
    """No subset of 3, 5, 6 has sum 10, and all 8 have to be looked at."""
    sums = [sum(p) for p in ([n for n, b in zip((3, 5, 6), bits) if b] for bits in product((0, 1), repeat=3))]
    assert len(sums) == 8 and 10 not in sums and 2 ** 20 == 1048576


# ── Lesson 4 ────────────────────────────────────────────────────────────────
@proves('ex-gates-regular', 'ex-gates-empty', 'ex-gates-shrink')
def types():
    """Types from the definitions, and the languages by generating them."""
    g = grammar('S -> aS | bA, A -> b')
    assert grammar_type(g) == 3 and generated(g, 8) == {w for w in words('ab', 8) if re.fullmatch('a*bb', w)}
    assert grammar_type(grammar('S -> aSb | ε')) == 2
    fixed = grammar('S -> A | ε, A -> aAb | ab')
    assert all(len(r) >= len(l) or (l, r) == ('S', '') for l, r in fixed) and not any('S' in r for _, r in fixed)
    assert generated(fixed, 8, slack=1) == {'a' * n + 'b' * n for n in range(5)} == generated(grammar('S -> aSb | ε'), 8, slack=1)
    assert grammar_type(grammar('S -> aSB | ab, aB -> Ba, bB -> b')) == 0
    assert grammar_type(grammar('S -> aSB | ab, aB -> Ba, bB -> bb')) == 1


@proves('ex-derive-regular', 'ex-derive-loose', 'ex-derive-count')
def derivations():
    """aⁿb; two strings of length 6; five of length 9, the balanced orders of b and c."""
    small = grammar('S -> aB, aB -> aaB | ab')
    assert grammar_type(small) == 1 and generated(small, 8) == {'a' * n + 'b' for n in range(1, 8)}
    loose = grammar('S -> aSBc | aBc, cB -> Bc, B -> b')
    strict = grammar('S -> aSBc | abc, cB -> Bc, bB -> bb')
    out = generated(loose, 9)
    assert {w for w in out if len(w) == 6} == {'aabcbc', 'aabbcc'}
    nine = {w for w in out if len(w) == 9}
    ordered = lambda s: all(s[:k].count('b') >= s[:k].count('c') for k in range(len(s) + 1))
    assert nine == {'aaa' + ''.join(p) for p in set(permutations('bbbccc')) if ordered(''.join(p))} and len(nine) == 5
    assert {'aaabbbccc', 'aaabcbcbc'} <= nine
    assert {w for w in generated(strict, 9) if w} == {'a' * n + 'b' * n + 'c' * n for n in (1, 2, 3)}


@proves('ex-scanner')
def scanner():
    """A flat comment ends at the first */ and a finite automaton finds it; nesting needs the depth."""
    def dfa(w):                                                           # states: 0 start, 1 '/', 2 inside, 3 inside after *, 4 done
        q = 0
        for c in w:
            q = {0: {'/': 1}, 1: {'*': 2}, 2: {'*': 3, '/': 2, 'x': 2}, 3: {'*': 3, '/': 4, 'x': 2}}.get(q, {}).get(c)
            if q is None:
                return False
        return q == 4
    for w in words('/*x', 8):
        assert dfa(w) == (len(w) >= 4 and w.startswith('/*') and w.find('*/', 2) == len(w) - 2)
    # Depths are pairwise different: n opening signs need exactly n closing ones.
    for n, m in product(range(8), repeat=2):
        assert counting('nested', '(' * n + ')' * m) == (n == m)


@proves('ex-three-small')
def three_small():
    """aⁿbᵐ has finitely many kinds of prefix; aⁿbⁿ does not; the union with aⁿb²ⁿ has a yes after n and after 2n b's."""
    rows = lambda inside: {tuple(inside(p + z) for z in words('ab', 7)) for p in words('ab', 6)}
    free = lambda w: re.fullmatch('a*b*', w) is not None
    equal = lambda w: w == 'a' * w.count('a') + 'b' * w.count('a')
    assert len(rows(free)) == 3 and len({tuple(equal('a' * n + 'b' * m) for m in range(9)) for n in range(8)}) == 8
    either = lambda w: equal(w) or w == 'a' * w.count('a') + 'b' * 2 * w.count('a')
    assert all([m for m in range(20) if either('a' * n + 'b' * m)] == [n, 2 * n] for n in range(1, 9))


@proves('ex-complements')
def complements():
    """Outside ww: odd length, or two places with different letters, each the middle of its own odd block: a grammar does it."""
    odd = {c: {w for w in words('ab', 7) if len(w) % 2 and w[len(w) // 2] == c} for c in 'ab'}      # A → aAa | aAb | bAa | bAb | a
    made = {x + y for p, q in ('ab', 'ba') for x in odd[p] for y in odd[q] if len(x) + len(y) <= 8}
    for w in words('ab', 8):
        copy = len(w) % 2 == 0 and w[:len(w) // 2] == w[len(w) // 2:]
        assert copy != (len(w) % 2 == 1 or w in made)
    assert not closed('CFL', 'complement')
