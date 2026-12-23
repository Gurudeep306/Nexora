import sys

data = sys.stdin.read().split()
n, m0, m1 = int(data[0]), int(data[1]), int(data[2])
best = [[0] * (m1 + 1) for _ in range(m0 + 1)]
for s in data[3:3 + n]:
    z, o = s.count('0'), s.count('1')
    for a in range(m0, z - 1, -1):     # both downward: each string once
        row, src = best[a], best[a - z]
        for b in range(m1, o - 1, -1):
            if src[b - o] + 1 > row[b]:
                row[b] = src[b - o] + 1
print(best[m0][m1])
