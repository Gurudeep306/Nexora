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
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x = 1; x <= n; x++) if (ind[x] == 0) pq.push(x);
    vector<int> order;
    while (!pq.empty()) {
        int u = pq.top(); // the smallest free course goes next
        pq.pop();
        order.push_back(u);
        for (int v : adj[u]) if (--ind[v] == 0) pq.push(v);
    }
    if ((int)order.size() < n) {
        cout << "IMPOSSIBLE\n";
        return 0;
    }
    for (int i = 0; i < n; i++) cout << order[i] << (i + 1 < n ? ' ' : '\n');
}
