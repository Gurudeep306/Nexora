import sys

v = list(map(int, sys.stdin.read().split()))
n, a = v[0], v[1:]
pre = [0]
for x in a:
    pre.append(pre[-1] + x)
C = [[0] * n for _ in range(n)]
for length in range(2, n + 1):
    for i in range(n - length + 1):
        j = i + length - 1
        Ci = C[i]
        best = min(Ci[k] + C[k + 1][j] for k in range(i, j))   # last merge at k
        Ci[j] = best + pre[j + 1] - pre[i]                     # costs the whole range
print(C[0][n - 1])
