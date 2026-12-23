import sys

v = list(map(int, sys.stdin.read().split()))
n, f = v[0], v[1:]
pre = [0]
for x in f:
    pre.append(pre[-1] + x)
C = [[0] * (n + 1) for _ in range(n + 1)]       # keys i..j-1
for length in range(1, n + 1):
    for i in range(n - length + 1):
        j = i + length
        Ci = C[i]
        Ci[j] = min(Ci[r] + C[r + 1][j] for r in range(i, j)) + pre[j] - pre[i]   # root r
print(C[0][n])
