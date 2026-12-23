import sys

MOD = 10 ** 9 + 7
v = list(map(int, sys.stdin.buffer.read().split()))
k, x = v[0], v[1]
ways = [1] + [0] * x
for c in v[2:2 + k]:                   # coins outside: each combination once
    for a in range(c, x + 1):
        ways[a] = (ways[a] + ways[a - c]) % MOD
print(ways[x])
