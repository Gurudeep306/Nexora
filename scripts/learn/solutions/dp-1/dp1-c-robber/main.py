import sys

v = list(map(int, sys.stdin.buffer.read().split()))
prev2 = prev1 = 0                      # best[i - 2], best[i - 1]
for x in v[1:1 + v[0]]:
    prev2, prev1 = prev1, max(prev1, prev2 + x)   # skip house i, or take it
print(prev1)
