#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll MOD = 1e9 + 7;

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
    }
    vector<ll> d(n + 1, LLONG_MAX), cnt(n + 1, 0);
    vector<int> mn(n + 1, 0), mx(n + 1, 0);
    vector<bool> done(n + 1, false);
    priority_queue<pair<ll, int>, vector<pair<ll, int>>, greater<>> pq;
    d[1] = 0;
    cnt[1] = 1;
    pq.push({0, 1});
    while (!pq.empty()) {
        auto [du, u] = pq.top();
        pq.pop();
        if (done[u]) continue;
        done[u] = true; // u's four values are final now
        for (auto [v, w] : adj[u]) {
            ll nd = du + w;
            if (nd < d[v]) {
                d[v] = nd, cnt[v] = cnt[u], mn[v] = mn[u] + 1, mx[v] = mx[u] + 1;
                pq.push({nd, v});
            } else if (nd == d[v]) { // a tie: merge
                cnt[v] = (cnt[v] + cnt[u]) % MOD;
                mn[v] = min(mn[v], mn[u] + 1);
                mx[v] = max(mx[v], mx[u] + 1);
            }
        }
    }
    cout << d[n] << ' ' << cnt[n] << ' ' << mn[n] << ' ' << mx[n] << '\n';
}
