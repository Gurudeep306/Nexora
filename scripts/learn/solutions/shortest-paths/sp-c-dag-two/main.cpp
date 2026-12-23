#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> adj(n + 1);
    vector<int> indeg(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        indeg[v]++;
    }
    vector<int> order;
    for (int v = 1; v <= n; v++)
        if (indeg[v] == 0) order.push_back(v);
    for (size_t i = 0; i < order.size(); i++)
        for (auto [v, w] : adj[order[i]])
            if (--indeg[v] == 0) order.push_back(v);
    vector<pair<ll, int>> best(n + 1);
    vector<bool> seen(n + 1, false);
    best[1] = {0, 0};
    seen[1] = true;
    for (int u : order) {
        if (!seen[u]) continue;
        for (auto [v, w] : adj[u]) {
            pair<ll, int> cand = {best[u].first + w, best[u].second + 1}; // compared weight first, then arrows
            if (!seen[v] || cand < best[v]) best[v] = cand, seen[v] = true;
        }
    }
    if (!seen[n]) cout << -1 << '\n';
    else cout << best[n].first << ' ' << best[n].second << '\n';
}
