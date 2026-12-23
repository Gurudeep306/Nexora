import sys

v = list(map(int, sys.stdin.buffer.read().split()))
q = v[0]
out = []
for k in range(q):
    x, y = v[1 + 2 * k], v[2 + 2 * k]
    ops = 0
    while y > x:                       # walk back from Y
        y = y // 2 if y % 2 == 0 else y + 1
        ops += 1
    out.append(ops + x - y)
print('\n'.join(map(str, out)))
