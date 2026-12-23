#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    cin >> n >> k;
    vector<long long> pre(n + 1, 0);
    for (int i = 0; i < n; i++) { long long x; cin >> x; pre[i + 1] = pre[i] + x; }
    vector<long long> best(pre);                            // one painter does everything
    for (int p = 2; p <= k; p++) {
        vector<long long> nb(n + 1, 0);
        for (int j = 1; j <= n; j++) {
            long long m = best[j];                          // the last painter paints nothing
            for (int i = j - 1; i >= 0; i--) {
                long long block = pre[j] - pre[i];          // last painter: boards i+1..j
                if (block >= m) break;                      // blocks only grow from here
                m = min(m, max(best[i], block));
            }
            nb[j] = m;
        }
        best = nb;
    }
    cout << best[n] << "\n";
}
