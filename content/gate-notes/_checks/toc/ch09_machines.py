"""Chapter 9: every machine is compared with its description on all short strings."""
from _lib09 import *

for w in words('01', 9):
    v = GATE_2003.verdict(w, 500)
    assert v == ('accept' if w == '' else 'loop'), (w, v)
print('GATE 2003 machine: halts only on ε, all strings to length 9')

for w in words('01', 9):
    yes = '1' in w
    assert HAS1_DECIDES.verdict(w) == ('accept' if yes else 'reject')
    assert HAS1_RUNS_OFF.verdict(w, 300) == ('accept' if yes else 'open')
    assert HAS1_BOUNCES.verdict(w) == ('accept' if yes else 'loop'), w
print('three machines for "contains a 1": agree, all strings to length 9')

for w in words('abc', 9):
    assert (ABC.verdict(w) == 'accept') == is_abc(w), w
    assert ABC.verdict(w) in ('accept', 'reject')
for w in words('ab', 10):
    assert (PAL.verdict(w) == 'accept') == (w == w[::-1]), w
    assert PAL.verdict(w) in ('accept', 'reject')
for n in range(600):
    assert int(ADD1.output(format(n, 'b')), 2) == n + 1
for n in range(12):
    assert COPY.output('1' * n + '0') == '1' * n + '0' + '1' * n, n
print('aⁿbⁿcⁿ (to 9), palindromes (to 10), add one (to 599), copy (to 11): all correct')
