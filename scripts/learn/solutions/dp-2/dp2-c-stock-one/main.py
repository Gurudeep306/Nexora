import sys

v = list(map(int, sys.stdin.buffer.read().split()))
low, best = float('inf'), 0
for p in v[1:1 + v[0]]:
    if p - low > best:          # sell today after the cheapest earlier day
        best = p - low
    if p < low:
        low = p
print(best)
