#include <stdio.h>
#include <stdlib.h>

static int cmp_ll(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n, m;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    scanf("%d", &m);
    long long *bk = malloc(sizeof(long long) * m);     /* (value, index) of b, sorted for binary search */
    for (int i = 0; i < m; i++) {
        long long x;
        scanf("%lld", &x);
        bk[i] = ((x + 1000000000LL) << 18) | i;
    }
    qsort(bk, m, sizeof(long long), cmp_ll);
    long long *key = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) {
        long long sv = a[i] + 1000000000LL;
        int lo = 0, hi = m;
        while (lo < hi) { int mid = (lo + hi) / 2; if ((bk[mid] >> 18) < sv) lo = mid + 1; else hi = mid; }
        long long r = (lo < m && (bk[lo] >> 18) == sv) ? (bk[lo] & ((1 << 18) - 1)) : m;
        key[i] = (r << 31) | sv;
    }
    qsort(key, n, sizeof(long long), cmp_ll);
    for (int i = 0; i < n; i++) printf(i + 1 < n ? "%lld " : "%lld\n", (key[i] & ((1LL << 31) - 1)) - 1000000000LL);
    return 0;
}
