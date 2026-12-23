import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
e = [(int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])) for i in range(m)]
d = [0] * (n + 1)  # a virtual node points to everyone with weight 0
ans = 'YES'
for _ in range(n):
    changed = False
    for u, v, w in e:
        if d[u] + w < d[v]:
            d[v] = d[u] + w
            changed = True
    if not changed:
        ans = 'NO'
        break
print(ans)  # YES: round n still improved something
