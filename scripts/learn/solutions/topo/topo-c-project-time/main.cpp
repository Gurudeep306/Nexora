#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<long long> d(n + 1);
    for (int i = 1; i <= n; i++) cin >> d[i];
    vector<vector<int>> adj(n + 1);
    vector<int> ind(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        ind[v]++;
    }
    vector<long long> start(n + 1, 0);
    vector<int> q;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) q.push_back(x);
    long long best = 0;
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h];
        long long f = start[u] + d[u]; // u finishes here
        best = max(best, f);
        for (int v : adj[u]) {
            start[v] = max(start[v], f); // v waits for its slowest requirement
            if (--ind[v] == 0) q.push_back(v);
        }
    }
    cout << best << '\n';
}
