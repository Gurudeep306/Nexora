#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const long long MOD = 1000000007;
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
    vector<long long> ways(n + 1, 0);
    ways[1] = 1;
    vector<int> q;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) q.push_back(x); // every source
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h];
        for (int v : adj[u]) {
            ways[v] = (ways[v] + ways[u]) % MOD; // routes to v through u -> v
            if (--ind[v] == 0) q.push_back(v);
        }
    }
    cout << ways[n] << '\n';
}
