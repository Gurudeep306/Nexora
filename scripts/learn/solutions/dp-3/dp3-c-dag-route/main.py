import sys

def main():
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
    best = [-1] * n
    prev = [-1] * n
    best[0] = 1
    for u in order:
        if best[u] < 0:                 # not reachable from city 1
            continue
        nb = best[u] + 1
        for b in adj[u]:
            if nb > best[b] or (nb == best[b] and u < prev[b]):
                best[b] = nb
                prev[b] = u
    if best[n - 1] < 0:
        print('IMPOSSIBLE')
        return
    path = []
    x = n - 1
    while x != -1:
        path.append(x + 1)
        x = prev[x]
    path.reverse()
    print(len(path))
    print(' '.join(map(str, path)))

main()
