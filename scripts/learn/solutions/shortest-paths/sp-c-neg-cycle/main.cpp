#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<array<int, 3>> e(m);
    for (auto &[u, v, w] : e) cin >> u >> v >> w;
    vector<long long> d(n + 1, 0); // a virtual node points to everyone with weight 0
    for (int round = 1; round <= n; round++) {
        bool changed = false;
        for (auto [u, v, w] : e)
            if (d[u] + w < d[v]) { d[v] = d[u] + w; changed = true; }
        if (!changed) { cout << "NO\n"; return 0; }
    }
    cout << "YES\n"; // round n still improved something
}
