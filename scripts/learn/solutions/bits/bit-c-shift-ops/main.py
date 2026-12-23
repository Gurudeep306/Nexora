import sys

data = sys.stdin.read().split()
t = int(data[0])
out = []
for i in range(t):
    x, k = int(data[1 + 2 * i]), int(data[2 + 2 * i])
    out.append(f'{x << k} {x >> k}')
print('\n'.join(out))
