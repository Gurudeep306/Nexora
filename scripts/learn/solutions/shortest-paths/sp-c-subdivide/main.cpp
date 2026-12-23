#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1);
    auto newTown = [&]() { adj.emplace_back(); return (int)adj.size() - 1; };
    auto link = [&](int a, int b) { adj[a].push_back(b); adj[b].push_back(a); };
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        int prev = u;
        for (int k = 1; k < w; k++) { // w - 1 new towns in the middle
            int x = newTown();
            link(prev, x);
            prev = x;
        }
        link(prev, v);
    }
    vector<int> d(adj.size(), -1);
    d[1] = 0;
    queue<int> q;
    q.push(1);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u])
            if (d[v] < 0) {
                d[v] = d[u] + 1;
                q.push(v);
            }
    }
    for (int u = 1; u <= n; u++) cout << d[u] << (u == n ? '\n' : ' ');
}
