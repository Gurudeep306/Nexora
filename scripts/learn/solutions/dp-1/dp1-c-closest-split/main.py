import sys

v = list(map(int, sys.stdin.buffer.read().split()))
a = v[1:1 + v[0]]
total = sum(a)
can = 1                                # bit s: some subset makes s
for x in a:
    can |= can << x
s = total // 2
while not can >> s & 1:                # the reachable sum nearest the middle
    s -= 1
print(total - 2 * s)
