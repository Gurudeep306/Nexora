#include <math.h>
#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long c;
        scanf("%lld", &c);
        double cc = (double)c, lo = 0, hi = cc;
        for (int it = 0; it < 100; it++) {
            double mid = (lo + hi) / 2;
            double sq = mid * mid, rt = sqrt(mid);
            if (sq + rt < cc) lo = mid; else hi = mid;
        }
        printf("%.6f\n", lo);
    }
    return 0;
}
