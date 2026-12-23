import sys

v = list(map(int, sys.stdin.buffer.read().split()))
a = v[1:1 + v[0]]
cur = best = a[0]                      # best stretch ending here, best overall
for x in a[1:]:
    cur = x + max(0, cur)              # extend only if it helps
    if cur > best:
        best = cur
print(best)
