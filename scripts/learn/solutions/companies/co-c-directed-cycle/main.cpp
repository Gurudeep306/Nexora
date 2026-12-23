#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n, m; cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    for (int i = 0; i < m; i++) { int u, v; cin >> u >> v; adj[u].push_back(v); indeg[v]++; }
    vector<int> q;
    for (int u = 1; u <= n; u++) if (!indeg[u]) q.push_back(u);   // free to go first
    for (size_t h = 0; h < q.size(); h++)
        for (int w : adj[q[h]]) if (--indeg[w] == 0) q.push_back(w);
    cout << ((int)q.size() < n ? "YES" : "NO") << "\n";            // stuck tasks mean a cycle
}
