import sys

v = list(map(int, sys.stdin.buffer.read().split()))
st = set(v[1:1 + v[0]])
best = 0
for x in st:
    if x - 1 in st:
        continue                   # not the start of a run
    y = x
    while y + 1 in st:             # walk up the run
        y += 1
    best = max(best, y - x + 1)
print(best)
