import sys


def main():
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    adj = [[] for _ in range(n + 1)]
    outd, ind = [0] * (n + 1), [0] * (n + 1)
    for i in range(m):
        u, v = int(data[2 + 2 * i]), int(data[3 + 2 * i])
        adj[u].append(v)
        outd[u] += 1
        ind[v] += 1
    plus = [v for v in range(1, n + 1) if outd[v] - ind[v] == 1]
    minus = [v for v in range(1, n + 1) if ind[v] - outd[v] == 1]
    if any(abs(outd[v] - ind[v]) > 1 for v in range(1, n + 1)) or len(plus) > 1 or len(plus) != len(minus):
        print('IMPOSSIBLE')
        return
    start = plus[0] if plus else min(v for v in range(1, n + 1) if outd[v])
    for a in adj:
        a.sort(reverse=True)  # pop() takes the smallest
    st, path = [start], []
    while st:
        u = st[-1]
        if adj[u]:
            st.append(adj[u].pop())
        else:
            path.append(st.pop())
    print(' '.join(map(str, path[::-1])) if len(path) == m + 1 else 'IMPOSSIBLE')


main()
