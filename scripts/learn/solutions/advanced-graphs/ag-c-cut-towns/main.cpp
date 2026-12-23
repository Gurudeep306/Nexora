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
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    const long long INF = 1000000000000000LL;
    Flow f(2 * n + 2);               // town v: in = 2v, out = 2v + 1
    for (int v = 1; v <= n; v++) {
        long long w;
        if (scanf("%lld", &w) != 1) return 0;
        f.add(2 * v, 2 * v + 1, (v == 1 || v == n) ? INF : w);
    }
    bool direct = false;
    for (int i = 0; i < m; i++) {
        int u, v;
        if (scanf("%d %d", &u, &v) != 2) return 0;
        if ((u == 1 && v == n) || (u == n && v == 1)) direct = true;
        f.add(2 * u + 1, 2 * v, INF);
        f.add(2 * v + 1, 2 * u, INF);
    }
    if (direct) puts("-1");
    else printf("%lld\n", f.maxflow(3, 2 * n));
}
