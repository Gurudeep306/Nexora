import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, amt = v[0], v[1]
MOD = 10**9 + 7
ways = [0] * (amt + 1)
ways[0] = 1                        # pay nothing
for c in v[2:2 + n]:               # coins outside: each combination counted once
    for x in range(c, amt + 1):    # upwards: reuse allowed
        ways[x] = (ways[x] + ways[x - c]) % MOD
print(ways[amt])
