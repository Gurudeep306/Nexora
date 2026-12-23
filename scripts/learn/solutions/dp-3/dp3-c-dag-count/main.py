import sys

def main():
    MOD = 10 ** 9 + 7
    v = list(map(int, sys.stdin.buffer.read().split()))
    n, m = v[0], v[1]
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for e in range(m):
        a, b = v[2 + 2 * e] - 1, v[3 + 2 * e] - 1
        adj[a].append(b)
        indeg[b] += 1
    order = [u for u in range(n) if indeg[u] == 0]
    for u in order:
        for b in adj[u]:
            indeg[b] -= 1
            if indeg[b] == 0:
                order.append(b)
    ways = [0] * n
    ways[0] = 1
    for u in order:
        w = ways[u]
        if w:
            for b in adj[u]:            # routes whose last step is u -> b
                ways[b] = (ways[b] + w) % MOD
    print(ways[n - 1])

main()
