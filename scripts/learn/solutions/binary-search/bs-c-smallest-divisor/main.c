#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long L;
    if (scanf("%d %lld", &n, &L) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    long long lo = 1, hi = 1;
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); if (a[i] > hi) hi = a[i]; }
    while (lo < hi) {
        long long d = lo + (hi - lo) / 2, s = 0;
        for (int i = 0; i < n; i++) s += (a[i] + d - 1) / d;
        if (s <= L) hi = d; else lo = d + 1;
    }
    printf("%lld\n", lo);
    free(a);
    return 0;
}
