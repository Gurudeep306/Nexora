#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<long long> score(n + 1);
    for (int i = 1; i <= n; i++) cin >> score[i];
    vector<vector<int>> adj(n + 1);
    vector<int> ind(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        ind[v]++;
    }
    vector<long long> best = score; // a path may start at any node
    vector<int> q;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) q.push_back(x);
    long long ans = LLONG_MIN;
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h];
        ans = max(ans, best[u]);
        for (int v : adj[u]) {
            best[v] = max(best[v], best[u] + score[v]); // extend the best path ending at u
            if (--ind[v] == 0) q.push_back(v);
        }
    }
    cout << ans << '\n';
}
