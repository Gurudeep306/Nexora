#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<double> x(n), s(n);
    for (int i = 0; i < n; i++) {
        long long a, b;
        scanf("%lld %lld", &a, &b);
        x[i] = (double)a;
        s[i] = (double)b;
    }
    double lo = 0, hi = 2e9;
    for (int it = 0; it < 100; it++) {
        double mid = (lo + hi) / 2, L = -1e30, R = 1e30;
        for (int i = 0; i < n; i++) {
            double d = s[i] * mid;
            L = max(L, x[i] - d);
            R = min(R, x[i] + d);
        }
        if (L <= R) hi = mid; else lo = mid;
    }
    printf("%.6f\n", hi);
}
