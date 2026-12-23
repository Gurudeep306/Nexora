import sys

v = list(map(int, sys.stdin.read().split()))
n = v[0]
days = v[1:1 + n]
p1, p7, p30 = v[1 + n:4 + n]
last = days[-1]
travel = set(days)
best = [0] * (last + 1)
for d in range(1, last + 1):
    if d not in travel:
        best[d] = best[d - 1]
    else:                              # a pass that ends today
        best[d] = min(best[d - 1] + p1, best[max(0, d - 7)] + p7, best[max(0, d - 30)] + p30)
print(best[last])
