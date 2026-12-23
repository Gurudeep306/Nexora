import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
edges = set()
p = 2
for _ in range(m):
    u, v = int(data[p]), int(data[p + 1])
    p += 2
    if u > v:
        u, v = v, u
    edges.add((u, v))  # one key per unordered pair
q = int(data[p])
p += 1
out = []
for _ in range(q):
    u, v = int(data[p]), int(data[p + 1])
    p += 2
    if u > v:
        u, v = v, u
    out.append('YES' if (u, v) in edges else 'NO')
print('\n'.join(out))
