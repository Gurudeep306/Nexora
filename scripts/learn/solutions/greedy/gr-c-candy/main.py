import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
r = v[1:1 + n]
c = [1] * n
for i in range(1, n):
    if r[i] > r[i - 1]:        # left rule
        c[i] = c[i - 1] + 1
for i in range(n - 2, -1, -1):
    if r[i] > r[i + 1]:        # right rule
        c[i] = max(c[i], c[i + 1] + 1)
print(sum(c))
