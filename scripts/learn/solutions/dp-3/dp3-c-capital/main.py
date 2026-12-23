import sys

def main():
    v = list(map(int, sys.stdin.buffer.read().split()))
    n = v[0]
    adj = [[] for _ in range(n)]
    for e in range(n - 1):
        a, b = v[1 + 2 * e] - 1, v[2 + 2 * e] - 1
        adj[a].append((b, 0))           # along the road: no turn
        adj[b].append((a, 1))           # against it: one turn
    par = [-1] * n
    pc = [0] * n
    seen = [False] * n
    seen[0] = True
    order = [0]
    for u in order:
        for w, c in adj[u]:
            if not seen[w]:
                seen[w] = True
                par[w], pc[w] = u, c
                order.append(w)
    ans = [0] * n
    ans[0] = sum(pc)
    for c in order[1:]:                 # move the capital from p to c
        ans[c] = ans[par[c]] + (1 if pc[c] == 0 else -1)
    best = min(ans)
    print(best)
    print(' '.join(str(i + 1) for i in range(n) if ans[i] == best))

main()
