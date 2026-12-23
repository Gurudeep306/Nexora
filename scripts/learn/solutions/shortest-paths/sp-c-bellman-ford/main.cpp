#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = LLONG_MAX;

int main() {
    int n, m;
    cin >> n >> m;
    vector<array<int, 3>> e(m);
    vector<vector<int>> adj(n + 1);
    for (auto &[u, v, w] : e) {
        cin >> u >> v >> w;
        adj[u].push_back(v);
    }
    vector<ll> d(n + 1, INF);
    d[1] = 0;
    for (int round = 1; round < n; round++) { // at most n - 1 rounds
        bool changed = false;
        for (auto [u, v, w] : e)
            if (d[u] != INF && d[u] + w < d[v]) { d[v] = d[u] + w; changed = true; }
        if (!changed) break;
    }
    vector<bool> neg(n + 1, false);
    vector<int> st;
    for (auto [u, v, w] : e) // still improving: a negative cycle feeds v
        if (d[u] != INF && d[u] + w < d[v] && !neg[v]) { neg[v] = true; st.push_back(v); }
    while (!st.empty()) { // and everything v can reach
        int u = st.back();
        st.pop_back();
        for (int v : adj[u])
            if (!neg[v]) { neg[v] = true; st.push_back(v); }
    }
    for (int v = 1; v <= n; v++) {
        if (neg[v]) cout << "-INF";
        else if (d[v] == INF) cout << "INF";
        else cout << d[v];
        cout << (v == n ? '\n' : ' ');
    }
}
