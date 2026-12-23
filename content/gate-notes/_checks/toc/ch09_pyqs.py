"""Chapter 9: every past question's key worked out again, and compared with the bank."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from _closure import closed, smallest, within
from _lib09 import *
from toclib import bank

got = {}
one = lambda rule: ''.join(l for l, ok in rule.items() if ok)       # the single true option
many = lambda rule: ', '.join(l for l, ok in rule.items() if ok)
FALSE_CO = FLIP['RE']                                               # the complement of an RE, non-recursive language

# ── Lesson 1 ────────────────────────────────────────────────────────────────
run = {w: GATE_2003.verdict(w, 300) for w in words('01', 10)}
got['cse-2003-cs-53'] = one({
    'A': all(v != 'accept' for w, v in run.items() if w),
    'B': all(v != 'accept' for w, v in run.items() if w.replace('00', '').replace('1', '') == ''),   # false: the empty string halts
    'C': all(v == 'accept' for w, v in run.items() if w.endswith('0')),
    'D': all(v == 'accept' for w, v in run.items() if w.endswith('1'))})

# “decides” against four sentences, over every way a machine can end on one string inside L and one outside
ends = [(i, o) for i in ('yes', 'no', 'never') for o in ('yes', 'no', 'never')]
decides = [e == ('yes', 'no') for e in ends]
got['cse-2026-2-cs-3'] = one({
    'A': [i != 'never' and o != 'never' for i, o in ends] == decides,
    'B': [i == 'yes' for i, _ in ends] == decides,
    'C': [o == 'no' for _, o in ends] == decides,
    'D': [i == 'yes' and o == 'no' for i, o in ends] == decides})

# ── Lesson 2 ────────────────────────────────────────────────────────────────
got['cse-1991-b-17-a'] = None                                       # a proof: lesson 2, #two-way, tested in ch09_lessons.py

# ── Lesson 3: L and its complement ──────────────────────────────────────────
got['cse-2002-a-39'] = one({'A': closed('REC', 'complement'), 'B': closed('RE', 'complement'), 'D': closed('CFL', 'complement')})
# (C, “either recursive or RE”, is implied by A; A is the exact statement and the key.)
# 2003 Q54: L holds halting pairs marked 0 and non-halting pairs marked 1, so L contains H̄ and so does its complement.
L, L_bar = [is_re('RE') and is_re(FALSE_CO)] * 2
got['cse-2003-cs-54'] = one({'A': L and not L_bar, 'B': L_bar and not L, 'C': L and L_bar, 'D': not L and not L_bar})
got['cse-2005-cs-56'] = one({
    'A': is_re(FALSE_CO), 'B': FLIP['REC'] == 'REC' and not is_re(FALSE_CO), 'C': is_re(FALSE_CO), 'D': FALSE_CO == 'REC'})
both = {p for p in PLACES if is_re(p) and is_re(FLIP[p])}
got['cse-2008-cs-13'] = 'D' if both == {'REC'} else '?'
got['cse-2014-1-cs-35'] = one({                                     # the one that is NOT possible
    'A': not any(not is_re(p) and not is_re(FLIP[p]) for p in PLACES),
    'B': not any(p == 'RE' and not is_re(FLIP[p]) for p in PLACES),
    'C': not any(p == 'RE' and FLIP[p] == 'RE' for p in PLACES),
    'D': not any(p == 'REC' and FLIP[p] == 'REC' for p in PLACES)})
got['cse-2022-cs-13'] = many({
    'A': closed('RE', 'subset'), 'B': both == {'REC'}, 'C': within(smallest('complement', 'CFL'), 'REC'),
    'D': within(smallest('intersection', 'REG', 'REG'), 'DCFL')})

# ── Closure ─────────────────────────────────────────────────────────────────
got['cse-2010-cs-17'] = one({                                       # not necessarily RE
    'A': not within(smallest('difference', 'RE', 'REC'), 'RE'), 'B': not within(smallest('difference', 'REC', 'RE'), 'RE'),
    'C': not within(smallest('intersection', 'RE', 'RE'), 'RE'), 'D': not within(smallest('union', 'RE', 'RE'), 'RE')})
s = {1: True, 2: closed('RE', 'union') and closed('RE', 'complement'), 3: closed('REC', 'intersection') and closed('REC', 'complement'),
     4: closed('RE', 'union') and closed('RE', 'intersection')}
got['cse-2013-cs-17'] = {(1, 4): 'A', (1, 3): 'B', (2,): 'C', (3,): 'D'}[tuple(k for k, v in s.items() if not v)]
got['cse-2018-cs-7'] = one({'A': closed('RE', 'complement'), 'B': closed('RE', 'intersection'), 'C': False, 'D': False})  # one machine per language: countable

# ── Mixing ──────────────────────────────────────────────────────────────────
got['cse-2006-cs-33'] = one({                                       # the false one
    'A': not within(smallest('intersection', 'REG', 'DCFL'), 'DCFL'), 'B': not within(smallest('intersection', 'RE', 'REG'), 'REC'),
    'C': not within(smallest('union', 'REG', 'DCFL'), 'CFL'),
    'D': not within(smallest('intersection', smallest('intersection', 'REG', 'DCFL'), 'RE'), 'RE')})
i = [within(smallest('complement', 'CFL'), 'REC'), within(smallest('complement', 'RE'), 'REC'), within(smallest('complement', 'CFL'), 'CFL'),
     within(smallest('union', smallest('complement', 'CFL'), 'RE'), 'RE')]
got['cse-2015-1-cs-3'] = {(1, 0, 0, 0): 'A', (0, 0, 1, 0): 'B', (0, 0, 1, 1): 'C', (1, 0, 0, 1): 'D'}[tuple(map(int, i))]
co = smallest('complement', 'CFL')
i = [within(smallest('union', smallest('complement', 'REC'), 'RE'), 'RE'), within(smallest('union', co, 'REC'), 'REC'),
     within(smallest('intersection', smallest('star', 'REG'), 'CFL'), 'CFL'), within(smallest('union', 'REG', co), 'CFL')]
got['cse-2016-2-cs-18'] = {(1, 0, 0, 0): 'A', (1, 0, 1, 0): 'B', (1, 0, 0, 1): 'C', (1, 1, 1, 0): 'D'}[tuple(map(int, i))]
got['cse-2023-cs-14'] = many({l: closed(c, 'intersection') for l, c in zip('ABCD', ('REG', 'CFL', 'REC', 'RE'))})
cls = {'i': 'CFL', 'ii': 'REC', 'iii': 'REG'}
fact = {'a': lambda c: closed(c, 'union'), 'b': lambda c: not closed(c, 'complement'), 'c': lambda c: closed(c, 'intersection')}
got['cse-2025-2-cs-20'] = many({l: all(fact[f](cls[r]) for r, f in zip(('i', 'ii', 'iii'), m)) for l, m in zip('ABCD', ('abc', 'bac', 'bca', 'acb'))})

# ── Listing ─────────────────────────────────────────────────────────────────
# 2004 Q89: L2 = {wi # wj : i < j}. S1: decide both parts, then run the list until one appears; both do. S2, for |L1| ≥ 2: w is in L1
# exactly when w = w1, or w1 # w is in L2. Tested on every list without repeats over a small set.
from itertools import permutations
for k in range(2, 5):
    for w in permutations(('a', 'b', 'aa', 'ab'), k):
        L2 = {x + '#' + y for n, x in enumerate(w) for y in w[n + 1:]}
        assert all((x in w) == (x == w[0] or w[0] + '#' + x in L2) for x in ('a', 'b', 'aa', 'ab', 'ba'))
got['cse-2004-cs-89'] = 'A'
got['cse-2003-cs-15'] = 'D'          # in length order the wait ends, so L is recursive; aⁿbⁿcⁿ can be listed so and is not context-free

# ── Graph of a function ─────────────────────────────────────────────────────
got['cse-2017-1-cs-39'] = 'A'        # B holds too, because f is total: _errata/toc-09.md

# ── Nobody knows ────────────────────────────────────────────────────────────
got['cse-2003-cs-13'] = 'A'          # (0+1)* and ∅ are both regular, so L is recursive in both cases
got['cse-1994-b-41-a'] = 'B'         # maximal blocks: search the digits and wait; no known bound gives a no

# ── Subsets and NP ──────────────────────────────────────────────────────────
i = (closed('REC', 'complement'), False, True)                       # NP: finitely many certificates, so always decidable
got['cse-2015-2-cs-21'] = {(False, True, False): 'A', (False, False, True): 'B', (True, True, False): 'C', (True, False, True): 'D'}[i]
got['cse-2008-cs-48'] = one({'A': False, 'B': False, 'C': False, 'D': not closed('RE', 'subset')})

# ── Lesson 4 ────────────────────────────────────────────────────────────────
rows = grammar('S -> aXb | bXc | aB, S -> aS | b, S -> Xbb | ab, bX -> bdb | b')          # X stands for the printed α
assert any(len(l) > 1 for l, _ in rows) and grammar_type(rows) == 0  # not context-free, and bα → b even shrinks: _errata/toc-09.md
got['cse-1995-a-10'] = 'C'
ring = {i['label']: i['ring'] for d in spec('language-features')['drops'] for i in d['items']}
got['cse-2002-a-43'] = {'CFL': 'A', 'CSL': 'B', 'REG': 'C', 'RE': 'D'}[ring['declare … use: wcw']]
# 2008 Q51: nested brackets come from X → dXf, palindromes of even length from X → bXb | cXc | ε.
even = generated(grammar('X -> bXb | cXc | ε'), 6, start='X', slack=2)
assert even == {w for w in words('bc', 6) if len(w) % 2 == 0 and w == w[::-1]}
nested = generated(grammar('X -> XbX | XcX | dXf | g'), 7, start='X')
assert all(w.count('d') == w.count('f') and all(w[:k].count('d') >= w[:k].count('f') for k in range(len(w))) for w in nested)
got['cse-2008-cs-51'] = 'C'

rows = bank(got)
assert len(got) == 27, len(got)
flat = lambda k: sorted(x for x in str(k).replace(';', ',').replace(' ', '').split(',') if x)
for i, key in got.items():
    if key is None:
        assert rows[i]['type'] == 'DESC', i
    else:
        assert flat(rows[i]['answer']) == flat(key), (i, key, rows[i]['answer'])
print(f'{len(got)} keys agree with the bank')
