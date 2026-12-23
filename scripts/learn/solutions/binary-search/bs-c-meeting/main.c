#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    double *x = malloc(sizeof(double) * n), *s = malloc(sizeof(double) * n);
    for (int i = 0; i < n; i++) {
        long long a, b;
        scanf("%lld %lld", &a, &b);
        x[i] = (double)a;
        s[i] = (double)b;
    }
    double lo = 0, hi = 2e9;
    for (int it = 0; it < 100; it++) {
        double mid = (lo + hi) / 2, L = -1e30, R = 1e30;
        for (int i = 0; i < n; i++) {
            double d = s[i] * mid;
            if (x[i] - d > L) L = x[i] - d;
            if (x[i] + d < R) R = x[i] + d;
        }
        if (L <= R) hi = mid; else lo = mid;
    }
    printf("%.6f\n", hi);
    free(x);
    free(s);
    return 0;
}
