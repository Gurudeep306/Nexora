#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n), *out = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    for (int w = 1; w < n; w *= 2) {
        for (int lo = 0; lo < n; lo += 2 * w) {
            int mid = lo + w < n ? lo + w : n, hi = lo + 2 * w < n ? lo + 2 * w : n;
            int i = lo, j = mid, k = lo;
            while (i < mid && j < hi) out[k++] = a[i] <= a[j] ? a[i++] : a[j++];
            while (i < mid) out[k++] = a[i++];
            while (j < hi) out[k++] = a[j++];
        }
        long long *t = a; a = out; out = t;
        for (int i = 0; i < n; i++) printf(i ? " %lld" : "%lld", a[i]);
        printf("\n");
    }
    return 0;
}
