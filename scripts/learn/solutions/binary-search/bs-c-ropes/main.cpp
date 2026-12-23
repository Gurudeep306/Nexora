#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long k;
    scanf("%d %lld", &n, &k);
    vector<double> L(n);
    double hi = 0;
    for (auto& x : L) { long long t; scanf("%lld", &t); x = (double)t; hi = max(hi, x); }
    double lo = 0;
    for (int it = 0; it < 100; it++) {
        double mid = (lo + hi) / 2;
        long long cnt = 0;
        for (double x : L) cnt += (long long)(x / mid);
        if (cnt >= k) lo = mid; else hi = mid;
    }
    printf("%.6f\n", lo);
}
