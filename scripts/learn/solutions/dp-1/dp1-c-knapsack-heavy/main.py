import sys

v = list(map(int, sys.stdin.buffer.read().split()))
n, W = v[0], v[1]
items = [(v[2 + 2 * i], v[3 + 2 * i]) for i in range(n)]
total = sum(val for _, val in items)
INF = float('inf')
least = [0] + [INF] * total            # least[x]: lightest set worth exactly x
for w, val in items:
    least[val:] = [min(a, b + w) for a, b in zip(least[val:], least[:total + 1 - val])]
print(max(x for x in range(total + 1) if least[x] <= W))
