import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n = v[0]
p = [(v[1 + 2 * i], v[2 + 2 * i]) for i in range(n)]
p.sort(key=lambda x: (-x[0], x[1]))   # tallest first
q = []
for h, k in p:
    q.insert(k, (h, k))        # k taller people are in front
print('\n'.join(f"{h} {k}" for h, k in q))
