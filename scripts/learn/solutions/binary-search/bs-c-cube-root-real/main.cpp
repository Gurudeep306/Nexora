#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long x;
        scanf("%lld", &x);
        double y = (double)(x < 0 ? -x : x);
        double lo = 0, hi = max(1.0, y);
        for (int it = 0; it < 100; it++) {
            double mid = (lo + hi) / 2;
            if (mid * mid * mid < y) lo = mid; else hi = mid;
        }
        printf("%.6f\n", x < 0 ? -lo : lo);
    }
}
