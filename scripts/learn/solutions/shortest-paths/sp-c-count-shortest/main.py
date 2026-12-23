import sys
import heapq

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
adj = [[] for _ in range(n + 1)]
for i in range(m):
    adj[int(data[2 + 3 * i])].append((int(data[3 + 3 * i]), int(data[4 + 3 * i])))
MOD = 10 ** 9 + 7
INF = float('inf')
d = [INF] * (n + 1)
cnt = [0] * (n + 1)
mn = [0] * (n + 1)
mx = [0] * (n + 1)
done = [False] * (n + 1)
d[1], cnt[1] = 0, 1
pq = [(0, 1)]
while pq:
    du, u = heapq.heappop(pq)
    if done[u]:
        continue
    done[u] = True  # u's four values are final now
    for v, w in adj[u]:
        nd = du + w
        if nd < d[v]:
            d[v], cnt[v], mn[v], mx[v] = nd, cnt[u], mn[u] + 1, mx[u] + 1
            heapq.heappush(pq, (nd, v))
        elif nd == d[v]:  # a tie: merge
            cnt[v] = (cnt[v] + cnt[u]) % MOD
            mn[v] = min(mn[v], mn[u] + 1)
            mx[v] = max(mx[v], mx[u] + 1)
print(d[n], cnt[n], mn[n], mx[n])
