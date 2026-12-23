import sys

v = list(map(int, sys.stdin.buffer.read().split()))
p = v[1:1 + v[0]]
hold, free = -p[0], 0
for x in p[1:]:
    hold, free = max(hold, free - x), max(free, hold + x)   # buy / sell, from yesterday's values
print(free)
