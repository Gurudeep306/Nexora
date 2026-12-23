import sys

v = list(map(int, sys.stdin.buffer.read().split()))
p = v[1:1 + v[0]]
hold, sold, rest = -p[0], float('-inf'), 0
for x in p[1:]:
    hold, sold, rest = (max(hold, rest - x),   # keep, or buy after resting
                        hold + x,              # sell what we held
                        max(rest, sold))       # rest, or cool down after a sale
print(max(sold, rest))
