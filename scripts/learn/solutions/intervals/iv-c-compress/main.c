#include <stdio.h>
#include <stdlib.h>

int cmp_ll(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), *u = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); u[i] = a[i]; }
    qsort(u, n, sizeof(long long), cmp_ll);
    int m = 0;
    for (int i = 0; i < n; i++) if (i == 0 || u[i] != u[i - 1]) u[m++] = u[i];
    for (int i = 0; i < n; i++) {
        int lo = 0, hi = m;
        while (lo < hi) { int mid = (lo + hi) / 2; if (u[mid] < a[i]) lo = mid + 1; else hi = mid; }
        printf("%d%c", lo, i + 1 < n ? ' ' : '\n');
    }
    free(a); free(u);
    return 0;
}
