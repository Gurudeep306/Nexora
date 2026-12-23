import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
e = []
for i in range(m):
    a, b, c = int(data[2 + 3 * i]), int(data[3 + 3 * i]), int(data[4 + 3 * i])
    e.append((b, a, c))  # arrow b -> a of weight c
d = [0] * (n + 1)
for _ in range(n):
    changed = False
    for b, a, c in e:
        if d[b] + c < d[a]:  # enforce x_a <= x_b + c
            d[a] = d[b] + c
            changed = True
    if not changed:
        lo = min(d[1:])
        print('YES')
        print(' '.join(str(x - lo) for x in d[1:]))
        break
else:
    print('NO')
