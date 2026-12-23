#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = LLONG_MAX / 4;

int n, m;
vector<vector<pair<int, int>>> adj;

vector<ll> dijkstra(int s) {
    vector<ll> d(n + 1, INF);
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
    cin >> n >> m;
    adj.assign(n + 1, {});
    vector<array<int, 3>> e(m);
    for (auto &[u, v, w] : e) {
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    }
    vector<ll> d1 = dijkstra(1), dn = dijkstra(n);
    ll D = d1[n];
    string out(m, '0');
    if (D < INF)
        for (int i = 0; i < m; i++) {
            auto [u, v, w] = e[i];
            if (d1[u] + w + dn[v] == D || d1[v] + w + dn[u] == D) out[i] = '1'; // fits on a shortest route
        }
    cout << out << '\n';
}
