import sys

data = list(map(int, sys.stdin.read().split()))
a = data[1:1 + data[0]]
best, mask = 0, 0
for b in range(29, -1, -1):
    mask |= 1 << b
    prefixes = {v & mask for v in a}       # the top bits of every number
    cand = best | (1 << b)                 # can this bit be 1 too?
    if any((cand ^ pre) in prefixes for pre in prefixes):
        best = cand
print(best)
