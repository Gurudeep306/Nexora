#include <stdio.h>
#include <stdlib.h>

int cmp_ll(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *L = malloc(sizeof(long long) * n), *R = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) {
        long long p, r;
        scanf("%lld %lld", &p, &r);
        L[i] = p - r;
        R[i] = p + r;
    }
    qsort(L, n, sizeof(long long), cmp_ll);
    qsort(R, n, sizeof(long long), cmp_ll);
    int cnt = 0, best = 0, j = 0;
    long long at = L[0];
    for (int i = 0; i < n; i++) {
        while (R[j] < L[i]) { j++; cnt--; }
        if (++cnt > best) { best = cnt; at = L[i]; }
    }
    printf("%d %lld\n", best, at);
    free(L); free(R);
    return 0;
}
