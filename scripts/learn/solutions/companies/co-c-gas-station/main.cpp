#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> g(n), c(n);
    long long total = 0;
    for (auto &x : g) { cin >> x; total += x; }
    for (auto &x : c) { cin >> x; total -= x; }
    if (total < 0) { cout << -1 << "\n"; return 0; }   // not enough fuel overall
    int start = 0; long long tank = 0;
    for (int i = 0; i < n; i++) {
        tank += g[i] - c[i];
        if (tank < 0) { start = i + 1; tank = 0; }     // nothing in [start, i] works
    }
    cout << start << "\n";
}
