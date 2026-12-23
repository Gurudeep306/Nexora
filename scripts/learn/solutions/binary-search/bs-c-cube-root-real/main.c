#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long x;
        scanf("%lld", &x);
        double y = (double)(x < 0 ? -x : x);
        double lo = 0, hi = y > 1 ? y : 1;
        for (int it = 0; it < 100; it++) {
            double mid = (lo + hi) / 2;
            if (mid * mid * mid < y) lo = mid; else hi = mid;
        }
        printf("%.6f\n", x < 0 ? -lo : lo);
    }
    return 0;
}
