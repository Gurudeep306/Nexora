#include <bits/stdc++.h>
using namespace std;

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
    vector<int> hop(n + 1, -1);
    vector<long long> cost(n + 1, LLONG_MAX);
    hop[1] = 0;
    cost[1] = 0;
    queue<int> q;
    q.push(1);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (auto [v, w] : adj[u]) {
            if (hop[v] < 0) {
                hop[v] = hop[u] + 1;
                q.push(v);
            }
            if (hop[v] == hop[u] + 1) cost[v] = min(cost[v], cost[u] + w); // same layer: keep the cheapest
        }
    }
    if (hop[n] < 0) cout << -1 << '\n';
    else cout << hop[n] << ' ' << cost[n] << '\n';
}
