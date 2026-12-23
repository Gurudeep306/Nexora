#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    long long m = a[(n - 1) / 2], cost = 0;
    for (int i = 0; i < n; i++) cost += a[i] > m ? a[i] - m : m - a[i];
    printf("%lld\n", cost);
    return 0;
}
