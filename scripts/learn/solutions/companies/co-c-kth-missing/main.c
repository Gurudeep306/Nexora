#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n; long long k;
    if (scanf("%d %lld", &n, &k) != 2) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    int lo = 0, hi = n;                          /* first i with a[i] - (i+1) >= k */
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] - (mid + 1) < k) lo = mid + 1; else hi = mid;
    }
    printf("%lld\n", lo + k);                    /* lo list values sit below the answer */
    free(a);
    return 0;
}
