#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, long long>>> adj(n + 1);
    vector<int> ind(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        long long w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        ind[v]++;
    }
    int a, b;
    cin >> a >> b;
    const long long NONE = LLONG_MIN; // not reachable from a
    vector<long long> best(n + 1, NONE);
    best[a] = 0;
    vector<int> q;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) q.push_back(x);
    for (size_t h = 0; h < q.size(); h++) {
        int u = q[h];
        for (auto [v, w] : adj[u]) {
            if (best[u] != NONE && best[u] + w > best[v]) best[v] = best[u] + w;
            if (--ind[v] == 0) q.push_back(v);
        }
    }
    if (best[b] == NONE) cout << "UNREACHABLE\n";
    else cout << best[b] << '\n';
}
