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
    int w, j, m;
    if (scanf("%d %d %d", &w, &j, &m) != 3) return 0;
    int src = w + j, snk = w + j + 1;   // workers 0..w-1, jobs w..w+j-1
    Flow f(w + j + 2);
    for (int i = 0; i < w; i++) { long long c; if (scanf("%lld", &c) != 1) return 0; f.add(src, i, c); }
    for (int b = 0; b < j; b++) f.add(w + b, snk, 1);
    for (int i = 0; i < m; i++) {
        int a, b;
        if (scanf("%d %d", &a, &b) != 2) return 0;
        f.add(a - 1, w + b - 1, 1);
    }
    printf("%lld\n", f.maxflow(src, snk));
}
