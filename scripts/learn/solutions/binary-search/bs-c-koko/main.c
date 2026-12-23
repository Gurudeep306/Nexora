#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long h;
    if (scanf("%d %lld", &n, &h) != 2) return 0;
    long long *p = malloc(sizeof(long long) * n);
    long long lo = 1, hi = 1;
    for (int i = 0; i < n; i++) { scanf("%lld", &p[i]); if (p[i] > hi) hi = p[i]; }
    while (lo < hi) {
        long long k = lo + (hi - lo) / 2, hours = 0;
        for (int i = 0; i < n; i++) hours += (p[i] + k - 1) / k;
        if (hours <= h) hi = k; else lo = k + 1;
    }
    printf("%lld\n", lo);
    free(p);
    return 0;
}
