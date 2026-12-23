import sys

data = list(map(int, sys.stdin.read().split()))
a = data[1:1 + data[0]]
x = 0
for v in a:
    x ^= v               # x = p ^ q
low = x & -x             # a bit where p and q differ
p = q = 0
for v in a:
    if v & low:
        p ^= v
    else:
        q ^= v
print(min(p, q), max(p, q))
