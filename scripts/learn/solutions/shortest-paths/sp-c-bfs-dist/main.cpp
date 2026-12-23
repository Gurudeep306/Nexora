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
        adj[u].push_back(v); // one-way
    }
    vector<int> d(n + 1, -1);
    d[1] = 0;
    queue<int> q;
    q.push(1);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u])
            if (d[v] < 0) { // first visit = fewest flights
                d[v] = d[u] + 1;
                q.push(v);
            }
    }
    for (int u = 1; u <= n; u++) cout << d[u] << (u == n ? '\n' : ' ');
}
