import sys

data = sys.stdin.read().split()
x, q = int(data[0]), int(data[1])
out = []
for k in range(q):
    op, i = data[2 + 2 * k], int(data[3 + 2 * k])
    m = 1 << i                      # only bit i
    if op == 'test':
        out.append(str(x >> i & 1))
        continue
    if op == 'set':
        x |= m
    elif op == 'clear':
        x &= ~m
    else:
        x ^= m
    out.append(str(x))
print('\n'.join(out))
