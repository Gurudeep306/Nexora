import sys
from bisect import bisect_right

v = list(map(int, sys.stdin.buffer.read().split()))
tails = []
for x in v[1:1 + v[0]]:
    p = bisect_right(tails, x)         # first tail > x: an equal value may extend a run
    if p == len(tails):
        tails.append(x)
    else:
        tails[p] = x
print(len(tails))
