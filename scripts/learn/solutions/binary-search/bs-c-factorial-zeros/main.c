#include <stdio.h>

static long long zeros(long long n) {
    long long z = 0;
    while (n) { n /= 5; z += n; }
    return z;
}

int main(void) {
    int t;
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        long long k;
        scanf("%lld", &k);
        long long lo = 0, hi = 5 * k;
        while (lo < hi) {
            long long mid = lo + (hi - lo) / 2;
            if (zeros(mid) >= k) hi = mid;
            else lo = mid + 1;
        }
        printf("%lld\n", lo);
    }
    return 0;
}
