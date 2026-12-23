#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<vector<array<int, 3>>> adj(n + 1);
    for (int i = 0; i < m; i++) {
        int a, b, c, k;
        cin >> a >> b >> c >> k;
        adj[a].push_back({b, c, k});
        adj[b].push_back({a, c, k});
    }
    vector<ll> t(n + 1, LLONG_MAX);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<>> pq;
    t[1] = 0;
    pq.push({0, 1});
    while (!pq.empty()) {
        auto [T, u] = pq.top();
        pq.pop();
        if (T > t[u]) continue;
        for (auto [v, c, k] : adj[u]) {
            ll leave = (T + k - 1) / k * k; // the next train at or after T
            if (leave + c < t[v]) { t[v] = leave + c; pq.push({t[v], v}); }
        }
    }
    cout << (t[n] == LLONG_MAX ? -1 : t[n]) << '\n';
}
