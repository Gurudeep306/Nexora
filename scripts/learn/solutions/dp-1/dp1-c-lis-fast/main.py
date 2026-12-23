import sys
from bisect import bisect_left

v = list(map(int, sys.stdin.buffer.read().split()))
tails = []                             # smallest end of a run of each length
for x in v[1:1 + v[0]]:
    p = bisect_left(tails, x)          # first tail >= x
    if p == len(tails):
        tails.append(x)                # x extends the longest run
    else:
        tails[p] = x                   # a run of that length can end lower
print(len(tails))
