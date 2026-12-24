#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, long long>>> adj(n + 1);
    for (int j = 0; j < m; j++) {
        int u, v;
        long long w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    }
    const long long INF = LLONG_MAX;
    vector<long long> best(n + 1, INF), dist(n + 1, -1);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> h;
    best[1] = 0;
    h.push({0, 1});
    while (!h.empty()) {
        auto [d, u] = h.top();
        h.pop();
        if (dist[u] != -1) continue;                 // outdated entry: u is already settled
        dist[u] = d;
        for (auto [v, w] : adj[u])
            if (dist[v] == -1 && d + w < best[v]) {
                best[v] = d + w;
                h.push({best[v], v});
            }
    }
    for (int i = 1; i <= n; i++) cout << dist[i] << (i < n ? " " : "\n");
}
