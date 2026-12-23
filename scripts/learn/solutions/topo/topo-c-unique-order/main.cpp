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
    vector<int> fr;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) fr.push_back(x);
    bool many = false;
    int done = 0;
    while (!fr.empty()) {
        if (fr.size() > 1) many = true; // two choices for the next place: two orders
        int u = fr.back();
        fr.pop_back();
        done++;
        for (int v : adj[u]) if (--ind[v] == 0) fr.push_back(v);
    }
    cout << (done < n ? "IMPOSSIBLE" : many ? "MANY" : "UNIQUE") << '\n';
}
