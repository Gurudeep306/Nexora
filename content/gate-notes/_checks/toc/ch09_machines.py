"""Chapter 9: every machine the figures show, compared with its description on all short strings."""
from _lib09 import *

for w in words('01', 9):
    v = figure('trace').verdict(w, 400)
    assert v == ('loop' if '10' in w else 'accept'), (w, v)

A, F, C = (of(m['machine'], m['name']) for m in spec('three-machines')['machines'])
for w in words('01', 9):
    yes = '1' in w
    assert A.verdict(w) == ('accept' if yes else 'reject')
    assert F.verdict(w, 300) == ('accept' if yes else 'open')
    assert C.verdict(w) == ('accept' if yes else 'loop'), w

ABC, PAL, ADD1, COPY = (figure(n) for n in ('abc', 'palindrome', 'add-one', 'copy'))
for w in words('abc', 9):
    assert ABC.verdict(w) == ('accept' if is_abc(w) else 'reject'), w
for w in words('ab', 10):
    assert PAL.verdict(w) == ('accept' if w == w[::-1] else 'reject'), w
for w in words('01', 9):
    if w:
        n = len(w)
        assert ADD1.output(w) == format(int(w, 2) + 1, f'0{n}b')
        assert figure('try-minus').output(w) == format((int(w, 2) - 1) % 2 ** n, f'0{n}b')
        assert figure('try-flip').output(w) == w.translate(str.maketrans('01', '10'))
for n in range(12):
    assert COPY.output('1' * n + '0') == '1' * n + '0' + '1' * n, n
print('all figure machines agree with their descriptions: strings to length 9 (palindromes 10), step limit 10,000')
