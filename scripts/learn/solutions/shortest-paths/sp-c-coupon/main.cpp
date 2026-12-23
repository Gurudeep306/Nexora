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
    }
    // state = (city, coupon used?); stored as 2 * city + used
    vector<ll> d(2 * n + 2, LLONG_MAX);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<>> pq;
    auto relax = [&](int s, ll nd) { if (nd < d[s]) { d[s] = nd; pq.push({nd, s}); } };
    relax(2 * 1 + 0, 0);
    while (!pq.empty()) {
        auto [du, s] = pq.top();
        pq.pop();
        if (du > d[s]) continue;
        int u = s / 2, used = s % 2;
        for (auto [v, w] : adj[u]) {
            relax(2 * v + used, du + w);               // pay full price
            if (!used) relax(2 * v + 1, du + w / 2);   // spend the coupon here
        }
    }
    cout << min(d[2 * n], d[2 * n + 1]) << '\n';
}
