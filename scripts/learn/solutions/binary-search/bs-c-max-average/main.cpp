#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<double> a(n);
    double lo = 1e18, hi = -1e18;
    for (auto& x : a) { int t; scanf("%d", &t); x = t; lo = min(lo, x); hi = max(hi, x); }
    vector<double> prev(n + 1);
    for (int it = 0; it < 60; it++) {
        double mid = (lo + hi) / 2, pre = 0, best = 0;
        bool ok = false;
        prev[0] = 0;
        for (int i = 0; i < n; i++) {
            pre += a[i] - mid;
            prev[i + 1] = pre;
            if (i + 1 >= k) {
                best = min(best, prev[i + 1 - k]);
                if (pre - best >= 0) { ok = true; break; }
            }
        }
        if (ok) lo = mid; else hi = mid;
    }
    printf("%.6f\n", lo);
}
