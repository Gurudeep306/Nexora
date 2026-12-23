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
    for (auto &a : adj) sort(a.begin(), a.end());
    vector<char> seen(n + 1, 0);
    vector<int> order, st = {1};  // our own stack: no recursion limit on a long path
    while (!st.empty()) {
        int u = st.back();
        st.pop_back();
        if (seen[u]) continue;  // pushed earlier by another parent, already entered
        seen[u] = 1;
        order.push_back(u);
        for (int i = (int)adj[u].size() - 1; i >= 0; i--)  // smallest ends on top
            if (!seen[adj[u][i]]) st.push_back(adj[u][i]);
    }
    for (size_t i = 0; i < order.size(); i++) cout << order[i] << (i + 1 == order.size() ? '\n' : ' ');
    return 0;
}
