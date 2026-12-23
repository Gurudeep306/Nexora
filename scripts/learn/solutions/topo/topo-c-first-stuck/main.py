import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
eu = [int(x) for x in data[2:2 + 2 * m:2]]
ev = [int(x) for x in data[3:3 + 2 * m:2]]


def acyclic(k):
    """Do the first k rules still allow an order? (Kahn's algorithm)"""
    adj = [[] for _ in range(n + 1)]
    ind = [0] * (n + 1)
    for i in range(k):
        adj[eu[i]].append(ev[i])
        ind[ev[i]] += 1
    q = [x for x in range(1, n + 1) if ind[x] == 0]
    for u in q:
        for v in adj[u]:
            ind[v] -= 1
            if ind[v] == 0:
                q.append(v)
    return len(q) == n


if acyclic(m):
    print(0)
else:
    lo, hi = 1, m  # the answer is in [lo, hi]
    while lo < hi:
        mid = (lo + hi) // 2
        if acyclic(mid):
            lo = mid + 1  # still fine: the cycle closes later
        else:
            hi = mid
    print(lo)
