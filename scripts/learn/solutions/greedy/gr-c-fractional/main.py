import sys
from math import gcd
from functools import cmp_to_key

v = list(map(int, sys.stdin.buffer.read().split()))
n, W = v[0], v[1]
it = [(v[2 + 2 * i], v[3 + 2 * i]) for i in range(n)]   # (weight, value)
it.sort(key=cmp_to_key(lambda a, b: b[1] * a[0] - a[1] * b[0]))   # higher value per kilo first
S, p, q = 0, 0, 1
for w, val in it:
    if w <= W:                 # take it whole
        S += val
        W -= w
        continue
    if W > 0:                  # cut the last item to fit
        p, q = val * W, w
    break
num = S * q + p
g = gcd(num, q)
num, q = num // g, q // g
print(num if q == 1 else f"{num}/{q}")
