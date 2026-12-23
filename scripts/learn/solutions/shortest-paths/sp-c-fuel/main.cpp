#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m, C;
    cin >> n >> m >> C;
    vector<int> price(n + 1);
    for (int i = 1; i <= n; i++) cin >> price[i];
    vector<vector<pair<int, int>>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    }
    // state (town, litres) as town * (C + 1) + litres
    vector<int> d((n + 1) * (C + 1), INT_MAX);
    priority_queue<pair<int, int>, vector<pair<int, int>>, greater<>> pq;
    auto relax = [&](int s, int nd) { if (nd < d[s]) { d[s] = nd; pq.push({nd, s}); } };
    relax(1 * (C + 1) + 0, 0);
    while (!pq.empty()) {
        auto [c, s] = pq.top();
        pq.pop();
        if (c > d[s]) continue;
        int u = s / (C + 1), f = s % (C + 1);
        if (u == n) { cout << c << '\n'; return 0; }
        if (f < C) relax(s + 1, c + price[u]); // buy one litre
        for (auto [v, w] : adj[u])
            if (f >= w) relax(v * (C + 1) + f - w, c); // drive, burning w litres
    }
    cout << -1 << '\n';
}
