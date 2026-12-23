#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    long long p;
    if (scanf("%d %lld", &n, &p) != 2) return 0;
    long long *t = malloc(sizeof(long long) * n);
    long long mn = -1;
    for (int i = 0; i < n; i++) { scanf("%lld", &t[i]); if (mn < 0 || t[i] < mn) mn = t[i]; }
    long long lo = 1, hi = mn * p;
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2, made = 0;
        for (int i = 0; i < n; i++) { made += mid / t[i]; if (made >= p) break; }
        if (made >= p) hi = mid; else lo = mid + 1;
    }
    printf("%lld\n", lo);
    free(t);
    return 0;
}
