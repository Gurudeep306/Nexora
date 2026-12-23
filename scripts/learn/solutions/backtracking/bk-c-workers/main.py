import sys

v = list(map(int, sys.stdin.read().split()))
n, k = v[0], v[1]
t = sorted(v[2:2 + n], reverse=True)      # biggest first
best = sum(t) + 1                         # just above one worker doing everything
load = [0] * k


def go(i):
    global best
    if i == n:
        best = max(load)
        return
    seen = set()
    for j in range(k):
        if load[j] + t[i] >= best or load[j] in seen:   # bound; equal loads are interchangeable
            continue
        seen.add(load[j])
        load[j] += t[i]
        go(i + 1)
        load[j] -= t[i]


go(0)
print(best)
