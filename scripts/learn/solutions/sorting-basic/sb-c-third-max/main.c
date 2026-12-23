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
    int distinct = 1;
    for (int i = n - 2; i >= 0; i--) {
        if (a[i] != a[i + 1] && ++distinct == 3) { printf("%lld\n", a[i]); return 0; }
    }
    printf("%lld\n", a[n - 1]);
    return 0;
}
