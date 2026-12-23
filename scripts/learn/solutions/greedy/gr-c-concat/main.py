import sys
from functools import cmp_to_key

v = sys.stdin.read().split()
a = v[1:1 + int(v[0])]
a.sort(key=cmp_to_key(lambda x, y: (x + y < y + x) - (x + y > y + x)))   # x first if x+y is larger
r = ''.join(a)
print('0' if r[0] == '0' else r)        # every number was zero
