import sys

v = list(map(int, sys.stdin.buffer.read().split()))
a = v[1:1 + v[0]]
total = sum(a)
if total % 2:
    print('NO')                    # odd totals never split
else:
    bits = 1                       # bit s set = sum s is reachable
    for x in a:
        bits |= bits << x          # every reachable sum, plus x
    print('YES' if (bits >> (total // 2)) & 1 else 'NO')
