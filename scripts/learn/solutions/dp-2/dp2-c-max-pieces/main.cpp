#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    cin >> n >> k;
    vector<long long> a(n), best(n + 1, 0);
    for (auto& x : a) cin >> x;
    for (int j = 1; j <= n; j++) {
        long long mx = 0;
        for (int L = 1; L <= min(k, j); L++) {          // last block a[j-L .. j-1]
            mx = max(mx, a[j - L]);
            best[j] = max(best[j], best[j - L] + mx * L);
        }
    }
    cout << best[n] << "\n";
}
