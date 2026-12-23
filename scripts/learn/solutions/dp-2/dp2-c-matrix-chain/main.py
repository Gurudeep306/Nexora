import sys

v = list(map(int, sys.stdin.read().split()))
n, d = v[0], v[1:]
C = [[0] * (n + 2) for _ in range(n + 2)]
for length in range(2, n + 1):
    for i in range(1, n - length + 2):
        j = i + length - 1
        Ci, di, dj = C[i], d[i - 1], d[j]
        C[i][j] = min(Ci[k] + C[k + 1][j] + di * d[k] * dj for k in range(i, j))   # last product
print(C[1][n])
