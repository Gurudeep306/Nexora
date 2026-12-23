#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    double *a = malloc(sizeof(double) * n), *prev = malloc(sizeof(double) * (n + 1));
    double lo = 1e18, hi = -1e18;
    for (int i = 0; i < n; i++) {
        int t;
        scanf("%d", &t);
        a[i] = t;
        if (a[i] < lo) lo = a[i];
        if (a[i] > hi) hi = a[i];
    }
    for (int it = 0; it < 60; it++) {
        double mid = (lo + hi) / 2, pre = 0, best = 0;
        int ok = 0;
        prev[0] = 0;
        for (int i = 0; i < n; i++) {
            pre += a[i] - mid;
            prev[i + 1] = pre;
            if (i + 1 >= k) {
                if (prev[i + 1 - k] < best) best = prev[i + 1 - k];
                if (pre - best >= 0) { ok = 1; break; }
            }
        }
        if (ok) lo = mid; else hi = mid;
    }
    printf("%.6f\n", lo);
    free(a);
    free(prev);
    return 0;
}
