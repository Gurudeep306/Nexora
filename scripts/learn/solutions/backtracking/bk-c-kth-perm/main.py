import sys
from math import factorial

n, k = map(int, sys.stdin.read().split())
items = list(range(1, n + 1))
k -= 1                                # count from 0
out = []
for m in range(n, 0, -1):
    q, k = divmod(k, factorial(m - 1))   # whole blocks to skip
    out.append(items.pop(q))
print(*out)
