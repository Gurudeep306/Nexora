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
    vector<int> q;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) q.push_back(x);
    for (size_t h = 0; h < q.size(); h++) {
        for (int v : adj[q[h]]) {
            if (--ind[v] == 0) q.push_back(v); // every requirement of v is done
        }
    }
    cout << ((int)q.size() == n ? "YES" : "NO") << '\n';
}
