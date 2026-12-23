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
        adj[u].push_back(v);  // undirected: the edge goes into both lists
        adj[v].push_back(u);
    }
    string out;
    for (int u = 1; u <= n; u++) {
        sort(adj[u].begin(), adj[u].end());
        out += to_string(adj[u].size());
        for (int v : adj[u]) out += ' ' + to_string(v);
        out += '\n';
    }
    cout << out;
    return 0;
}
