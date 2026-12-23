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
    // state = 2 * town + parity of roads used so far
    vector<ll> d(2 * n + 2, LLONG_MAX);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<>> pq;
    d[2] = 0;
    pq.push({0, 2});
    while (!pq.empty()) {
        auto [du, s] = pq.top();
        pq.pop();
        if (du > d[s]) continue;
        int u = s / 2, p = s % 2;
        for (auto [v, w] : adj[u]) {
            int t = 2 * v + (1 - p); // every road flips the parity
            if (du + w < d[t]) { d[t] = du + w; pq.push({d[t], t}); }
        }
    }
    cout << (d[2 * n] == LLONG_MAX ? -1 : d[2 * n]) << '\n';
}
