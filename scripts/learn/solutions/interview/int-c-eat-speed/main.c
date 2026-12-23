#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long h;
    if (scanf("%d %lld", &n, &h) != 2) return 0;
    long long *p = malloc(n * sizeof *p), lo = 1, hi = 1;
    for (int i = 0; i < n; i++) { scanf("%lld", &p[i]); if (p[i] > hi) hi = p[i]; }
    while (lo < hi) {                             /* first speed that works */
        long long mid = lo + (hi - lo) / 2, t = 0;
        for (int i = 0; i < n; i++) t += (p[i] + mid - 1) / mid;
        if (t <= h) hi = mid;
        else lo = mid + 1;
    }
    printf("%lld\n", lo);
    free(p);
    return 0;
}
