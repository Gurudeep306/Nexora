import sys

MOD = 10 ** 9 + 7
v = list(map(int, sys.stdin.buffer.read().split()))
q, ns = v[0], v[1:]
top = max(ns)
ways = [0] * (top + 1)
ways[0] = 1
for i in range(1, top + 1):
    ways[i] = (ways[i - 1] + (ways[i - 2] if i >= 2 else 0) + (ways[i - 3] if i >= 3 else 0)) % MOD
print('\n'.join(str(ways[x]) for x in ns))    # each answer is one lookup
