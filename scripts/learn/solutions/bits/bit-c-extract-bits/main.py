import sys

data = list(map(int, sys.stdin.read().split()))
out = []
for k in range(data[0]):
    n, i, j = data[1 + 3 * k: 4 + 3 * k]
    out.append(str((n >> i) & ((1 << (j - i + 1)) - 1)))   # slide down, keep the block
print('\n'.join(out))
