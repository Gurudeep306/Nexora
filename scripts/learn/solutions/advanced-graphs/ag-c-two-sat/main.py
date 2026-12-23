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
    adj = [[] for _ in range(2 * n + 1)]

    def lit(x):  # x -> 2x-1, not x -> 2x
        return 2 * x - 1 if x > 0 else -2 * x

    def neg(a):
        return a + 1 if a % 2 else a - 1

    for i in range(m):
        a, b = lit(int(data[2 + 2 * i])), lit(int(data[3 + 2 * i]))
        adj[neg(a)].append(b)
        adj[neg(b)].append(a)
    k, comp = scc_labels(2 * n, adj)
    print('NO' if any(comp[2 * x - 1] == comp[2 * x] for x in range(1, n + 1)) else 'YES')


main()
