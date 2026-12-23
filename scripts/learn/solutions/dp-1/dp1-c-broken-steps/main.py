import sys

MOD = 10 ** 9 + 7
v = list(map(int, sys.stdin.read().split()))
n, m = v[0], v[1]
broken = [False] * (n + 1)
for b in v[2:2 + m]:
    broken[b] = True
ways = [0] * (n + 1)
ways[0] = 1
for i in range(1, n + 1):
    if not broken[i]:                  # a broken step keeps 0 routes
        ways[i] = (ways[i - 1] + (ways[i - 2] if i >= 2 else 0)) % MOD
print(ways[n])
