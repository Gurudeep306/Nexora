#include <bits/stdc++.h>
using namespace std;

// Dinic's max flow: build BFS levels from the source, then push blocking
// flow along level-increasing arcs; repeat until the sink is unreachable.
struct Flow {
    int n;
    vector<vector<int>> g;           // arc ids leaving each node
    vector<int> to, level, it;
    vector<long long> cap;           // arc i and i ^ 1 are a pair
    Flow(int n) : n(n), g(n) {}
    void add(int u, int v, long long c, long long rc = 0) {
        g[u].push_back(to.size()); to.push_back(v); cap.push_back(c);
        g[v].push_back(to.size()); to.push_back(u); cap.push_back(rc);
    }
    bool bfs(int s, int t) {
        level.assign(n, -1);
        level[s] = 0;
        queue<int> q;
        q.push(s);
        while (!q.empty()) {
            int u = q.front(); q.pop();
            for (int i : g[u]) if (cap[i] > 0 && level[to[i]] < 0) { level[to[i]] = level[u] + 1; q.push(to[i]); }
        }
        return level[t] >= 0;
    }
    long long dfs(int u, int t, long long f) {
        if (u == t) return f;
        for (int& k = it[u]; k < (int)g[u].size(); k++) {
            int i = g[u][k], v = to[i];
            if (cap[i] <= 0 || level[v] != level[u] + 1) continue;
            long long d = dfs(v, t, min(f, cap[i]));
            if (d > 0) { cap[i] -= d; cap[i ^ 1] += d; return d; }
        }
        return 0;
    }
    long long maxflow(int s, int t) {
        long long flow = 0;
        while (bfs(s, t)) {
            it.assign(n, 0);
            while (long long d = dfs(s, t, LLONG_MAX)) flow += d;
        }
        return flow;
    }
};

int main() {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    vector<string> g(r);
    char buf[64];
    for (auto& row : g) { if (scanf("%63s", buf) != 1) return 0; row = buf; }
    const long long INF = 1000000000LL;
    Flow f(2 * r * c);               // square v: in = 2v, out = 2v + 1
    int src = 0, snk = 0;
    const int dr[4] = {1, -1, 0, 0}, dc[4] = {0, 0, 1, -1};
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) {
            if (g[i][j] == '#') continue;
            int v = i * c + j;
            if (g[i][j] == 'S') src = 2 * v + 1;
            if (g[i][j] == 'E') snk = 2 * v;
            f.add(2 * v, 2 * v + 1, g[i][j] == '.' ? 1 : INF);
            for (int d = 0; d < 4; d++) {
                int ii = i + dr[d], jj = j + dc[d];
                if (ii < 0 || ii >= r || jj < 0 || jj >= c || g[ii][jj] == '#') continue;
                if (g[i][j] == 'S' && g[ii][jj] == 'E') { puts("-1"); return 0; }
                f.add(2 * v + 1, 2 * (ii * c + jj), INF);
            }
        }
    printf("%lld\n", f.maxflow(src, snk));
}
