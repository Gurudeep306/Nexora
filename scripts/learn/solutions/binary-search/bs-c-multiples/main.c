#include <stdio.h>

static long long gcd(long long x, long long y) { return y == 0 ? x : gcd(y, x % y); }

int main(void) {
    long long a, b, k;
    if (scanf("%lld %lld %lld", &a, &b, &k) != 3) return 0;
    long long l = a / gcd(a, b) * b;
    long long lo = 1, hi = k * (a < b ? a : b);
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (mid / a + mid / b - mid / l >= k) hi = mid;
        else lo = mid + 1;
    }
    printf("%lld\n", lo);
    return 0;
}
