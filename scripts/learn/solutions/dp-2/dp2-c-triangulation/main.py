import sys

v = list(map(int, sys.stdin.read().split()))
n, a = v[0], v[1:]
D = [[0] * n for _ in range(n)]
for gap in range(2, n):
    for i in range(n - gap):
        j = i + gap
        w = a[i] * a[j]
        Di = D[i]
        Di[j] = min(Di[k] + D[k][j] + w * a[k] for k in range(i + 1, j))   # triangle (i, k, j)
print(D[0][n - 1])
