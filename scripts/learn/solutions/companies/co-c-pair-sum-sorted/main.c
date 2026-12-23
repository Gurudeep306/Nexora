#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n; long long t;
    if (scanf("%d %lld", &n, &t) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int lo = 0, hi = n - 1;
    while (lo < hi) {
        long long s = a[lo] + a[hi];
        if (s == t) { printf("%d %d\n", lo, hi); free(a); return 0; }
        if (s < t) lo++;            /* a[lo] is too small for every partner left */
        else hi--;                  /* a[hi] is too big for every partner left */
    }
    printf("-1\n");
    free(a);
    return 0;
}
