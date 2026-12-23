#include <stdio.h>

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long x;
        scanf("%lld", &x);
        long long lo = 0, hi = 1000000;
        while (lo < hi) {
            long long mid = lo + (hi - lo + 1) / 2;
            if (mid * mid * mid <= x) lo = mid;
            else hi = mid - 1;
        }
        printf("%lld\n", lo);
    }
    return 0;
}
