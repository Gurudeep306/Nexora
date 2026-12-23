#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m, s; cin >> n >> m >> s;
    vector<vector<pair<int, long long>>> adj(n + 1);
    for (int i = 0; i < m; i++) { int a, b; long long w; cin >> a >> b >> w; adj[a].push_back({b, w}); }
    vector<long long> dist(n + 1, -1);
    priority_queue<pair<long long, int>, vector<pair<long long, int>>, greater<>> pq;
    pq.push({0, s});
    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (dist[u] >= 0) continue;                 // already settled more cheaply
        dist[u] = d;                                // closest unsettled: final
        for (auto [v, w] : adj[u]) if (dist[v] < 0) pq.push({d + w, v});
    }
    long long ans = 0;
    for (int v = 1; v <= n; v++) {
        if (dist[v] < 0) { cout << -1 << "\n"; return 0; }   // never receives it
        ans = max(ans, dist[v]);
    }
    cout << ans << "\n";                            // the last server to receive it
}
