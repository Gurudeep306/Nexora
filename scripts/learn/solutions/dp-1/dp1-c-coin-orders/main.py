import sys

MOD = 10 ** 9 + 7
v = list(map(int, sys.stdin.buffer.read().split()))
k, x = v[0], v[1]
coins = v[2:2 + k]
ways = [1] + [0] * x
for a in range(1, x + 1):              # amounts outside: any coin can be last
    t = 0
    for c in coins:
        if c <= a:
            t += ways[a - c]
    ways[a] = t % MOD
print(ways[x])
