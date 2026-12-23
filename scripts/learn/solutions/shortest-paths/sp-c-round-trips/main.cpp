#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = LLONG_MAX;

vector<ll> dijkstra(const vector<vector<pair<int, int>>> &adj, int s) {
    vector<ll> d(adj.size(), INF);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<>> pq;
    d[s] = 0;
    pq.push({0, s});
    while (!pq.empty()) {
        auto [du, u] = pq.top();
        pq.pop();
        if (du > d[u]) continue;
        for (auto [v, w] : adj[u])
            if (du + w < d[v]) { d[v] = du + w; pq.push({d[v], v}); }
    }
    return d;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> fwd(n + 1), rev(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        fwd[u].push_back({v, w});
        rev[v].push_back({u, w}); // the arrow turned around
    }
    vector<ll> there = dijkstra(fwd, 1), back = dijkstra(rev, 1);
    ll total = 0;
    for (int v = 1; v <= n; v++) {
        if (there[v] == INF || back[v] == INF) { cout << -1 << '\n'; return 0; }
        total += there[v] + back[v];
    }
    cout << total << '\n';
}
