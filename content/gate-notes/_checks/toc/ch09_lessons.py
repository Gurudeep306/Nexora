"""Chapter 9: the rules, counts and worked examples of the four lessons."""
import os
import sys
from math import isqrt

sys.path.insert(0, os.path.dirname(__file__))
from _closure import CLASSES, as_typescript, closed, smallest
from _lib09 import *

# ── Lesson 1 ────────────────────────────────────────────────────────────────
M = table('p', {'p': ['q,1,R', 'p,0,R', 'halt,=,S'], 'q': ['p,0,L', 'q,1,R', f'p,{B},L']})
confs, v = M.run('10')
assert v == 'accept' and len(confs) - 1 == 5 and M.output('10') == '00'
assert [(q, h) for q, _, h, _ in confs] == [('p', 0), ('p', 1), ('q', 2), ('p', 1), ('p', 2), ('halt', 2)]
assert [''.join(t.get(i, B) for i in range(2)) for _, t, _, _ in confs] == ['10', '00', '01', '01', '00', '00']


def halving(n):
    """Zeros left after each pass of the machine for 0^(2^k), and its answer."""
    left = [n]
    while left[-1] % 2 == 0:
        left.append(left[-1] // 2)
    return left, left[-1] == 1


assert halving(8) == ([8, 4, 2, 1], True) and halving(6) == ([6, 3], False)
assert all(halving(n)[1] == (n & (n - 1) == 0) for n in range(1, 300))
steps = lambda m, w: len(m.run(w)[0]) - 1
one = [steps(figure('palindrome'), 'a' * n) for n in range(30)]
assert one == [(n + 1) * (n + 2) // 2 for n in range(30)]                 # grows like n²
assert all(steps(figure('copy'), '1' * n + '0') == 2 * (n + 1) ** 2 for n in range(1, 20))
two = [two_tape_palindrome_steps('a' * n) for n in range(30)]
assert two == [(3 * n + 3, True) for n in range(30)]                       # about 3n

add = figure('unary-add')
for a in range(12):
    for b in range(12):
        if a + b:
            assert add.output('1' * a + '+' + '1' * b) == '1' * (a + b)
boxes = list(product(range(2), range(3)))
assert len(boxes) == 6 and len(list(product(range(3), 'LR', range(3)))) == 18 and 18 ** 6 == 34012224
walker = TM('walks right', 'go', ['halt'], f'go {B} go = R', '')
assert walker.verdict('', 5000) == 'open'                                  # endless, and no configuration comes twice

# ── Lesson 2 ────────────────────────────────────────────────────────────────
marked = [(a, b) for a in ('a', 'b', B) for b in (0, 1)]
assert len(list(product(marked, marked))) == 36
assert sum(2 ** k for k in range(6)) == 63
assert len([1 for _ in range(4) for _ in range(3) for _ in product('01', repeat=3)]) == 96
for w in words('ab', 8):
    assert of(spec('try-read-only')['machine']).verdict(w) == ('accept' if w.endswith('a') else 'reject')


def shapes(m, w):
    """Classes of prefixes for a machine that never writes: the table T_x of the proof."""
    t = {}
    for q in [None, *m.states]:
        state, h = (m.start, 0) if q is None else (q, len(w) - 1)
        seen = set()
        while True:
            if state in m.accept or state in m.reject:
                t[q] = 'halt ' + state
                break
            if h >= len(w):
                t[q] = state
                break
            if (state, h) in seen:
                t[q] = 'for ever'
                break
            seen.add((state, h))
            to, wr, mv = m.rules.get((state, w[h] if h >= 0 else B), ('no', '=', 'S'))
            state, h = to, h + {'L': -1, 'R': 1, 'S': 0}[mv]
            if state == 'no':
                t[q] = 'halt no'
                break
    return tuple(t.items())


# A machine that walks to the end and back three cells, only reading: finitely many tables, and equal tables mean equal futures.
back = TM('third from the end', 'go', ['yes'], f'go a,b go = R\ngo {B} one = L\none a,b two = L\ntwo a,b three = L\nthree a yes = S\nthree b no = S\none {B} no = S\ntwo {B} no = S\nthree {B} no = S', 'ab', reject=['no'])
tables = {}
for w in words('ab', 7):
    if w:
        tables.setdefault(shapes(back, w), []).append(w)
assert len(tables) == len({shapes(back, w) for w in words('ab', 5) if w}) <= (len(back.states) + 3) ** (len(back.states) + 1)
for group in tables.values():
    for z in words('ab', 3):
        assert len({back.verdict(w + z) for w in group}) == 1

for name in ('add-one', 'copy', 'palindrome', 'abc', 'unary-add'):         # two stacks, or a queue, do what the tape does
    m = figure(name)
    for w in words(m.sigma, 7 if len(m.sigma) == 2 else 5):
        if m.verdict(w, 2000) not in ('accept', 'reject'):
            continue                                                       # endless on inputs the machine is not made for
        want = (m.verdict(w) == 'accept', m.output(w))
        assert on_two_stacks(m, w) == want, (name, w)
        yes, tape = on_a_queue(m, w)
        assert yes == want[0] and (not yes or tape == want[1]), (name, w)


def two_counters_abc(w):
    x = y = 0
    if w != ''.join(sorted(w)):
        return False
    for c in w:
        if c == 'a':
            x += 1
        elif c == 'b':
            x, y = x - 1, y + 1
        else:
            y -= 1
        if x < 0 or y < 0:
            return False
    return x == y == 0


assert all(two_counters_abc(w) == is_abc(w) for w in words('abc', 9))

# ── Lesson 3 ────────────────────────────────────────────────────────────────
pairs = {(p, FLIP[p]) for p in PLACES}
assert all(p == 'REC' for p in PLACES if is_re(p) and is_re(FLIP[p]))      # both RE: recursive
assert pairs == {('REC', 'REC'), ('RE', 'CO'), ('CO', 'RE'), ('NONE', 'NONE')}
usual = ('union', 'intersection', 'complement', 'difference', 'concatenation', 'star')
assert all(closed('REC', op) for op in usual)
assert [op for op in usual if not closed('RE', op)] == ['complement', 'difference']
assert smallest('difference', 'RE', 'REC') == 'RE' and smallest('difference', 'REC', 'RE') is None
assert smallest('intersection', smallest('complement', 'CFL'), 'REC') == 'REC' and not closed('CFL', 'complement')
for c in CLASSES:                                                          # a regular partner changes nothing
    assert smallest('intersection', 'REG', c) == smallest('union', 'REG', c) == smallest('difference', c, 'REG') == c
assert [op for op in ('homomorphism', 'inverse_homomorphism') if closed('RE', op)] == ['homomorphism', 'inverse_homomorphism']
assert not closed('REC', 'homomorphism') and closed('REC', 'inverse_homomorphism')
assert all(closed('CSL', op) for op in usual) and not closed('CSL', 'homomorphism')
for w in words('01', 9):
    assert of(spec('try-decider')['machine']).verdict(w) == ('accept' if w.count('1') % 2 == 0 else 'reject')

# ── Lesson 4 ────────────────────────────────────────────────────────────────
abc = grammar('S -> aSBc | abc, cB -> Bc, bB -> bb')
assert grammar_type(abc) == 1
assert generated(abc, 12) == {'a' * n + 'b' * n + 'c' * n for n in range(1, 5)}
assert [derivation_length(abc, 'a' * n + 'b' * n + 'c' * n) for n in (1, 2, 3)] == [1, 4, 8]
mixed = grammar('S -> aA | ε, A -> Sb')
assert grammar_type(mixed) == 2 and generated(mixed, 10, slack=2) == {'a' * n + 'b' * n for n in range(6)}
assert [(k + 1) ** 2 - k ** 2 for k in (1, 2, 3)] == [3, 5, 7]
for n in range(1, 400):                                                    # marking off 1, 3, 5, … ends exactly at squares
    left, odd = n, 1
    while left > 0:
        left, odd = left - odd, odd + 2
    assert (left == 0) == (isqrt(n) ** 2 == n)
with open(os.path.join(os.path.dirname(__file__), '../../../../client/src/motion/turing/closureTable.ts'), encoding='utf-8') as f:
    assert f.read() == as_typescript(), 'run python3 content/gate-notes/_checks/toc/_closure.py --write'
print('the rules and examples of the four lessons hold')
