import sys

v = list(map(int, sys.stdin.read().split()))
n = v[0]
a = [1] + v[1:1 + n] + [1]                     # walls worth 1 at both ends
B = [[0] * (n + 2) for _ in range(n + 2)]
for length in range(1, n + 1):
    for i in range(1, n - length + 2):
        j = i + length - 1
        w = a[i - 1] * a[j + 1]
        Bi = B[i]
        Bi[j] = max(Bi[k - 1] + w * a[k] + B[k + 1][j] for k in range(i, j + 1))   # k goes last
print(B[1][n])
