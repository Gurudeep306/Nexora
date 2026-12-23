import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, c = v[0], v[1:]
a = b = 0                              # best[i - 2], best[i - 1]
for i in range(2, n + 1):
    a, b = b, min(b + c[i - 1], a + c[i - 2])
print(b)
