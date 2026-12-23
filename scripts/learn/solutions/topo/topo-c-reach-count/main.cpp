#include <bits/stdc++.h>
using namespace std;

const int MAXN = 3001;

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
    vector<bitset<MAXN>> reach(n + 1);
    for (int k = (int)order.size() - 1; k >= 0; k--) { // everything u points to is already done
        int u = order[k];
        for (int v : adj[u]) {
            reach[u] |= reach[v];
            reach[u][v] = 1;
        }
    }
    for (int u = 1; u <= n; u++) cout << reach[u].count() << (u < n ? ' ' : '\n');
}
