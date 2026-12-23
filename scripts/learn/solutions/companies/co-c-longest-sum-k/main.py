import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, k = v[0], v[1]
first = {0: -1}                    # the empty prefix
p = best = 0
for j, x in enumerate(v[2:2 + n]):
    p += x
    i = first.get(p - k)
    if i is not None and j - i > best:
        best = j - i
    if p not in first:
        first[p] = j               # keeps the earliest index only
print(best)
