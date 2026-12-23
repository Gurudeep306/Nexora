#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll MOD = 1e9 + 7, INF = LLONG_MAX;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        indeg[v]++;
    }
    vector<int> order;
    for (int v = 1; v <= n; v++)
        if (indeg[v] == 0) order.push_back(v);
    for (size_t i = 0; i < order.size(); i++) // Kahn's algorithm
        for (auto [v, w] : adj[order[i]])
            if (--indeg[v] == 0) order.push_back(v);
    vector<ll> d(n + 1, INF), cnt(n + 1, 0);
    d[1] = 0;
    cnt[1] = 1;
    for (int u : order) {
        if (d[u] == INF) continue; // not reachable from 1
        for (auto [v, w] : adj[u]) {
            if (d[u] + w < d[v]) d[v] = d[u] + w, cnt[v] = cnt[u];
            else if (d[u] + w == d[v]) cnt[v] = (cnt[v] + cnt[u]) % MOD;
        }
    }
    if (d[n] == INF) cout << -1 << '\n';
    else cout << d[n] << ' ' << cnt[n] << '\n';
}
