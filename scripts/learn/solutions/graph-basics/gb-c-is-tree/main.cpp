#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    if (m != n - 1) { cout << "NO\n"; return 0; }  // a tree on n nodes has exactly n - 1 edges
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    vector<char> seen(n + 1, 0);
    vector<int> q = {1};
    seen[1] = 1;
    for (size_t h = 0; h < q.size(); h++)
        for (int v : adj[q[h]])
            if (!seen[v]) { seen[v] = 1; q.push_back(v); }
    cout << ((int)q.size() == n ? "YES" : "NO") << '\n';  // ... and is connected
    return 0;
}
