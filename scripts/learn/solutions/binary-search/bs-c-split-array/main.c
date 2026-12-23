#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    long long lo = 0, hi = 0;
    for (int i = 0; i < n; i++) { scanf("%lld", &a[i]); if (a[i] > lo) lo = a[i]; hi += a[i]; }
    while (lo < hi) {
        long long mid = lo + (hi - lo) / 2, cur = 0;
        int parts = 1;
        for (int i = 0; i < n; i++) {
            if (cur + a[i] > mid) { parts++; cur = 0; }
            cur += a[i];
        }
        if (parts <= k) hi = mid; else lo = mid + 1;
    }
    printf("%lld\n", lo);
    free(a);
    return 0;
}
