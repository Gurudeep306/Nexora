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
    int src = n, snk = n + 1;
    Flow f(n + 2);
    long long gain = 0;
    for (int i = 0; i < n; i++) {
        long long p;
        if (scanf("%lld", &p) != 1) return 0;
        if (p > 0) { gain += p; f.add(src, i, p); }   // lost if left out
        else if (p < 0) f.add(i, snk, -p);            // paid if chosen
    }
    for (int i = 0; i < m; i++) {
        int a, b;
        if (scanf("%d %d", &a, &b) != 2) return 0;
        f.add(a - 1, b - 1, INF);                     // a chosen forces b chosen
    }
    printf("%lld\n", gain - f.maxflow(src, snk));
}
