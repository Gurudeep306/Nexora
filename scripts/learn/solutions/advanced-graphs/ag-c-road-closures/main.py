import sys

def low_links(n, eu, ev):
    """Undirected low-links, iterative (a recursive DFS can be 10^5 calls deep).
    Returns bridge[i] per road, cut[v] per town, sub[v] = towns in v's DFS subtree,
    and pe[v] = the road to v's DFS parent (-1 at a root)."""
    m = len(eu)
    adj = [[] for _ in range(n + 1)]
    for i in range(m):
        adj[eu[i]].append((ev[i], i))
        adj[ev[i]].append((eu[i], i))
    tin = [0] * (n + 1)
    low = [0] * (n + 1)
    it = [0] * (n + 1)
    kids = [0] * (n + 1)
    sub = [1] * (n + 1)
    pe = [-1] * (n + 1)
    bridge = [False] * m
    cut = [False] * (n + 1)
    timer = 0
    for s in range(1, n + 1):
        if tin[s]:
            continue
        timer += 1
        tin[s] = low[s] = timer
        cs = [s]
        while cs:
            u = cs[-1]
            if it[u] < len(adj[u]):
                v, i = adj[u][it[u]]
                it[u] += 1
                if i == pe[u]:
                    continue  # the road we came in on
                if tin[v]:
                    if tin[v] < low[u]:
                        low[u] = tin[v]  # back edge
                else:
                    timer += 1
                    tin[v] = low[v] = timer
                    pe[v] = i
                    cs.append(v)
            else:
                cs.pop()
                if not cs:
                    break
                p = cs[-1]
                if low[u] < low[p]:
                    low[p] = low[u]
                sub[p] += sub[u]
                kids[p] += 1
                if low[u] > tin[p]:
                    bridge[pe[u]] = True
                if low[u] >= tin[p] and pe[p] != -1:
                    cut[p] = True
        if kids[s] >= 2:
            cut[s] = True
    return bridge, cut, sub, pe


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    eu = [int(x) for x in data[2:2 + 2 * m:2]]
    ev = [int(x) for x in data[3:3 + 2 * m:2]]
    bridge, cut, sub, pe = low_links(n, eu, ev)
    child = [0] * m
    for v in range(1, n + 1):
        if pe[v] != -1:
            child[pe[v]] = v
    pos = 2 + 2 * m
    q = int(data[pos])
    out = []
    for j in range(q):
        i = int(data[pos + 1 + j]) - 1
        out.append(sub[child[i]] * (n - sub[child[i]]) if bridge[i] else 0)
    print('\n'.join(map(str, out)))


main()
