#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, long long>>> adj(n + 1);
    vector<int> ind(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        long long w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        ind[v]++;
    }
    int s;
    cin >> s;
    const long long INF = LLONG_MAX;
    vector<long long> dist(n + 1, INF);
    dist[s] = 0;
    vector<int> q;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) q.push_back(x);
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h];
        for (auto [v, w] : adj[u]) {
            if (dist[u] != INF && dist[u] + w < dist[v]) dist[v] = dist[u] + w; // relax once
            if (--ind[v] == 0) q.push_back(v);
        }
    }
    for (int v = 1; v <= n; v++) {
        if (dist[v] == INF) cout << "INF";
        else cout << dist[v];
        cout << (v < n ? ' ' : '\n');
    }
}
