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
    data = sys.stdin.buffer.read().split()
    n, m = int(data[0]), int(data[1])
    src, snk = n, n + 1  # source side = sky, sink side = ground
    f = Flow(n + 2)
    for i in range(n):
        f.add(src, i, int(data[2 + n + i]))  # b_i: cut when i is ground
        f.add(i, snk, int(data[2 + i]))      # a_i: cut when i is sky
    q = 2 + 2 * n
    for i in range(m):
        c = int(data[q + 2 + 3 * i])
        f.add(int(data[q + 3 * i]) - 1, int(data[q + 1 + 3 * i]) - 1, c, c)  # cut when they differ
    print(f.maxflow(src, snk))


main()
