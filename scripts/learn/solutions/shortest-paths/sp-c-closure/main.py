import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
# each row as a bitmask: bit j set means j is reachable
r = [1 << i for i in range(n)]
for i in range(m):
    u, v = int(data[2 + 2 * i]) - 1, int(data[3 + 2 * i]) - 1
    r[u] |= 1 << v
for k in range(n):
    bit, rk = 1 << k, r[k]
    for i in range(n):
        if r[i] & bit:  # i reaches k, so i reaches all that k reaches
            r[i] |= rk
    # r[k] itself may grow only through k, which it already contains
print('\n'.join(''.join('1' if r[i] >> j & 1 else '0' for j in range(n)) for i in range(n)))
