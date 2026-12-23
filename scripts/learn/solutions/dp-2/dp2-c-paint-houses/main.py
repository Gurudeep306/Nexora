import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
R, G, B = v[1], v[2], v[3]
for i in range(1, n):
    r, g, b = v[1 + 3 * i: 4 + 3 * i]
    R, G, B = r + min(G, B), g + min(R, B), b + min(R, G)   # a different colour before
print(min(R, G, B))
