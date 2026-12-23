import sys

v = list(map(int, sys.stdin.buffer.read().split()))
k, piles = v[0], v[1:1 + v[0]]
N = max(piles)
g = [0] * (N + 1)
for x in range(3, N + 1):
    seen = {g[a] ^ g[x - a] for a in range(1, (x + 1) // 2)}   # split into a and x - a, a < x - a
    val = 0
    while val in seen:                                         # mex
        val += 1
    g[x] = val
total = 0
for p in piles:
    total ^= g[p]
print('First' if total else 'Second')
