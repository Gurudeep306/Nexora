#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    cin >> n >> m;
    vector<array<int, 3>> e(m); // arrow b -> a of weight c
    for (auto &[b, a, c] : e) cin >> a >> b >> c;
    vector<long long> d(n + 1, 0);
    for (int round = 1; round <= n; round++) {
        bool changed = false;
        for (auto [b, a, c] : e)
            if (d[b] + c < d[a]) { d[a] = d[b] + c; changed = true; } // enforce x_a <= x_b + c
        if (!changed) {
            long long lo = *min_element(d.begin() + 1, d.end());
            cout << "YES\n";
            for (int v = 1; v <= n; v++) cout << d[v] - lo << (v == n ? '\n' : ' ');
            return 0;
        }
    }
    cout << "NO\n";
}
