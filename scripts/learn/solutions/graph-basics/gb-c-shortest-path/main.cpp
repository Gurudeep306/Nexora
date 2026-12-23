#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    // distances measured FROM n, so every step can check "is this one closer?"
    vector<int> d(n + 1, -1);
    queue<int> q;
    d[n] = 0;
    q.push(n);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u])
            if (d[v] == -1) { d[v] = d[u] + 1; q.push(v); }
    }
    if (d[1] == -1) { cout << -1 << '\n'; return 0; }
    vector<int> path = {1};
    int u = 1;
    while (u != n) {
        int best = INT_MAX;
        for (int v : adj[u])
            if (d[v] == d[u] - 1) best = min(best, v);  // smallest step that stays shortest
        u = best;
        path.push_back(u);
    }
    cout << d[1] << '\n';
    for (size_t i = 0; i < path.size(); i++) cout << path[i] << (i + 1 == path.size() ? '\n' : ' ');
    return 0;
}
