import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
p = sorted(((v[1 + 2 * i], v[2 + 2 * i]) for i in range(2 * n)), key=lambda x: x[0] - x[1])
print(sum(a for a, _ in p[:n]) + sum(b for _, b in p[n:]))   # cheapest switches go to A
