#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    double *L = malloc(sizeof(double) * n);
    double hi = 0;
    for (int i = 0; i < n; i++) { long long t; scanf("%lld", &t); L[i] = (double)t; if (L[i] > hi) hi = L[i]; }
    double lo = 0;
    for (int it = 0; it < 100; it++) {
        double mid = (lo + hi) / 2;
        long long cnt = 0;
        for (int i = 0; i < n; i++) cnt += (long long)(L[i] / mid);
        if (cnt >= k) lo = mid; else hi = mid;
    }
    printf("%.6f\n", lo);
    free(L);
    return 0;
}
