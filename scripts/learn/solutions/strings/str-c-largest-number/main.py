import sys
from functools import cmp_to_key


def order(a, b):
    if a + b > b + a:
        return -1
    if a + b < b + a:
        return 1
    return 0


data = sys.stdin.read().split()
n = int(data[0])
v = sorted(data[1:1 + n], key=cmp_to_key(order))
r = ''.join(v)
print('0' if r[0] == '0' else r)
