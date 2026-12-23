#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = LLONG_MAX;

int main() {
    int n, m;
    cin >> n >> m;
    vector<array<int, 3>> e(m);
    vector<vector<int>> adj(n + 1), radj(n + 1);
    for (auto &[u, v, w] : e) {
        cin >> u >> v >> w;
        w = -w; // highest score = shortest path of negated values
        adj[u].push_back(v);
        radj[v].push_back(u);
    }
    vector<ll> d(n + 1, INF);
    d[1] = 0;
    for (int round = 1; round < n; round++) {
        bool changed = false;
        for (auto [u, v, w] : e)
            if (d[u] != INF && d[u] + w < d[v]) { d[v] = d[u] + w; changed = true; }
        if (!changed) break;
    }
    auto spread = [&](vector<bool> &mark, vector<int> st, const vector<vector<int>> &g) {
        for (int x : st) mark[x] = true;
        while (!st.empty()) {
            int u = st.back();
            st.pop_back();
            for (int v : g[u])
                if (!mark[v]) { mark[v] = true; st.push_back(v); }
        }
    };
    vector<int> seeds;
    for (auto [u, v, w] : e)
        if (d[u] != INF && d[u] + w < d[v]) seeds.push_back(v); // a positive loop feeds v
    vector<bool> unlimited(n + 1, false), toN(n + 1, false);
    spread(unlimited, seeds, adj);
    spread(toN, {n}, radj);
    for (int v = 1; v <= n; v++)
        if (unlimited[v] && toN[v]) { cout << -1 << '\n'; return 0; }
    cout << -d[n] << '\n';
}
