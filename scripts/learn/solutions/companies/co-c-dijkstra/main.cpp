#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m; cin >> n >> m;
    vector<vector<pair<int, long long>>> adj(n + 1);
    for (int i = 0; i < m; i++) { int u, v; long long w; cin >> u >> v >> w; adj[u].push_back({v, w}); adj[v].push_back({u, w}); }
    const long long INF = LLONG_MAX;
    vector<long long> dist(n + 1, INF);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> h;
    dist[1] = 0; h.push({0, 1});
    while (!h.empty()) {
        auto [d, u] = h.top(); h.pop();
        if (d > dist[u]) continue;                       // an old entry: skip
        for (auto [w, c] : adj[u])
            if (d + c < dist[w]) { dist[w] = d + c; h.push({dist[w], w}); }
    }
    cout << (dist[n] == INF ? -1 : dist[n]) << "\n";
}
