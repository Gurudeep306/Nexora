import sys

v = list(map(int, sys.stdin.buffer.read().split()))
m = v[0]
moves = v[1:1 + m]
k = v[1 + m]
piles = v[2 + m:2 + m + k]
N = max(piles)
g = [0] * (N + 1)
for x in range(1, N + 1):
    seen = {g[x - s] for s in moves if s <= x}
    val = 0
    while val in seen:                      # mex: smallest value no move reaches
        val += 1
    g[x] = val
total = 0
for p in piles:
    total ^= g[p]
print('First' if total else 'Second')
