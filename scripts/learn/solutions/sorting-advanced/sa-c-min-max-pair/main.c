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
    long long best = a[0] + a[n - 1];
    for (int i = 1; i < n / 2; i++) if (a[i] + a[n - 1 - i] > best) best = a[i] + a[n - 1 - i];
    printf("%lld\n", best);
    return 0;
}
