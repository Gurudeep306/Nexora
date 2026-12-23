#include <stdio.h>
#include <stdlib.h>

static int cmp(const void *x, const void *y) {
    long long a = *(const long long *)x, b = *(const long long *)y;
    return (a > b) - (a < b);
}

int main(void) {
    int n;
    long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    qsort(a, n, sizeof(long long), cmp);
    long long lo = a[n / 2], hi = a[n / 2] + k;
    while (lo < hi) {
        long long mid = lo + (hi - lo + 1) / 2, need = 0;
        for (int i = n / 2; i < n && a[i] < mid && need <= k; i++) need += mid - a[i];
        if (need <= k) lo = mid; else hi = mid - 1;
    }
    printf("%lld\n", lo);
    free(a);
    return 0;
}
