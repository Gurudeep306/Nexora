#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    vector<int> ind(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        ind[v]++;
    }
    vector<int> d(n + 1, 0), q; // d: most arrows on a path ending here
    for (int x = 1; x <= n; x++) if (ind[x] == 0) q.push_back(x);
    int best = 0;
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h];
        best = max(best, d[u]);
        for (int v : adj[u]) {
            d[v] = max(d[v], d[u] + 1);
            if (--ind[v] == 0) q.push_back(v);
        }
    }
    cout << best << '\n';
}
