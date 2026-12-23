import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, t = v[0], v[1]
can = 1                                # bit s is on when some subset makes s
mask = (1 << (t + 1)) - 1
for x in v[2:2 + n]:
    can = (can | (can << x)) & mask    # keep every total, and add x to each
print('YES' if can >> t & 1 else 'NO')
