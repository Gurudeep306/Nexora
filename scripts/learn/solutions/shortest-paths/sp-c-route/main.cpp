#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    }
    vector<ll> dn(n + 1, LLONG_MAX); // distance to n
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<>> pq;
    dn[n] = 0;
    pq.push({0, n});
    while (!pq.empty()) {
        auto [du, u] = pq.top();
        pq.pop();
        if (du > dn[u]) continue;
        for (auto [v, w] : adj[u])
            if (du + w < dn[v]) { dn[v] = du + w; pq.push({dn[v], v}); }
    }
    if (dn[1] == LLONG_MAX) { cout << -1 << '\n'; return 0; }
    vector<int> route = {1};
    for (int u = 1; u != n;) {
        int best = INT_MAX;
        for (auto [v, w] : adj[u])
            if (dn[v] != LLONG_MAX && dn[v] + w == dn[u]) best = min(best, v); // still on a shortest route
        route.push_back(u = best);
    }
    cout << dn[1] << '\n' << route.size() << '\n';
    for (size_t i = 0; i < route.size(); i++) cout << route[i] << (i + 1 == route.size() ? '\n' : ' ');
}
