import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, m = v[0], v[1]
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for e in range(m):
        a, b, w = v[2 + 3 * e:5 + 3 * e]
        adj[a - 1].append((b - 1, w))
        indeg[b - 1] += 1
    order = [u for u in range(n) if indeg[u] == 0]   # Kahn: no rule left into them
    for u in order:
        for b, w in adj[u]:
            indeg[b] -= 1
            if indeg[b] == 0:
                order.append(b)
    best = [0] * n
    for u in order:
        bu = best[u]
        for b, w in adj[u]:
            if bu + w > best[b]:
                best[b] = bu + w
    print(max(best))

main()
