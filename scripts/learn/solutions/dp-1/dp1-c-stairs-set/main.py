import sys

MOD = 10 ** 9 + 7
v = list(map(int, sys.stdin.read().split()))
n, k = v[0], v[1]
steps = v[2:2 + k]
ways = [0] * (n + 1)
ways[0] = 1
for i in range(1, n + 1):
    ways[i] = sum(ways[i - s] for s in steps if s <= i) % MOD   # last move was s
print(ways[n])
