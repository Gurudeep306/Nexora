#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<array<int, 3>> e(m);
    for (auto &[u, v, w] : e) cin >> u >> v >> w;
    int k;
    cin >> k;
    const long long INF = LLONG_MAX;
    vector<long long> d(n + 1, INF);
    d[1] = 0;
    for (int round = 0; round <= k; round++) { // k + 1 flights at most
        vector<long long> nd = d;              // read only last round's prices
        for (auto [u, v, w] : e)
            if (d[u] != INF && d[u] + w < nd[v]) nd[v] = d[u] + w;
        d = nd;
    }
    cout << (d[n] == INF ? -1 : d[n]) << '\n';
}
