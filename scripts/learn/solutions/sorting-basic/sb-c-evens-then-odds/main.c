#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    int ox = x % 2 != 0, oy = y % 2 != 0;
    if (ox != oy) return ox - oy;                      /* evens first */
    if (ox) return (x < y) - (x > y);                  /* odds descending */
    return (x > y) - (x < y);                          /* evens ascending */
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    for (int i = 0; i < n; i++) printf(i + 1 < n ? "%lld " : "%lld\n", a[i]);
    return 0;
}
