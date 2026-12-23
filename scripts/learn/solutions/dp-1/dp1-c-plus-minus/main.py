import sys

MOD = 10 ** 9 + 7
v = list(map(int, sys.stdin.buffer.read().split()))
n, t = v[0], v[1]
a = v[2:2 + n]
S = sum(a)
if abs(t) > S or (S + t) % 2:
    print(0)
else:
    goal = (S + t) // 2                # the +-numbers must sum to this
    ways = [1] + [0] * goal
    for x in a:
        for s in range(goal, x - 1, -1):
            ways[s] = (ways[s] + ways[s - x]) % MOD
    print(ways[goal])
