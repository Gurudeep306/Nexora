#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<pair<int, int>> edges(m);
    vector<vector<int>> adj(n + 1);
    vector<int> deg(n + 1, 0);
    for (auto &[u, v] : edges) {
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
        deg[u]++;
        deg[v]++;
    }
    vector<char> removed(n + 1, 0);
    vector<int> q;
    for (int x = 1; x <= n; x++)
        if (deg[x] == 1) q.push_back(x);  // leaves are never on a cycle
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h];
        removed[u] = 1;
        for (int v : adj[u])
            if (!removed[v] && --deg[v] == 1) q.push_back(v);
    }
    for (int i = m - 1; i >= 0; i--) {  // the last cable with both ends on the cycle
        auto [u, v] = edges[i];
        if (!removed[u] && !removed[v]) { cout << u << ' ' << v << '\n'; break; }
    }
    return 0;
}
