#include <stdio.h>

static long long go(long long m, long long start) {
    long long total = 0;
    for (long long f = start; f * f <= m; f++) {
        if (m % f) continue;
        total += 1 + go(m / f, f);        /* f · (m/f), or f · (split m/f further) */
    }
    return total;
}

int main(void) {
    long long n;
    scanf("%lld", &n);
    printf("%lld\n", go(n, 2));
    return 0;
}
