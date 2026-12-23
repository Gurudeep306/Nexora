#include <stdio.h>
#include <stdlib.h>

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
        key[i] = ((x + 1000000000LL) << 18) | i;     /* (value, index) in one number */
    }
    if (n == 1) { printf("0\n"); return 0; }
    qsort(key, n, sizeof(long long), cmp);
    int d = 0;
    for (int p = 0; p < n; p++) {
        int i = (int)(key[p] & ((1 << 18) - 1));
        if (i - p > d) d = i - p;
    }
    printf("%d\n", d + 1 < n - 1 ? d + 1 : n - 1);
    return 0;
}
