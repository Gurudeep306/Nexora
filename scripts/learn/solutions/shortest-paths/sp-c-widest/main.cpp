#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<pair<int, int>>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int u, v, w;
        cin >> u >> v >> w;
        adj[u].push_back({v, w});
        adj[v].push_back({u, w});
    }
    vector<ll> b(n + 1, -1); // heaviest truck that reaches each town so far
    priority_queue<pair<ll, int>> pq; // a max-heap: largest first
    b[1] = LLONG_MAX;
    pq.push({b[1], 1});
    while (!pq.empty()) {
        auto [cur, u] = pq.top();
        pq.pop();
        if (cur < b[u]) continue;
        for (auto [v, w] : adj[u]) {
            ll cand = min(cur, (ll)w); // the weakest bridge decides
            if (cand > b[v]) { b[v] = cand; pq.push({cand, v}); }
        }
    }
    cout << b[n] << '\n';
}
