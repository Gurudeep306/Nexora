#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    vector<char> seen(n + 1, 0);
    vector<int> parent(n + 1, 0), q;
    q.reserve(n);
    for (int s = 1; s <= n; s++) {
        if (seen[s]) continue;
        q.clear();
        seen[s] = 1;
        q.push_back(s);
        for (size_t h = 0; h < q.size(); h++) {
            int u = q[h];
            for (int v : adj[u]) {
                if (!seen[v]) { seen[v] = 1; parent[v] = u; q.push_back(v); }
                else if (v != parent[u]) { cout << "YES\n"; return 0; }  // seen, and not the edge we came in on
            }
        }
    }
    cout << "NO\n";
    return 0;
}
