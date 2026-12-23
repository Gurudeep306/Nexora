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
    long long top = a[n - 1] * a[n - 2] * a[n - 3];
    long long two_neg = a[0] * a[1] * a[n - 1];
    printf("%lld\n", top > two_neg ? top : two_neg);
    return 0;
}
