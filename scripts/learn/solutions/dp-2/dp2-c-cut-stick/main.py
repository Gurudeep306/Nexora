import sys

v = list(map(int, sys.stdin.read().split()))
L, m = v[0], v[1]
p = sorted([0, L] + v[2:2 + m])
k = m + 2
C = [[0] * k for _ in range(k)]
for gap in range(2, k):
    for i in range(k - gap):
        j = i + gap
        Ci = C[i]
        Ci[j] = min(Ci[x] + C[x][j] for x in range(i + 1, j)) + p[j] - p[i]   # first cut at x
print(C[0][k - 1])
