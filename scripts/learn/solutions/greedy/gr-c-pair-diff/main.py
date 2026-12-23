import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
a = sorted(v[1:1 + n])
b = sorted(v[1 + n:1 + 2 * n])
print(sum(abs(x - y) for x, y in zip(a, b)))   # i-th with i-th: no crossings
