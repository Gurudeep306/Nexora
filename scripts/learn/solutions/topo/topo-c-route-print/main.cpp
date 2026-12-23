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
    vector<int> best(n + 1, -1); // most flights from u to n; -1: n can't be reached
    best[n] = 0;
    for (int k = (int)order.size() - 1; k >= 0; k--) {
        int u = order[k];
        if (u == n) continue;
        for (int v : adj[u]) if (best[v] >= 0) best[u] = max(best[u], best[v] + 1);
    }
    if (best[1] < 0) {
        cout << "IMPOSSIBLE\n";
        return 0;
    }
    vector<int> route = {1};
    int u = 1;
    while (u != n) { // the smallest next city that keeps the route longest
        int pick = INT_MAX;
        for (int v : adj[u]) if (best[v] == best[u] - 1) pick = min(pick, v);
        u = pick;
        route.push_back(u);
    }
    cout << route.size() << '\n';
    for (size_t i = 0; i < route.size(); i++) cout << route[i] << (i + 1 < route.size() ? ' ' : '\n');
}
