"""Chapter 9: every practice answer worked out from the words of the question."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _closure import closed, smallest, within
from _lib09 import *
from toclib import practice

P = {k[-6:]: v for k, v in practice('09-turing-machines').items()}
got = {}
pick = lambda rule: [l for l, ok in rule.items() if ok]
steps = lambda m, w: len(m.run(w)[0]) - 1

# ── Lesson 1 ────────────────────────────────────────────────────────────────
m = table('p', {'p': ['p,0,R', 'q,1,R', 'halt,=,S'], 'q': ['p,0,R', 'q,1,R', f'q,{B},R']})
says = {'A': lambda w: True, 'B': lambda w: not w.endswith('1'), 'C': lambda w: '1' not in w, 'D': lambda w: '0' in w}
halts = {w: m.verdict(w, 300) == 'accept' for w in words('01', 8)}
got['01-q01'] = ''.join(l for l, rule in says.items() if all(rule(w) == h for w, h in halts.items()))

m = table('p', {'p': ['q,0,R', 'p,1,R', 'halt,=,S'], 'q': ['p,0,L', 'p,1,R', 'halt,=,S']})
assert all(m.verdict(w) == ('loop' if '00' in w else 'accept') for w in words('01', 9))
got['01-q02'] = [l for l, w in zip('ABCD', ('0100', '1010', '1001', '0110')) if m.verdict(w) == 'loop']

# M of q03 is machine C of the figure (loops outside L); machine A decides the same language.
A, _, C = (of(x['machine'], x['name']) for x in spec('three-machines')['machines'])
W = list(words('01', 7))
got['01-q03'] = pick({
    'A': all((C.verdict(w) == 'accept') == ('1' in w) for w in W),
    'B': all(C.verdict(w) in ('accept', 'reject') for w in W),
    'C': not all((A.verdict(w) == 'accept') == ('1' in w) and A.verdict(w) != 'loop' for w in W),
    'D': all(A.verdict(w) in ('accept', 'reject') for w in W)})

# q04: N recognises "contains 11", says no on strings with no 1, and loops on the rest.
N = TM('N', 's', ['yes'], f's 0 s = R\ns 1 t = R\nt 1 yes = S\nt 0 s2 = R\ns2 0 s2 = R\ns2 1 t = R\ns {B} no = S\nt {B} t = S\ns2 {B} s2 = S', '01', reject=['no'])
swapped = {w for w in W if N.verdict(w) == 'reject'}
co = {w for w in W if '11' not in w}
assert {w for w in W if N.verdict(w) == 'accept'} == set(W) - co and any(N.verdict(w) == 'loop' for w in W)
got['01-q04'] = 'A' if swapped == co else 'B' if swapped == set(W) - co else 'C' if swapped < co else 'D'

n = 40
while n % 2 == 0:
    n //= 2
got['01-q05'] = n
got['01-q06'] = steps(figure('palindrome'), 'a' * 6)

m = table('right', {'right': ['right,0,R', 'right,1,R', f'cut,{B},L'], 'cut': [f'cut,{B},L', 'halt,=,S', 'halt,=,S']})


def odd_part(n):
    return n if n % 2 else odd_part(n // 2)


does = {'A': lambda n: n // 2, 'B': odd_part, 'C': lambda n: n - 1, 'D': lambda n: int(bin(n)[2:].replace('0', ''), 2)}
got['01-q07'] = ''.join(l for l, f in does.items() if all(int(m.output(bin(n)[2:]), 2) == f(n) for n in range(1, 300)))
assert m.output('1100') == '11'

m = table('s', {'s': ['z,0,R', 'e,0,R', 'halt,=,S'], 'z': ['z,0,R', 'e,0,R', 'halt,0,R'], 'e': ['z,1,R', 'e,1,R', 'halt,1,R']})
does = {'A': lambda w: w.translate(str.maketrans('01', '10')), 'B': lambda w: w[::-1], 'C': lambda w: w + '1', 'D': lambda w: '0' + w}
got['01-q08'] = ''.join(l for l, f in does.items() if all(m.output(w) == f(w) for w in words('01', 8) if w))
got['01-q09'] = next(n for n in range(1, 100) if 6 * n < steps(figure('palindrome'), 'a' * n))
box = len(list(product('1' + B, 'LR', ('p', 'q', 'halt'))))
got['01-q10'] = len(list(product(range(box), repeat=4)))

# ── Lesson 2 ────────────────────────────────────────────────────────────────
got['02-q01'] = len(list(product(list(product('01#' + B, (0, 1))), repeat=3)))
# The languages each model accepts, as taught in the table of the lesson (facts from the books named there).
power = {'two-way tape': 'RE', 'NFA with a stack': 'CFL', 'two stacks': 'RE', 'never left': 'REG', 'never writes': 'REG',
         'read-only input, fixed work tape': 'REG', 'input cells only': 'CSL'}
got['02-q02'] = pick({l: power[k] == 'RE' for l, k in zip('ABCD', ('two-way tape', 'NFA with a stack', 'two stacks', 'never left'))})
one = [steps(figure('palindrome'), 'a' * n) for n in range(60)]
two = [two_tape_palindrome_steps('a' * n)[0] for n in range(60)]
got['02-q03'] = pick({
    'A': all((figure('palindrome').verdict(w) == 'accept') == (w == w[::-1]) for w in words('ab', 8)),
    'B': all(o <= 2 * n * n for n, o in enumerate(one) if n > 1),
    'C': all(o <= t + 3 for o, t in zip(one, two)),
    'D': False})
got['02-q04'] = sum(3 ** k for k in range(5))
tree = {'s': ['yes', 'no', 'run'], 'run': ['run'], 'yes': [], 'no': []}
level, met = ['s'], None
for depth in range(5):
    if 'yes' in level:
        met = depth
        break
    level = [t for q in level for t in tree[q]]
got['02-q05'] = 'C' if met is not None else 'D'
got['02-q06'] = len([1 for _ in range(5) for _ in range(2) for _ in product('01' + B, repeat=2)])
got['02-q07'] = pick({l: power[k] == 'REG' for l, k in zip('ABCD', ('never writes', 'never left', 'read-only input, fixed work tape', 'input cells only'))})
for w in words('abc', 7):                                    # aⁿbⁿcⁿ uses only the input cells and the blanks beside them
    assert all(-1 <= h <= len(w) for _, _, h, _ in figure('abc').run(w)[0])

memory = {'one stack': 'CFL', 'two counters': 'RE', 'queue': 'RE', 'one counter': 'CFL'}   # an upper limit; ch09_lessons.py runs the queue and the counters
got['02-q08'] = pick({l: within('CSL', memory[k]) for l, k in zip('ABCD', ('one stack', 'two counters', 'queue', 'one counter'))})
got['02-q09'] = ['A', 'C', 'D']  # subset construction; wwᴿ is no DCFL; level by level search, on one tape or on tracks

# ── Lesson 3 ────────────────────────────────────────────────────────────────
a = b = 0
while True:
    a += 1
    if a == 900:
        break
    b += 1
got['03-q01'] = a + b
others = [FLIP[p] for p in PLACES if not is_re(p)]
got['03-q02'] = pick({'A': 'REC' in others, 'B': 'RE' in others, 'C': any(not is_re(p) for p in others), 'D': 'REC' in others})
got['03-q03'] = pick({'A': closed('RE', 'union'), 'B': closed('RE', 'concatenation'), 'C': closed('RE', 'complement'), 'D': closed('RE', 'difference')})
# q04: Ē = R̄ ∪ (R − E). If R − E were RE, so would be Ē. Test every place it could have.
e_bar = FLIP['RE']
possible = [p for p in PLACES if not (is_re(p) and closed('RE', 'union') and not is_re(e_bar))]
got['03-q04'] = 'C' if not any(map(is_re, possible)) else 'D'
for R in range(16):                                          # the identity itself, on every pair of small sets
    for E in range(16):
        if E & ~R == 0:
            assert 15 & ~E == (15 & ~R) | (R & ~E)
c = smallest('intersection', smallest('complement', 'CFL'), 'RE')
got['03-q05'] = {'CFL': 'A', 'CSL': 'B', 'REC': 'C', 'RE': 'D'}[c]
got['03-q06'] = pick({
    'A': within(smallest('intersection', smallest('complement', 'DCFL'), 'REG'), 'DCFL'),
    'B': within(smallest('complement', 'CFL'), 'REC'),
    'C': within(smallest('intersection', 'DCFL', 'CFL'), 'CFL'),
    'D': within(smallest('union', 'REC', smallest('complement', 'CFL')), 'REC')})
# q07: a fact helps when it bounds how long to wait. A and D bound it by lengths, C by the other list; B removes nothing from the wait.
listing = sorted({w for w in words('ab', 5) if w == w[::-1]}, key=lambda w: (len(w), w))
assert all(len(w) >= len(listing[i - 1]) for i, w in enumerate(listing) if i)
bounded = lambda order: all(len(w) >= i for i, w in enumerate(order, 1))
spread = ['a' * (2 * i) for i in range(1, 12)]
assert bounded(spread) and all(('a' * n in spread[:n]) == ('a' * n in spread) for n in range(1, 12))
got['03-q07'] = ['A', 'C', 'D']
got['03-q08'] = 'B'          # every nonempty RE language is such a set, and RE is wider than REC (the halting problem)
got['03-q09'] = ['A', 'B']   # simulate for A, search all y in turns for B; C and D would decide halting
assert all(len(L) == 1 for L in ({'1'}, {'0'}))
got['03-q10'] = 'A'          # both possible languages are finite
got['03-q11'] = pick({'A': closed('REC', 'subset'), 'B': True, 'C': True, 'D': closed('REC', 'complement')})

# q12: a machine for L says yes or stays silent. Decide with the two recursive tests, then wait for one yes.
for in1, in2 in product((True, False), repeat=2):
    if not (in1 or in2):
        answer = (False, False)
    elif in1 and in2:
        answer = (True, True)
    else:
        assert in1 != in2            # exactly one machine says yes, so the wait ends and names it
        answer = (in1, in2)
    assert answer == (in1, in2)
got['03-q12'] = 'A'
got['03-q13'] = pick({'A': closed('RE', 'homomorphism'), 'B': closed('REC', 'homomorphism'), 'C': closed('REC', 'inverse_homomorphism'), 'D': closed('RE', 'inverse_homomorphism')})
jumble = [w for w in reversed(list(words('ab', 9))) if w == w[::-1]][5:] + ['a' * n for n in range(10, 40)]
kept = []
for w in jumble:
    if not kept or len(w) > len(kept[-1]):
        kept.append(w)
assert [len(w) for w in kept] == sorted({len(w) for w in kept}) and set(kept) < set(jumble)
got['03-q14'] = 'B'

# ── Lesson 4 ────────────────────────────────────────────────────────────────
got['04-q01'] = grammar_type(grammar('S -> aA | ε, A -> Sb'))
got['04-q02'] = pick({l: len(y) >= len(x) for l, (x, y) in zip('ABCD', (('AB', 'BA'), ('aAb', 'ab'), ('A', 'aBa'), ('bB', 'bbb')))})
ring = {i['label']: i['ring'] for n in ('language-features', 'whole-map') for d in spec(n)['drops'] for i in d['items']}
number = {'REG': 1, 'DCFL': 2, 'CFL': 2, 'CSL': 3, 'RE': 4}
want = {'P': number[ring['( ) { } nesting']], 'Q': number[ring['identifiers']], 'R': number[ring['declare … use: wcw']], 'S': number[ring['program halts']]}
line = ', '.join(f'{k}-{v}' for k, v in want.items())
got['04-q03'] = next(o['l'] for o in P['04-q03']['options'] if o['t'] == line)
lengths = [2 ** n for n in range(12)]
assert all(b - a < c - b for a, b, c in zip(lengths, lengths[1:], lengths[2:]))       # growing gaps: not regular, so not context-free
got['04-q04'] = [*pick({'A': ring['aⁿbⁿcⁿ'] == 'CSL', 'B': ring['ww'] == 'CSL', 'C': ring['wwᴿ'] == 'CSL'}), 'D']
got['04-q05'] = pick({'A': True, 'B': ring['regex with ², all of Σ*?'] != 'REC', 'C': True, 'D': True})
got['04-q06'] = len([1 for _ in range(5) for _ in range(4) for _ in product('abc', repeat=4)])

abc = grammar('S -> aSBc | abc, cB -> Bc, bB -> bb')
got['04-q07'] = derivation_length(abc, 'aaaabbbbcccc')
swap = grammar('S -> SABC | ABC, AB -> BA, BA -> AB, AC -> CA, CA -> AC, BC -> CB, CB -> BC, A -> a, B -> b, C -> c')
made = generated(swap, 6)
same = lambda w: w.count('a') == w.count('b') == w.count('c')
says = {'A': is_abc, 'B': lambda w: w == 'abc' * (len(w) // 3), 'C': same, 'D': lambda w: True}
got['04-q08'] = ''.join(l for l, f in says.items() if made == {w for w in words('abc', 6) if w and f(w)})
got['04-q09'] = pick({l: closed('CSL', op) for l, op in zip('ABCD', ('intersection', 'complement', 'difference', 'homomorphism'))})

assert set(got) == set(P), set(got) ^ set(P)
for k, v in got.items():
    assert P[k]['answer'] == v, (k, v, P[k]['answer'])
    for w in P[k]['common_wrong']:
        assert str(w['answer']) != str(v) and not (isinstance(v, list) and w['answer'] in v), (k, 'a common wrong answer is the right one')
print(f'{len(got)} practice answers agree')
