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
    vector<int> order;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) order.push_back(x);
    for (size_t h = 0; h < order.size(); h++)
        for (int v : adj[order[h]]) if (--ind[v] == 0) order.push_back(v);
    vector<char> win(n + 1, 0);
    for (int k = n - 1; k >= 0; k--) { // every move from u is already settled
        int u = order[k];
        for (int v : adj[u]) if (!win[v]) { win[u] = 1; break; } // move into a lost spot
    }
    string s;
    for (int u = 1; u <= n; u++) s += win[u] ? 'W' : 'L';
    cout << s << '\n';
}
