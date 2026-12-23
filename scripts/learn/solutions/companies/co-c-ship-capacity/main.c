#include <stdio.h>
#include <stdlib.h>

static long long *w;
static int n;

static int days(long long cap) {              /* greedy: fill each day as much as fits */
    int used = 1; long long load = 0;
    for (int i = 0; i < n; i++) {
        if (load + w[i] > cap) { used++; load = 0; }
        load += w[i];
    }
    return used;
}

int main(void) {
    int d;
    if (scanf("%d %d", &n, &d) != 2) return 0;
    w = malloc(sizeof(long long) * n);
    long long lo = 0, hi = 0;
    for (int i = 0; i < n; i++) { scanf("%lld", &w[i]); if (w[i] > lo) lo = w[i]; hi += w[i]; }
    while (lo < hi) {                          /* first capacity with days <= d */
        long long mid = (lo + hi) / 2;
        if (days(mid) <= d) hi = mid; else lo = mid + 1;
    }
    printf("%lld\n", lo);
    free(w);
    return 0;
}
