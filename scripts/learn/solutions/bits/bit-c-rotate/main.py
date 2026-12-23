import sys

M = (1 << 32) - 1
data = sys.stdin.read().split()
t = int(data[0])
out = []
for i in range(t):
    x, k = int(data[1 + 2 * i]), int(data[2 + 2 * i]) % 32
    out.append(str(((x << k) | (x >> (32 - k))) & M))   # top k bits wrap to the bottom
print('\n'.join(out))
