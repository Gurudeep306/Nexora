import sys

sys.setrecursionlimit(20000)


class Flow:
    """Dinic's max flow: build BFS levels from the source, then push blocking
    flow along level-increasing arcs; repeat until the sink is unreachable."""

    def __init__(self, n):
        self.n = n
        self.g = [[] for _ in range(n)]
        self.to = []
        self.cap = []          # arc i and i ^ 1 are a pair

    def add(self, u, v, c, rc=0):
        self.g[u].append(len(self.to))
        self.to.append(v)
        self.cap.append(c)
        self.g[v].append(len(self.to))
        self.to.append(u)
        self.cap.append(rc)

    def maxflow(self, s, t):
        g, to, cap, n = self.g, self.to, self.cap, self.n
        flow = 0
        while True:
            level = [-1] * n
            level[s] = 0
            q = [s]
            for u in q:
                for i in g[u]:
                    if cap[i] > 0 and level[to[i]] < 0:
                        level[to[i]] = level[u] + 1
                        q.append(to[i])
            if level[t] < 0:
                return flow
            it = [0] * n

            def dfs(u, f):
                if u == t:
                    return f
                while it[u] < len(g[u]):
                    i = g[u][it[u]]
                    v = to[i]
                    if cap[i] > 0 and level[v] == level[u] + 1:
                        d = dfs(v, min(f, cap[i]))
                        if d:
                            cap[i] -= d
                            cap[i ^ 1] += d
                            return d
                    it[u] += 1
                return 0

            while True:
                d = dfs(s, float('inf'))
                if not d:
                    break
                flow += d


def main():
    data = sys.stdin.read().split()
    r, c = int(data[0]), int(data[1])
    g = data[2:2 + r]
    inf = 10 ** 9
    f = Flow(2 * r * c)  # square v: in = 2v, out = 2v + 1
    src = snk = 0
    for i in range(r):
        for j in range(c):
            ch = g[i][j]
            if ch == '#':
                continue
            v = i * c + j
            if ch == 'S':
                src = 2 * v + 1
            if ch == 'E':
                snk = 2 * v
            f.add(2 * v, 2 * v + 1, 1 if ch == '.' else inf)
            for ii, jj in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
                if 0 <= ii < r and 0 <= jj < c and g[ii][jj] != '#':
                    if ch == 'S' and g[ii][jj] == 'E':
                        print(-1)
                        return
                    f.add(2 * v + 1, 2 * (ii * c + jj), inf)
    print(f.maxflow(src, snk))


main()
