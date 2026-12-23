import sys

def scc_labels(n, adj):
    """Tarjan, iterative. comp[v] = group number, numbered in the order groups close
    (so an arrow between groups always goes from a higher number to a lower one)."""
    disc = [0] * (n + 1)
    low = [0] * (n + 1)
    it = [0] * (n + 1)
    on = [False] * (n + 1)
    comp = [-1] * (n + 1)
    st = []
    timer = k = 0
    for s in range(1, n + 1):
        if disc[s]:
            continue
        timer += 1
        disc[s] = low[s] = timer
        st.append(s)
        on[s] = True
        cs = [s]
        while cs:
            u = cs[-1]
            au = adj[u]
            if it[u] < len(au):
                v = au[it[u]]
                it[u] += 1
                if not disc[v]:
                    timer += 1
                    disc[v] = low[v] = timer
                    st.append(v)
                    on[v] = True
                    cs.append(v)
                elif on[v] and disc[v] < low[u]:
                    low[u] = disc[v]
            else:
                cs.pop()
                if cs and low[u] < low[cs[-1]]:
                    low[cs[-1]] = low[u]
                if low[u] == disc[u]:
                    while True:
                        x = st.pop()
                        on[x] = False
                        comp[x] = k
                        if x == u:
                            break
                    k += 1
    return k, comp


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    eu = [int(x) for x in data[2:2 + 2 * m:2]]
    ev = [int(x) for x in data[3:3 + 2 * m:2]]
    adj = [[] for _ in range(n + 1)]
    for u, v in zip(eu, ev):
        adj[u].append(v)
    k, comp = scc_labels(n, adj)
    if k == 1:
        print(0)
        return
    has_in, has_out = [False] * k, [False] * k
    for u, v in zip(eu, ev):
        if comp[u] != comp[v]:
            has_out[comp[u]] = True
            has_in[comp[v]] = True
    print(max(has_in.count(False), has_out.count(False)))


main()
