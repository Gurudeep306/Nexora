#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<int>> adj(n + 1), radj(n + 1);
    vector<int> ind(n + 1, 0);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        radj[v].push_back(u);
        ind[v]++;
    }
    int t;
    cin >> t;
    vector<char> need(n + 1, 0);
    need[t] = 1;
    vector<int> st = {t};
    while (!st.empty()) { // walk arrows backwards: everything t depends on
        int u = st.back();
        st.pop_back();
        for (int v : radj[u]) if (!need[v]) { need[v] = 1; st.push_back(v); }
    }
    priority_queue<int, vector<int>, greater<int>> pq;
    for (int x = 1; x <= n; x++) if (need[x] && ind[x] == 0) pq.push(x);
    vector<int> order;
    while (!pq.empty()) {
        int u = pq.top();
        pq.pop();
        order.push_back(u);
        for (int v : adj[u]) if (need[v] && --ind[v] == 0) pq.push(v); // only needed packages
    }
    cout << order.size() << '\n';
    for (size_t i = 0; i < order.size(); i++) cout << order[i] << (i + 1 < order.size() ? ' ' : '\n');
}
