import sys

v = list(map(int, sys.stdin.buffer.read().split()))
a = v[1:1 + v[0]]
total = sum(a)
if total % 2:
    print('NO')
else:
    can = 1                            # bit s: some subset makes s
    for x in a:
        can |= can << x
    print('YES' if can >> (total // 2) & 1 else 'NO')   # the rest makes the other half
