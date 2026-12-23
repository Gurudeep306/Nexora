import sys

data = list(map(int, sys.stdin.read().split()))
t = data[0]
out = []
for k in range(t):
    n, m, i, j = data[1 + 4 * k: 5 + 4 * k]
    mask = ((1 << (j - i + 1)) - 1) << i      # ones on bits i..j
    out.append(str((n & ~mask) | (m << i)))   # clear the block, then fill it
print('\n'.join(out))
