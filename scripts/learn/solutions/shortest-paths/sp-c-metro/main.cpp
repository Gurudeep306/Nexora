#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    vector<int> eu(m), ev(m), ec(m);
    vector<ll> keys;
    for (int i = 0; i < m; i++) {
        cin >> eu[i] >> ev[i] >> ec[i];
        keys.push_back((ll)eu[i] << 20 | ec[i]); // the pair (station, line)
        keys.push_back((ll)ev[i] << 20 | ec[i]);
    }
    sort(keys.begin(), keys.end());
    keys.erase(unique(keys.begin(), keys.end()), keys.end());
    int K = keys.size(), N = n + 1 + K; // nodes: platforms 1..n, then one per (station, line)
    auto id = [&](int s, int c) { return n + 1 + int(lower_bound(keys.begin(), keys.end(), (ll)s << 20 | c) - keys.begin()); };
    vector<vector<pair<int, int>>> adj(N);
    for (int i = 0; i < m; i++) { // ride along the line: free
        int a = id(eu[i], ec[i]), b = id(ev[i], ec[i]);
        adj[a].push_back({b, 0});
        adj[b].push_back({a, 0});
    }
    for (int j = 0; j < K; j++) {
        int s = keys[j] >> 20;
        adj[n + 1 + j].push_back({s, 0}); // get off: free
        adj[s].push_back({n + 1 + j, 1}); // board: one ticket
    }
    vector<int> d(N, INT_MAX);
    deque<int> dq;
    d[1] = 0;
    dq.push_back(1);
    while (!dq.empty()) {
        int u = dq.front();
        dq.pop_front();
        for (auto [v, w] : adj[u])
            if (d[u] + w < d[v]) {
                d[v] = d[u] + w;
                if (w == 0) dq.push_front(v);
                else dq.push_back(v);
            }
    }
    cout << (d[n] == INT_MAX ? -1 : d[n]) << '\n';
}
