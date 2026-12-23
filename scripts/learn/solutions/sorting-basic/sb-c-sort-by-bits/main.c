#include <stdio.h>
#include <stdlib.h>

static int bits(long long x) { int c = 0; while (x) { x &= x - 1; c++; } return c; }

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *key = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        key[i] = ((long long)bits(x) << 32) | x;     /* (bit count, value) in one number */
    }
    qsort(key, n, sizeof(long long), cmp);
    for (int i = 0; i < n; i++) printf(i + 1 < n ? "%lld " : "%lld\n", key[i] & 0xFFFFFFFFLL);
    return 0;
}
