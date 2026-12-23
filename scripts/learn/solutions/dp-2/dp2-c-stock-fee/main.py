import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, f, p = v[0], v[1], v[2:]
hold, free = -p[0], 0
for x in p[1:n]:
    hold, free = max(hold, free - x), max(free, hold + x - f)   # buy / sell and pay the fee
print(free)
