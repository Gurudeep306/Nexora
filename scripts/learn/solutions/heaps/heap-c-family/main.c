#include <stdio.h>

int main(void) {
    long long n, k;
    int q;
    if (scanf("%lld %d", &n, &q) != 2) return 0;
    while (q--) {
        scanf("%lld", &k);
        long long p = k > 0 ? (k - 1) / 2 : -1;
        long long l = 2 * k + 1 < n ? 2 * k + 1 : -1;
        long long r = 2 * k + 2 < n ? 2 * k + 2 : -1;
        int level = 0;
        for (unsigned long long x = (unsigned long long)k + 1; x; x >>= 1) level++;   /* bit length */
        printf("%lld %lld %lld %d\n", p, l, r, level);
    }
    return 0;
}
