import sys

MOD = 10 ** 9 + 7
v = list(map(int, sys.stdin.buffer.read().split()))
n, t = v[0], v[1]
ways = [1] + [0] * t                   # the empty choice
for x in v[2:2 + n]:
    for s in range(t, x - 1, -1):      # without x + with x
        ways[s] = (ways[s] + ways[s - x]) % MOD
print(ways[t])
