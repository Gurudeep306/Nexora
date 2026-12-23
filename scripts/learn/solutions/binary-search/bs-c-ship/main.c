#include <stdio.h>
#include <stdlib.h>

static int n, D;
static long long *w;

static int fits(long long cap) {
    int days = 1;
    long long load = 0;
    for (int i = 0; i < n; i++) {
        if (load + w[i] > cap) { days++; load = 0; }
        load += w[i];
    }
    return days <= D;
}

int main(void) {
    if (scanf("%d %d", &n, &D) != 2) return 0;
    w = malloc(sizeof(long long) * n);
    long long lo = 0, hi = 0;
    for (int i = 0; i < n; i++) {
        scanf("%lld", &w[i]);
        if (w[i] > lo) lo = w[i];
        hi += w[i];
    }
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2;
        if (fits(mid)) hi = mid; else lo = mid + 1;
    }
    printf("%lld\n", lo);
    free(w);
    return 0;
}
