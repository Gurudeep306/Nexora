#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, q;
    if (scanf("%d", &n) != 1) return 0;
    long long *a = malloc(sizeof(long long) * n);
    for (int i = 0; i < n; i++) scanf("%lld", &a[i]);
    scanf("%d", &q);
    while (q--) {
        long long x; scanf("%lld", &x);
        int lo = 0, hi = n;                       /* before lo: < x; from hi: >= x */
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (a[mid] < x) lo = mid + 1; else hi = mid;
        }
        printf("%d\n", lo);
    }
    free(a);
    return 0;
}
