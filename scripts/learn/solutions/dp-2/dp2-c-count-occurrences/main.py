import sys

MOD = 10 ** 9 + 7
s, t = sys.stdin.read().split()
m = len(t)
where = {}
for j in range(m, 0, -1):                      # positions of each letter, downward
    where.setdefault(t[j - 1], []).append(j)
ways = [1] + [0] * m
for c in s:
    for j in where.get(c, ()):
        ways[j] = (ways[j] + ways[j - 1]) % MOD
print(ways[m])
